import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/api.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { testDbConnection } from './config/db.js';
import { StoryModel } from './models/storyModel.js';
import { StudioModel } from './models/studioModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (
  process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Izinkan non-browser / same-origin / origin terdaftar (plus localhost dev di mode development)
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        (process.env.NODE_ENV !== 'production' &&
          /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+):\d+$/.test(origin))
      ) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// API Routes
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Selamat datang di Etherna Story API',
    endpoints: {
      health: '/api/health',
      bootstrap: '/api/studio/bootstrap',
      auth: '/api/auth/login',
      orders: '/api/orders',
    },
  });
});

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

// Central Error Handler
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);

  const dbStatus = await testDbConnection();
  if (dbStatus.success) {
    try {
      await Promise.all([StoryModel.initTable(), StudioModel.initAll()]);
      console.log('📦 Tabel database Etherna Story siap digunakan.');
    } catch (err) {
      console.warn('⚠️ Gagal inisialisasi tabel:', err.message);
    }
  }
});
