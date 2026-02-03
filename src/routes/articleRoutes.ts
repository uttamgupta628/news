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

// Protected routes - PUT SPECIFIC ROUTES BEFORE :id ROUTES
router.get('/user/saved', protect, getSavedArticles);  // ✅ Move this BEFORE /:id

// Article-specific routes
router.get('/:id', getArticle);  // ✅ Now this won't catch /user/saved
router.post('/:id/save', protect, toggleSaveArticle);
router.post('/:id/read', protect, markAsRead);
router.post('/:id/share', protect, shareArticle);

export default router;