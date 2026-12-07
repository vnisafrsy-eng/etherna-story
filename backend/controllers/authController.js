import { StudioModel } from '../models/studioModel.js';
import {
  hashPassword,
  isAdminOnlyRole,
  sanitizeUrl,
  signToken,
  verifyPassword,
} from '../utils/security.js';

export const AuthController = {
  async register(req, res, next) {
    try {
      const cleanName = String(req.body?.name || '').trim();
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      const cleanPhone = String(req.body?.phone || '').trim();
      const password = String(req.body?.password || '');

      if (!cleanName) {
        return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
      }
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return res.status(400).json({ success: false, message: 'Masukkan alamat email yang valid.' });
      }
      if (!password || password.length < 6) {
        return res.status(400).json({ success: false, message: 'Kata sandi minimal 6 karakter.' });
      }

      const existing = await StudioModel.findUserWithPasswordByEmail(cleanEmail);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'Email ini sudah terdaftar. Silakan masuk atau gunakan email lain.',
        });
      }

      const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const passwordHash = hashPassword(password);

      // Pendaftaran publik selalu berstatus Pelanggan (anti privilege escalation)
      const user = await StudioModel.createUser({
        id,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        passwordHash,
        role: 'Pelanggan',
      });

      const token = signToken({ sub: user.id });
      return res.status(201).json({ success: true, user, token });
    } catch (error) {
      return next(error);
    }
  },

  async login(req, res, next) {
    try {
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      const password = String(req.body?.password || '');

      if (!cleanEmail || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email dan kata sandi wajib diisi.',
        });
      }

      const record = await StudioModel.findUserWithPasswordByEmail(cleanEmail);
      if (!record || !verifyPassword(password, record.password_hash)) {
        return res.status(401).json({
          success: false,
          message: 'Email atau kata sandi salah. Silakan periksa kembali.',
        });
      }

      const user = await StudioModel.findUserById(record.id);
      const token = signToken({ sub: user.id });
      return res.status(200).json({ success: true, user, token });
    } catch (error) {
      return next(error);
    }
  },

  async me(req, res) {
    return res.status(200).json({ success: true, user: req.user });
  },

  async updateProfile(req, res, next) {
    try {
      const cleanName = String(req.body?.name || '').trim();
      const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
      const cleanPhone = String(req.body?.phone || '').trim();
      const rawAvatar = String(req.body?.avatar || '').trim();

      if (!cleanName) {
        return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
      }
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return res.status(400).json({ success: false, message: 'Masukkan alamat email yang valid.' });
      }

      const safeAvatar = rawAvatar
        ? sanitizeUrl(rawAvatar, { allowRelative: false, allowDataImage: true })
        : '';
      if (rawAvatar && !safeAvatar) {
        return res.status(400).json({
          success: false,
          message: 'Link foto profil harus berupa URL http/https yang valid.',
        });
      }

      const existing = await StudioModel.findUserWithPasswordByEmail(cleanEmail);
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({
          success: false,
          message: 'Email tersebut sudah dipakai akun lain.',
        });
      }

      const user = await StudioModel.updateUserProfile(req.user.id, {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        avatar: safeAvatar,
      });

      return res.status(200).json({ success: true, user });
    } catch (error) {
      return next(error);
    }
  },

  async changePassword(req, res, next) {
    try {
      const currentPassword = String(req.body?.currentPassword || '');
      const newPassword = String(req.body?.newPassword || '');

      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Masukkan kata sandi saat ini terlebih dahulu.',
        });
      }
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Kata sandi baru minimal 6 karakter.',
        });
      }
      if (currentPassword === newPassword) {
        return res.status(400).json({
          success: false,
          message: 'Kata sandi baru harus berbeda dari kata sandi saat ini.',
        });
      }

      const record = await StudioModel.findUserWithPasswordById(req.user.id);
      if (!record || !verifyPassword(currentPassword, record.password_hash)) {
        return res.status(400).json({
          success: false,
          message: 'Kata sandi saat ini tidak sesuai.',
        });
      }

      await StudioModel.updateUserPassword(req.user.id, hashPassword(newPassword));
      return res.status(200).json({
        success: true,
        message: 'Kata sandi berhasil diperbarui.',
      });
    } catch (error) {
      return next(error);
    }
  },

  async listUsers(req, res, next) {
    try {
      const users = await StudioModel.listUsers();
      return res.status(200).json({ success: true, users });
    } catch (error) {
      return next(error);
    }
  },

  async updateUserRole(req, res, next) {
    try {
      const targetId = req.params.id;
      const newRole = String(req.body?.role || '').trim();
      const allowedRoles = ['Pelanggan', 'Admin', 'Fotografer'];

      if (!allowedRoles.includes(newRole)) {
        return res.status(400).json({
          success: false,
          message: 'Peran tidak valid. Pilih Pelanggan, Admin, atau Fotografer.',
        });
      }

      const users = await StudioModel.listUsers();
      const target = users.find((u) => u.id === targetId);
      if (!target) {
        return res.status(404).json({ success: false, message: 'Akun tidak ditemukan.' });
      }

      if (isAdminOnlyRole(target.role) && !isAdminOnlyRole(newRole)) {
        const otherAdmins = users.filter(
          (u) => u.id !== targetId && isAdminOnlyRole(u.role)
        );
        if (otherAdmins.length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Minimal harus ada 1 akun Admin yang tersisa.',
          });
        }
      }

      const updatedUsers = await StudioModel.updateUserRole(targetId, newRole);
      return res.status(200).json({ success: true, users: updatedUsers });
    } catch (error) {
      return next(error);
    }
  },

  async deleteUser(req, res, next) {
    try {
      const targetId = req.params.id;
      if (targetId === req.user.id) {
        return res.status(400).json({
          success: false,
          message: 'Akun yang sedang Anda gunakan tidak dapat dihapus.',
        });
      }

      const users = await StudioModel.listUsers();
      const target = users.find((u) => u.id === targetId);
      if (!target) {
        return res.status(404).json({
          success: false,
          message: 'Akun pengguna tidak ditemukan.',
        });
      }

      if (isAdminOnlyRole(target.role)) {
        const remainingAdmins = users.filter(
          (u) => u.id !== targetId && isAdminOnlyRole(u.role)
        );
        if (remainingAdmins.length === 0) {
          return res.status(400).json({
            success: false,
            message: 'Minimal harus ada 1 akun Admin yang tersisa.',
          });
        }
      }

      const updatedUsers = await StudioModel.deleteUser(targetId);
      return res.status(200).json({ success: true, users: updatedUsers });
    } catch (error) {
      return next(error);
    }
  },
};
