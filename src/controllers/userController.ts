import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { fullName, email, phone, location, bio } = req.body;
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }
    
    // Update fields
    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone; // Allow empty string
    if (location !== undefined) user.location = location; // Allow empty string
    if (bio !== undefined) user.bio = bio; // Allow empty string
    
    await user.save();
    
    // Return user data without password
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar,
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
        language: user.language,
        notificationsEnabled: user.notificationsEnabled,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message,
    });
  }
};

// @desc    Update user preferences
// @route   PUT /api/users/preferences
// @access  Private
export const updatePreferences = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { language, notificationsEnabled } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    if (language) user.language = language;
    if (typeof notificationsEnabled !== 'undefined') {
      user.notificationsEnabled = notificationsEnabled;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Preferences updated successfully',
      user,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error updating preferences',
      error: error.message,
    });
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
export const getUserStats = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    const stats = {
      readArticles: user.readArticles.length,
      savedArticles: user.savedArticles.length,
      sharedArticles: user.sharedArticles,
    };

    res.status(200).json({
      success: true,
      stats,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user stats',
      error: error.message,
    });
  }
};
