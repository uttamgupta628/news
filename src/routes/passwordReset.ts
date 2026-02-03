// src/routes/passwordReset.ts
import express from 'express';
import {
  sendOTP,
  verifyOTP,
  resetPassword,
} from '../controllers/passwordResetController';

const router = express.Router();

// All public – user doesn't have a valid token yet
router.post('/send-otp',       sendOTP);        // step 1 – email OTP
router.post('/verify-otp',     verifyOTP);      // step 2 – verify code
router.post('/reset-password', resetPassword);  // step 3 – set new password

export default router;