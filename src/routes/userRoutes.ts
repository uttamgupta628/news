import express from 'express';
import {
  updateProfile,
  updatePreferences,
  getUserStats,
} from '../controllers/userController';
import { protect } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(protect);

router.put('/profile', updateProfile);
router.put('/preferences', updatePreferences);
router.get('/stats', getUserStats);

export default router;
