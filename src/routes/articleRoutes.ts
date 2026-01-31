import express from 'express';
import {
  getArticles,
  getArticle,
  toggleSaveArticle,
  markAsRead,
  shareArticle,
  getSavedArticles,
} from '../controllers/articleController';
import { protect } from '../middleware/auth';

const router = express.Router();

// Public routes
router.get('/', getArticles);
router.get('/:id', getArticle);

// Protected routes
router.post('/:id/save', protect, toggleSaveArticle);
router.post('/:id/read', protect, markAsRead);
router.post('/:id/share', protect, shareArticle);
router.get('/user/saved', protect, getSavedArticles);

export default router;
