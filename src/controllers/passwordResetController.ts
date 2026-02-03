// src/controllers/passwordResetController.ts
import { Request, Response } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import OTP from '../models/OTP';
import { sendOTPEmail } from '../utils/sendgrid';

/* ──────────────────────────────────────────────
   helpers
   ────────────────────────────────────────────── */
const generateOTP = (): string => {
  // 6 digit numeric OTP
  return crypto.randomInt(100000, 999999).toString();
};

const hashOTP = async (otp: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(otp, salt);
};

/* ──────────────────────────────────────────────
   POST  /api/password-reset/send-otp
   body  { email }
   ────────────────────────────────────────────── */
export const sendOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ success: false, message: 'Email is required' });
      return;
    }

    // Check user exists
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // Return generic message – do NOT reveal whether email exists
      res.status(200).json({
        success: true,
        message: 'If this email is registered, you will receive an OTP shortly.',
      });
      return;
    }

    // Delete any previous OTP for this email
    await OTP.deleteOne({ email: email.toLowerCase().trim() });

    // Generate & hash OTP
    const plainOTP = generateOTP();
    const hashedOTP = await hashOTP(plainOTP);

    // Save OTP – expires in 10 minutes
    await OTP.create({
      email: email.toLowerCase().trim(),
      otp: hashedOTP,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min
    });

    // Send email via SendGrid
    await sendOTPEmail(email.toLowerCase().trim(), plainOTP);

    res.status(200).json({
      success: true,
      message: 'If this email is registered, you will receive an OTP shortly.',
    });
  } catch (error: any) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending OTP. Please try again.',
    });
  }
};

/* ──────────────────────────────────────────────
   POST  /api/password-reset/verify-otp
   body  { email, otp }
   ────────────────────────────────────────────── */
export const verifyOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400).json({ success: false, message: 'Email and OTP are required' });
      return;
    }

    // Find the OTP document
    const otpDoc = await OTP.findOne({ email: email.toLowerCase().trim() });

    if (!otpDoc) {
      res.status(400).json({ success: false, message: 'OTP expired or invalid' });
      return;
    }

    // Check if already used
    if (otpDoc.used) {
      res.status(400).json({ success: false, message: 'OTP has already been used' });
      return;
    }

    // Check if expired
    if (otpDoc.expiresAt < new Date()) {
      await OTP.deleteOne({ email: email.toLowerCase().trim() });
      res.status(400).json({ success: false, message: 'OTP has expired' });
      return;
    }

    // Max 5 attempts
    if (otpDoc.attempts >= 5) {
      await OTP.deleteOne({ email: email.toLowerCase().trim() });
      res.status(400).json({ success: false, message: 'Too many attempts. Please request a new OTP.' });
      return;
    }

    // Compare OTP
    const isMatch = await bcrypt.compare(otp, otpDoc.otp);

    if (!isMatch) {
      otpDoc.attempts += 1;
      await otpDoc.save();
      const remaining = 5 - otpDoc.attempts;
      res.status(400).json({
        success: false,
        message: `Invalid OTP. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`,
      });
      return;
    }

    // Mark OTP as verified (not deleted yet – needed for reset step)
    otpDoc.used = true;
    await otpDoc.save();

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying OTP',
    });
  }
};

/* ──────────────────────────────────────────────
   POST  /api/password-reset/reset-password
   body  { email, newPassword }
   ────────────────────────────────────────────── */
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, newPassword } = req.body;

    if (!email || !newPassword) {
      res.status(400).json({ success: false, message: 'Email and new password are required' });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      return;
    }

    // Verify OTP was actually verified before allowing reset
    const otpDoc = await OTP.findOne({ email: email.toLowerCase().trim() });

    if (!otpDoc || !otpDoc.used) {
      res.status(400).json({ success: false, message: 'OTP not verified. Please verify OTP first.' });
      return;
    }

    // Find the user
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // ✅ FIX: Just set the password - let the pre-save hook hash it
    user.password = newPassword;
    await user.save();

    // Delete the OTP document – no longer needed
    await OTP.deleteOne({ email: email.toLowerCase().trim() });

    res.status(200).json({
      success: true,
      message: 'Password reset successfully',
    });
  } catch (error: any) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Error resetting password',
    });
  }
};