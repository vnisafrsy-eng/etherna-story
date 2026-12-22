import express from 'express';
import { getHealth } from '../controllers/healthController.js';
import {
  getStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory,
} from '../controllers/storyController.js';
import { AuthController } from '../controllers/authController.js';
import { StudioController } from '../controllers/studioController.js';
import {
  optionalAuth,
  requireAdmin,
  requireAuth,
  requireStaff,
} from '../middlewares/authMiddleware.js';

const router = express.Router();

// Health check
router.get('/health', getHealth);

// Auth & Profil
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);
router.get('/auth/me', requireAuth, AuthController.me);
router.put('/auth/profile', requireAuth, AuthController.updateProfile);
router.put('/auth/password', requireAuth, AuthController.changePassword);

// Manajemen Akun (khusus Admin)
router.get('/users', requireAuth, requireAdmin, AuthController.listUsers);
router.patch('/users/:id/role', requireAuth, requireAdmin, AuthController.updateUserRole);
router.delete('/users/:id', requireAuth, requireAdmin, AuthController.deleteUser);

// Data Studio, Paket, Foto, & Slot
router.get('/studio/bootstrap', optionalAuth, StudioController.getBootstrap);
router.put('/packages/:id', requireAuth, requireAdmin, StudioController.updatePackage);
router.put('/site-photos', requireAuth, requireAdmin, StudioController.updateSitePhotos);
router.post('/site-photos/reset', requireAuth, requireAdmin, StudioController.resetSitePhotos);
router.post('/portfolio', requireAuth, requireStaff, StudioController.addPortfolioItem);
router.put('/portfolio/:id', requireAuth, requireStaff, StudioController.updatePortfolioItem);
router.delete('/portfolio/:id', requireAuth, requireStaff, StudioController.deletePortfolioItem);
router.post('/slots/toggle', requireAuth, requireAdmin, StudioController.toggleSlot);
router.post('/slots/open-range', requireAuth, requireAdmin, StudioController.openScheduleRange);
router.post('/photographers/me/unavailable/toggle', requireAuth, requireStaff, StudioController.toggleMyUnavailableSlot);
router.get('/photographers/monthly-stats', requireAuth, requireStaff, StudioController.getPhotographerMonthlyStats);

// Pemesanan & Penyelesaian Sesi Foto
router.post('/orders', requireAuth, StudioController.createOrder);
router.post('/orders/:id/pay', requireAuth, StudioController.payOrder);
router.post('/orders/:id/snap', requireAuth, StudioController.createSnapPayment);
router.post('/orders/:id/sync-payment', requireAuth, StudioController.syncPaymentStatus);
router.post('/orders/:id/cancel', requireAuth, StudioController.cancelOrder);
router.patch('/orders/:id/drive-link', requireAuth, requireStaff, StudioController.updateDriveLink);
router.patch('/orders/:id/complete', requireAuth, requireStaff, StudioController.completeOrder);
router.patch('/orders/:id/assign-photographer', requireAuth, requireAdmin, StudioController.assignPhotographer);

// Midtrans Payment Gateway Config & Webhook
router.get('/payments/config', StudioController.getPaymentConfig);
router.post('/payments/midtrans-webhook', StudioController.midtransWebhook);

// Legacy Stories endpoints
router.get('/stories', getStories);
router.get('/stories/:id', getStoryById);
router.post('/stories', createStory);
router.put('/stories/:id', updateStory);
router.delete('/stories/:id', deleteStory);

export default router;
