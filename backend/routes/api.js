import express from 'express';
import { getHealth } from '../controllers/healthController.js';
import {
  getStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory,
} from '../controllers/storyController.js';

const router = express.Router();

// Health check endpoint
router.get('/health', getHealth);

// Stories CRUD endpoints
router.get('/stories', getStories);
router.get('/stories/:id', getStoryById);
router.post('/stories', createStory);
router.put('/stories/:id', updateStory);
router.delete('/stories/:id', deleteStory);

export default router;
