import { StudioModel } from '../models/studioModel.js';
import { isStudioStaffRole, sanitizeUrl } from '../utils/security.js';
import {
  createMidtransSnapTransaction,
  getMidtransConfig,
  getMidtransTransactionStatus,
  mapMidtransStatusToBooking,
  verifyMidtransSignature,
} from '../utils/midtrans.js';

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
      const [
        packages,
        sitePhotos,
        portfolio,
        blockedSlotsByDate,
        occupiedSlotsByDate,
        orders,
        photographers,
        fgUnavailableByPhotographer,
      ] = await Promise.all([
        StudioModel.getPackages(),
        StudioModel.getSitePhotos(),
        StudioModel.getPortfolio(),
        StudioModel.getBlockedSlotsByDate(),
        StudioModel.getOccupiedSlotsByDate(staff),
        StudioModel.listOrdersForUser(req.user),
        staff ? StudioModel.listPhotographers() : Promise.resolve([]),
        staff ? StudioModel.getFgUnavailableMap() : Promise.resolve({}),
      ]);

      return res.status(200).json({
        success: true,
        packages,
        sitePhotos,
        portfolio,
        blockedSlotsByDate,
        occupiedSlotsByDate,
        orders,
        photographers,
        fgUnavailableByPhotographer,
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

      const textFields = [
        'brandTitle',
        'brandDescription',
        'address',
        'scheduleTitle',
        'scheduleHours',
        'scheduleNote',
        'footerNote',
      ];
      for (const field of textFields) {
        if (req.body?.[field] !== undefined) {
          patch[field] = String(req.body[field] || '').trim();
        }
      }

      if (req.body?.whatsappUrl !== undefined) {
        const rawWa = String(req.body.whatsappUrl || '').trim();
        if (!rawWa) {
          patch.whatsappUrl = '';
        } else {
          const safeWa = sanitizeUrl(rawWa, {
            allowRelative: false,
            allowDataImage: false,
          });
          if (!safeWa) {
            return res.status(400).json({
              success: false,
              message: 'Link WhatsApp harus diawali http:// atau https://.',
            });
          }
          patch.whatsappUrl = safeWa;
        }
      }

      if (req.body?.instagramUrl !== undefined) {
        const rawIg = String(req.body.instagramUrl || '').trim();
        if (!rawIg) {
          patch.instagramUrl = '';
        } else {
          const safeIg = sanitizeUrl(rawIg, {
            allowRelative: false,
            allowDataImage: false,
          });
          if (!safeIg) {
            return res.status(400).json({
              success: false,
              message: 'Link Instagram harus diawali http:// atau https://.',
            });
          }
          patch.instagramUrl = safeIg;
        }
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

  async addPortfolioItem(req, res, next) {
    try {
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'Wisuda').trim();
      const caption = String(req.body?.caption || '').trim();
      const rawImg = String(req.body?.image || '').trim();

      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Judul foto portofolio wajib diisi.',
        });
      }

      const safeImg = sanitizeUrl(rawImg, {
        allowRelative: true,
        allowDataImage: true,
      });
      if (!safeImg) {
        return res.status(400).json({
          success: false,
          message: 'Foto portofolio wajib dipilih atau menggunakan URL gambar yang valid.',
        });
      }

      const portfolio = await StudioModel.addPortfolioItem({
        title,
        category,
        image: safeImg,
        caption,
        createdBy: req.user?.name || 'Tim Etherna Story',
      });
      return res.status(201).json({ success: true, portfolio });
    } catch (error) {
      return next(error);
    }
  },

  async updatePortfolioItem(req, res, next) {
    try {
      const title = String(req.body?.title || '').trim();
      const category = String(req.body?.category || 'Wisuda').trim();
      const caption = String(req.body?.caption || '').trim();
      const rawImg = String(req.body?.image || '').trim();

      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Judul foto portofolio wajib diisi.',
        });
      }

      const safeImg = sanitizeUrl(rawImg, {
        allowRelative: true,
        allowDataImage: true,
      });
      if (!safeImg) {
        return res.status(400).json({
          success: false,
          message: 'Foto portofolio wajib dipilih atau menggunakan URL gambar yang valid.',
        });
      }

      const portfolio = await StudioModel.updatePortfolioItem(req.params.id, {
        title,
        category,
        image: safeImg,
        caption,
      });
      if (!portfolio) {
        return res.status(404).json({
          success: false,
          message: 'Foto portofolio tidak ditemukan.',
        });
      }
      return res.status(200).json({ success: true, portfolio });
    } catch (error) {
      return next(error);
    }
  },

  async deletePortfolioItem(req, res, next) {
    try {
      const portfolio = await StudioModel.deletePortfolioItem(req.params.id);
      return res.status(200).json({ success: true, portfolio });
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

  async toggleMyUnavailableSlot(req, res, next) {
    try {
      const dateStr = String(req.body?.dateStr || '');
      const slotId = Number(req.body?.slotId);

      if (!isValidDateString(dateStr) || !Number.isInteger(slotId) || slotId < 1 || slotId > 16) {
        return res.status(400).json({ success: false, message: 'Tanggal atau jam tidak valid.' });
      }

      const fgUnavailableByPhotographer = await StudioModel.toggleFgUnavailableSlot(
        req.user.id,
        dateStr,
        slotId
      );
      return res.status(200).json({ success: true, fgUnavailableByPhotographer });
    } catch (error) {
      return next(error);
    }
  },

  async getPhotographerMonthlyStats(req, res, next) {
    try {
      const todayWib = getTodayWibDate();
      const rawMonth = String(req.query?.month || '').trim();
      const month = /^\d{4}-\d{2}$/.test(rawMonth)
        ? rawMonth
        : todayWib.dateStr.slice(0, 7);
      const stats = await StudioModel.getPhotographerMonthlyStats(month);
      return res.status(200).json({ success: true, month, stats });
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
      const groupSize = Number(req.body?.groupSize || 1);
      const variant = String(req.body?.variant || '').trim();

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

      if (
        (packageId === 'grup-wisuda' || packageId === 'grup-sidang') &&
        (!Number.isInteger(groupSize) || groupSize < 1 || groupSize > 12)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Jumlah anggota grup harus antara 1 sampai 12 orang.',
        });
      }

      const order = await StudioModel.createBookingTransactional({
        user: req.user,
        packageId,
        dateStr,
        slotIds,
        notes,
        groupSize,
        variant,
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
        safeLink || ''
      );
      return res.status(200).json({ success: true, order: updated });
    } catch (error) {
      return next(error);
    }
  },

  async assignPhotographer(req, res, next) {
    try {
      const order = await StudioModel.getBookingById(req.params.id);
      if (!order) {
        return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan.' });
      }
      const rawFgId = req.body?.photographerId;
      const photographerId =
        rawFgId === null || rawFgId === '' || rawFgId === undefined
          ? null
          : Number(rawFgId);
      const updated = await StudioModel.assignPhotographer(order.id, photographerId);
      return res.status(200).json({ success: true, order: updated });
    } catch (error) {
      return next(error);
    }
  },

  // === MIDTRANS PAYMENT GATEWAY ===
  async getPaymentConfig(req, res) {
    const cfg = getMidtransConfig();
    return res.status(200).json({
      success: true,
      enabled: cfg.enabled,
      clientKey: cfg.enabled ? cfg.clientKey : '',
      isProduction: cfg.isProduction,
    });
  },

  async createSnapPayment(req, res, next) {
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

      if (order.status === 'confirmed' || order.status === 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Pesanan ini sudah lunas.',
        });
      }
      if (order.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'Pesanan ini sudah dibatalkan.',
        });
      }

      const cfg = getMidtransConfig();
      if (!cfg.enabled) {
        return res.status(200).json({
          success: true,
          midtransEnabled: false,
        });
      }

      const attemptCount = await StudioModel.countPaymentAttempts(order.id);
      const midtransOrderId = `${order.id}-A${attemptCount + 1}`;

      const snap = await createMidtransSnapTransaction({
        midtransOrderId,
        grossAmount: order.totalPrice,
        customer: {
          name: order.customerName,
          email: order.customerEmail,
          phone: order.customerPhone,
        },
        packageName: order.packageName,
        totalHours: order.totalHours,
      });

      await StudioModel.createPaymentAttempt({
        bookingId: order.id,
        midtransOrderId,
        snapToken: snap.snapToken,
        redirectUrl: snap.redirectUrl,
        grossAmount: order.totalPrice,
      });

      return res.status(200).json({
        success: true,
        midtransEnabled: true,
        midtransOrderId,
        snapToken: snap.snapToken,
        redirectUrl: snap.redirectUrl,
        clientKey: snap.clientKey,
        isProduction: snap.isProduction,
      });
    } catch (error) {
      return next(error);
    }
  },

  async syncPaymentStatus(req, res, next) {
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
          message: 'Anda tidak memiliki izin memeriksa pembayaran pesanan ini.',
        });
      }

      const latestAttempt = await StudioModel.getLatestPaymentAttempt(order.id);
      if (!latestAttempt) {
        return res.status(200).json({ success: true, order });
      }

      let midtransStatus;
      try {
        midtransStatus = await getMidtransTransactionStatus(
          latestAttempt.midtrans_order_id
        );
      } catch (err) {
        if (err.statusCode === 404) {
          return res.status(200).json({ success: true, order });
        }
        throw err;
      }

      const txStatus = midtransStatus.transaction_status;
      const paymentType = midtransStatus.payment_type || 'Midtrans';
      await StudioModel.updatePaymentStatus(latestAttempt.midtrans_order_id, {
        transactionStatus: txStatus,
        paymentType,
      });

      const mapped = mapMidtransStatusToBooking(txStatus, midtransStatus.fraud_status);
      const updatedOrder = mapped
        ? await StudioModel.markBookingStatusFromMidtrans(order.id, {
            bookingStatus: mapped,
            paymentMethod: paymentType.toUpperCase(),
          })
        : order;

      return res.status(200).json({
        success: true,
        order: updatedOrder,
        transactionStatus: txStatus,
      });
    } catch (error) {
      return next(error);
    }
  },

  async midtransWebhook(req, res, next) {
    try {
      const body = req.body || {};
      const orderId = String(body.order_id || '');
      const statusCode = String(body.status_code || '');
      const grossAmount = String(body.gross_amount || '');
      const signatureKey = String(body.signature_key || '');
      const txStatus = String(body.transaction_status || '');
      const fraudStatus = String(body.fraud_status || '');
      const paymentType = String(body.payment_type || 'Midtrans');

      const isValid = verifyMidtransSignature({
        orderId,
        statusCode,
        grossAmount,
        signatureKey,
      });
      if (!isValid) {
        return res.status(403).json({
          success: false,
          message: 'Signature webhook Midtrans tidak valid.',
        });
      }

      const paymentRecord = await StudioModel.findPaymentByMidtransOrderId(orderId);
      if (!paymentRecord) {
        return res.status(404).json({
          success: false,
          message: 'Transaksi Midtrans tidak ditemukan.',
        });
      }

      await StudioModel.updatePaymentStatus(orderId, {
        transactionStatus: txStatus,
        paymentType,
      });

      const mapped = mapMidtransStatusToBooking(txStatus, fraudStatus);
      if (mapped) {
        await StudioModel.markBookingStatusFromMidtrans(paymentRecord.booking_id, {
          bookingStatus: mapped,
          paymentMethod: paymentType.toUpperCase(),
        });
      }

      return res.status(200).json({ success: true });
    } catch (error) {
      return next(error);
    }
  },
};
