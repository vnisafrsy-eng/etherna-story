import { StudioModel } from '../models/studioModel.js';
import { isStudioStaffRole, sanitizeUrl } from '../utils/security.js';

function getTodayWibDate() {
  const now = new Date();
  // Konversi ke Asia/Jakarta (UTC+7) secara konsisten
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return {
    dateStr: wib.toISOString().slice(0, 10),
    hour: wib.getUTCHours(),
  };
}

function isValidDateString(val) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(val || ''));
}

export const StudioController = {
  async getBootstrap(req, res, next) {
    try {
      const staff = Boolean(req.user && isStudioStaffRole(req.user.role));
      const [packages, sitePhotos, blockedSlotsByDate, occupiedSlotsByDate, orders] =
        await Promise.all([
          StudioModel.getPackages(),
          StudioModel.getSitePhotos(),
          StudioModel.getBlockedSlotsByDate(),
          StudioModel.getOccupiedSlotsByDate(staff),
          StudioModel.listOrdersForUser(req.user),
        ]);

      return res.status(200).json({
        success: true,
        packages,
        sitePhotos,
        blockedSlotsByDate,
        occupiedSlotsByDate,
        orders,
      });
    } catch (error) {
      return next(error);
    }
  },

  async updatePackage(req, res, next) {
    try {
      const { id } = req.params;
      const patch = {};

      if (req.body?.name !== undefined) {
        patch.name = String(req.body.name).trim();
      }
      if (req.body?.shortDesc !== undefined) {
        patch.shortDesc = String(req.body.shortDesc).trim();
      }
      if (req.body?.pricePerHour !== undefined) {
        patch.pricePerHour = Math.max(0, Number(req.body.pricePerHour) || 0);
      }
      if (req.body?.image !== undefined) {
        const rawImg = String(req.body.image || '').trim();
        if (rawImg) {
          const safeImg = sanitizeUrl(rawImg, {
            allowRelative: true,
            allowDataImage: true,
          });
          if (!safeImg) {
            return res.status(400).json({
              success: false,
              message: 'URL gambar paket tidak valid.',
            });
          }
          patch.image = safeImg;
        }
      }

      const updated = await StudioModel.updatePackage(id, patch);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Paket tidak ditemukan.' });
      }
      return res.status(200).json({ success: true, package: updated });
    } catch (error) {
      return next(error);
    }
  },

  async updateSitePhotos(req, res, next) {
    try {
      const patch = {};
      if (req.body?.heroImage !== undefined) {
        const rawImg = String(req.body.heroImage || '').trim();
        const safeImg = sanitizeUrl(rawImg, {
          allowRelative: true,
          allowDataImage: true,
        });
        if (!safeImg) {
          return res.status(400).json({
            success: false,
            message: 'URL foto beranda tidak valid.',
          });
        }
        patch.heroImage = safeImg;
      }
      if (req.body?.heroCaption !== undefined) {
        patch.heroCaption = String(req.body.heroCaption || '').trim();
      }

      const sitePhotos = await StudioModel.updateSitePhotos(patch);
      return res.status(200).json({ success: true, sitePhotos });
    } catch (error) {
      return next(error);
    }
  },

  async resetSitePhotos(req, res, next) {
    try {
      const data = await StudioModel.resetSitePhotos();
      return res.status(200).json({ success: true, ...data });
    } catch (error) {
      return next(error);
    }
  },

  async toggleSlot(req, res, next) {
    try {
      const dateStr = String(req.body?.dateStr || '');
      const slotId = Number(req.body?.slotId);

      if (!isValidDateString(dateStr) || !Number.isInteger(slotId) || slotId < 1 || slotId > 16) {
        return res.status(400).json({ success: false, message: 'Tanggal atau jam tidak valid.' });
      }

      const blockedSlotsByDate = await StudioModel.toggleBlockedSlot(dateStr, slotId);
      return res.status(200).json({ success: true, blockedSlotsByDate });
    } catch (error) {
      return next(error);
    }
  },

  async openScheduleRange(req, res, next) {
    try {
      const fromDateStr = String(req.body?.fromDateStr || '');
      const toDateStr = String(req.body?.toDateStr || '');
      if (!isValidDateString(fromDateStr) || !isValidDateString(toDateStr)) {
        return res.status(400).json({ success: false, message: 'Rentang tanggal tidak valid.' });
      }

      const blockedSlotsByDate = await StudioModel.openScheduleRange(
        fromDateStr,
        toDateStr
      );
      return res.status(200).json({ success: true, blockedSlotsByDate });
    } catch (error) {
      return next(error);
    }
  },

  async createOrder(req, res, next) {
    try {
      const packageId = String(req.body?.packageId || '');
      const dateStr = String(req.body?.dateStr || '');
      const rawSlots = Array.isArray(req.body?.slotIds) ? req.body.slotIds : [];
      const notes = String(req.body?.notes || '').trim();

      if (!packageId) {
        return res.status(400).json({ success: false, message: 'Pilih paket foto terlebih dahulu.' });
      }
      if (!isValidDateString(dateStr)) {
        return res.status(400).json({ success: false, message: 'Format tanggal tidak valid.' });
      }

      const slotIds = [...new Set(rawSlots.map(Number))]
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 16)
        .sort((a, b) => a - b);

      if (slotIds.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Pilih minimal 1 jam pemotretan terlebih dahulu.',
        });
      }

      const todayWib = getTodayWibDate();
      if (dateStr < todayWib.dateStr) {
        return res.status(400).json({
          success: false,
          message: 'Tidak dapat memesan pada tanggal yang sudah berlalu.',
        });
      }

      if (dateStr === todayWib.dateStr) {
        const hasPassed = slotIds.some((id) => id + 7 <= todayWib.hour);
        if (hasPassed) {
          return res.status(400).json({
            success: false,
            message: 'Salah satu jam yang dipilih sudah berlalu.',
          });
        }
      }

      const order = await StudioModel.createBookingTransactional({
        user: req.user,
        packageId,
        dateStr,
        slotIds,
        notes,
      });

      return res.status(201).json({ success: true, order });
    } catch (error) {
      return next(error);
    }
  },

  async payOrder(req, res, next) {
    try {
      const order = await StudioModel.getBookingById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
      }

      const isOwner =
        order.userId === req.user.id ||
        order.customerEmail.toLowerCase() === req.user.email.toLowerCase();
      if (!isOwner && !isStudioStaffRole(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki izin membayar pesanan ini.',
        });
      }

      if (order.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Pesanan ini sudah dibatalkan.',
        });
      }

      const paymentMethod = String(req.body?.paymentMethod || 'QRIS').trim();
      const updated = await StudioModel.payBooking(order.id, paymentMethod);
      return res.status(200).json({ success: true, order: updated });
    } catch (error) {
      return next(error);
    }
  },

  async cancelOrder(req, res, next) {
    try {
      const order = await StudioModel.getBookingById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
      }

      const isOwner =
        order.userId === req.user.id ||
        order.customerEmail.toLowerCase() === req.user.email.toLowerCase();
      if (!isOwner && !isStudioStaffRole(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Anda tidak memiliki izin membatalkan pesanan ini.',
        });
      }

      const updated = await StudioModel.cancelBooking(order.id);
      return res.status(200).json({ success: true, order: updated });
    } catch (error) {
      return next(error);
    }
  },

  async updateDriveLink(req, res, next) {
    try {
      const order = await StudioModel.getBookingById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
      }

      const rawLink = String(req.body?.driveLink || '').trim();
      const safeLink = rawLink
        ? sanitizeUrl(rawLink, { allowRelative: false, allowDataImage: false })
        : '';
      if (rawLink && !safeLink) {
        return res.status(400).json({
          success: false,
          message: 'Link Google Drive harus diawali http:// atau https://.',
        });
      }

      const updated = await StudioModel.updateBookingDriveLink(order.id, safeLink);
      return res.status(200).json({ success: true, order: updated });
    } catch (error) {
      return next(error);
    }
  },

  async completeOrder(req, res, next) {
    try {
      const order = await StudioModel.getBookingById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
      }

      const rawLink = String(req.body?.driveLink ?? order.driveLink ?? '').trim();
      const safeLink = rawLink
        ? sanitizeUrl(rawLink, { allowRelative: false, allowDataImage: false })
        : '';
      if (rawLink && !safeLink) {
        return res.status(400).json({
          success: false,
          message: 'Link Google Drive harus diawali http:// atau https://.',
        });
      }

      const updated = await StudioModel.completeBooking(
        order.id,
        safeLink || 'https://drive.google.com/drive/folders/etherna-story-hasil-foto'
      );
      return res.status(200).json({ success: true, order: updated });
    } catch (error) {
      return next(error);
    }
  },
};
