import express from 'express';
import { 
  updateProfile, 
  updatePreferences, 
  getUserStats 
} from '../controllers/userController';
import { 
  getSavedArticles, 
  saveArticle, 
  unsaveArticle
} from '../controllers/savedArticlesController';
import { protect } from '../middleware/auth';

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.put('/preferences', protect, updatePreferences);
router.get('/stats', protect, getUserStats);

// Saved articles routes
router.get('/saved-articles', protect, getSavedArticles);
router.post('/saved-articles/:articleId', protect, saveArticle);
router.delete('/saved-articles/:articleId', protect, unsaveArticle);

export default router;