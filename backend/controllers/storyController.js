import { StoryModel } from '../models/storyModel.js';

export const getStories = async (req, res, next) => {
  try {
    const stories = await StoryModel.getAll();
    res.json({ success: true, data: stories });
  } catch (error) {
    next(error);
  }
};

export const getStoryById = async (req, res, next) => {
  try {
    const story = await StoryModel.getById(req.params.id);
    if (!story) {
      return res.status(404).json({ success: false, message: 'Cerita tidak ditemukan' });
    }
    res.json({ success: true, data: story });
  } catch (error) {
    next(error);
  }
};

export const createStory = async (req, res, next) => {
  try {
    const { title, content, author } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Judul dan konten wajib diisi' });
    }
    const newStory = await StoryModel.create({ title, content, author });
    res.status(201).json({ success: true, message: 'Cerita berhasil dibuat', data: newStory });
  } catch (error) {
    next(error);
  }
};

export const updateStory = async (req, res, next) => {
  try {
    const { title, content, author } = req.body;
    const updated = await StoryModel.update(req.params.id, { title, content, author });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Cerita tidak ditemukan' });
    }
    res.json({ success: true, message: 'Cerita berhasil diperbarui', data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteStory = async (req, res, next) => {
  try {
    const deleted = await StoryModel.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Cerita tidak ditemukan' });
    }
    res.json({ success: true, message: 'Cerita berhasil dihapus' });
  } catch (error) {
    next(error);
  }
};
