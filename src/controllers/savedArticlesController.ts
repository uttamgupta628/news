import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Get saved articles
// @route   GET /api/users/saved-articles
// @access  Private
export const getSavedArticles = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user._id).select('savedArticles');
    
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      savedArticles: user.savedArticles || [],
      count: user.savedArticles?.length || 0,
    });
  } catch (error: any) {
    console.error('Get saved articles error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching saved articles',
      error: error.message,
    });
  }
};

// @desc    Save an article
// @route   POST /api/users/saved-articles/:articleId
// @access  Private
export const saveArticle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { articleId } = req.params;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    // Initialize savedArticles if it doesn't exist
    if (!user.savedArticles) {
      user.savedArticles = [];
    }

    // Check if already saved (check by article ID)
    const alreadySaved = user.savedArticles.some(
      (article: any) => article.id === articleId
    );

    if (alreadySaved) {
      res.status(400).json({
        success: false,
        message: 'Article already saved',
      });
      return;
    }

    // Get article data from request body
    const articleData = req.body;
    
    // Validate required fields
    if (!articleData.title) {
      res.status(400).json({
        success: false,
        message: 'Article title is required',
      });
      return;
    }

    // Create article object with ID and data
    const savedArticle = {
      id: articleId,
      title: articleData.title,
      description: articleData.description || '',
      image: articleData.image || '',
      readTime: articleData.readTime || '5 min',
      date: articleData.date || new Date().toISOString(),
      category: articleData.category || 'General',
      source: articleData.source || 'Unknown',
      url: articleData.url || '',
      savedDate: new Date(),
    };

    // Push as plain object (not casting to any which can cause issues)
    user.savedArticles.push(savedArticle);
    
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Article saved successfully',
      savedArticles: user.savedArticles,
    });
  } catch (error: any) {
    console.error('Save article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error saving article',
      error: error.message,
    });
  }
};

// @desc    Unsave an article
// @route   DELETE /api/users/saved-articles/:articleId
// @access  Private
export const unsaveArticle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { articleId } = req.params;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    if (!user.savedArticles) {
      user.savedArticles = [];
    }

    // Check if article exists before removing
    const articleExists = user.savedArticles.some(
      (article: any) => article.id === articleId
    );

    if (!articleExists) {
      res.status(404).json({
        success: false,
        message: 'Article not found in saved articles',
      });
      return;
    }

    // Filter out the article by ID
    user.savedArticles = user.savedArticles.filter(
      (article: any) => article.id !== articleId
    ) as any;
    
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Article removed from saved',
      savedArticles: user.savedArticles,
    });
  } catch (error: any) {
    console.error('Unsave article error:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing article',
      error: error.message,
    });
  }
};








