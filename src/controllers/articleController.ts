import { Request, Response } from 'express';
import Article from '../models/Article';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc    Get all articles
// @route   GET /api/articles
// @access  Public
export const getArticles = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, page = 1, limit = 10 } = req.query;

    const query: any = {};
    if (category && category !== 'All') {
      query.category = category;
    }

    const articles = await Article.find(query)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ publishedDate: -1 });

    const total = await Article.countDocuments(query);

    res.status(200).json({
      success: true,
      count: articles.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      articles,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error fetching articles',
      error: error.message,
    });
  }
};

// @desc    Get single article
// @route   GET /api/articles/:id
// @access  Public
export const getArticle = async (req: Request, res: Response): Promise<void> => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      res.status(404).json({
        success: false,
        message: 'Article not found',
      });
      return;
    }

    // Increment views
    article.views += 1;
    await article.save();

    res.status(200).json({
      success: true,
      article,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error fetching article',
      error: error.message,
    });
  }
};

// @desc    Save/Unsave article
// @route   POST /api/articles/:id/save
// @access  Private
export const toggleSaveArticle = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const article = await Article.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!article || !user) {
      res.status(404).json({
        success: false,
        message: 'Article or user not found',
      });
      return;
    }

    const articleIndex = user.savedArticles.indexOf(article._id);

    if (articleIndex === -1) {
      // Save article
      user.savedArticles.push(article._id);
      article.saves += 1;
      await user.save();
      await article.save();

      res.status(200).json({
        success: true,
        message: 'Article saved successfully',
        saved: true,
      });
    } else {
      // Unsave article
      user.savedArticles.splice(articleIndex, 1);
      article.saves -= 1;
      await user.save();
      await article.save();

      res.status(200).json({
        success: true,
        message: 'Article unsaved successfully',
        saved: false,
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error toggling save article',
      error: error.message,
    });
  }
};

// @desc    Mark article as read
// @route   POST /api/articles/:id/read
// @access  Private
export const markAsRead = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const article = await Article.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!article || !user) {
      res.status(404).json({
        success: false,
        message: 'Article or user not found',
      });
      return;
    }

    if (!user.readArticles.includes(article._id)) {
      user.readArticles.push(article._id);
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Article marked as read',
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error marking article as read',
      error: error.message,
    });
  }
};

// @desc    Share article
// @route   POST /api/articles/:id/share
// @access  Private
export const shareArticle = async (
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

    user.sharedArticles += 1;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Article shared successfully',
      sharedCount: user.sharedArticles,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error sharing article',
      error: error.message,
    });
  }
};

// @desc    Get saved articles
// @route   GET /api/articles/saved
// @access  Private
export const getSavedArticles = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const user = await User.findById(req.user._id).populate('savedArticles');

    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      count: user.savedArticles.length,
      articles: user.savedArticles,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Error fetching saved articles',
      error: error.message,
    });
  }
};
