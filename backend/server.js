import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { testDbConnection } from './config/db.js';
import { StoryModel } from './models/storyModel.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api', apiRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Selamat datang di Etherna Story API',
    endpoints: {
      health: '/api/health',
      stories: '/api/stories',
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
  
  // Test DB connection & auto-initialize table
  const dbStatus = await testDbConnection();
  if (dbStatus.success) {
    try {
      await StoryModel.initTable();
      console.log('📦 Tabel database siap digunakan.');
    } catch (err) {
      console.warn('⚠️ Gagal inisialisasi tabel:', err.message);
    }
  }
});
