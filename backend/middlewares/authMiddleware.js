import { StudioModel } from '../models/studioModel.js';
import {
  isAdminOnlyRole,
  isStudioStaffRole,
  verifyToken,
} from '../utils/security.js';

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export async function optionalAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      req.user = null;
      return next();
    }
    const decoded = verifyToken(token);
    if (!decoded?.sub) {
      req.user = null;
      return next();
    }
    const user = await StudioModel.findUserById(decoded.sub);
    req.user = user || null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Silakan masuk ke akun Anda terlebih dahulu.',
      });
    }
    const decoded = verifyToken(token);
    if (!decoded?.sub) {
      return res.status(401).json({
        success: false,
        message: 'Sesi Anda telah berakhir. Silakan masuk kembali.',
      });
    }
    const user = await StudioModel.findUserById(decoded.sub);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Akun tidak ditemukan atau sudah dinonaktifkan.',
      });
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireStaff(req, res, next) {
  if (!req.user || !isStudioStaffRole(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Fitur ini hanya untuk Admin atau Fotografer studio.',
    });
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || !isAdminOnlyRole(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Fitur ini hanya untuk Admin.',
    });
  }
  return next();
}
