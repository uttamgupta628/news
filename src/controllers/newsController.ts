import { Request, Response } from 'express';
import axios from 'axios';

// You can use NewsAPI.org or GNews.io
const NEWS_API_KEY = process.env.NEWS_API_KEY || '5b597006c5d64733bf5b12c49c4d7b83';
const NEWS_API_URL = 'https://newsapi.org/v2';
// Alternative: const NEWS_API_URL = 'https://gnews.io/api/v4';

// Calculate read time based on content length
const calculateReadTime = (content: string): string => {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return `${minutes} min read`;
};

// Format date to readable format
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

// @desc    Get latest news articles
// @route   GET /api/news/articles
// @access  Public
export const getNews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, page = 1, limit = 20 } = req.query;

    let endpoint = `${NEWS_API_URL}/top-headlines`;
    const params: any = {
      apiKey: NEWS_API_KEY,
      language: 'en',
      pageSize: limit,
      page: page,
    };

    // Add category if provided
    if (category) {
      params.category = category;
    } else {
      params.country = 'us'; // Default to US news
    }

    const response = await axios.get(endpoint, { params });

    // Transform the data to match our interface
    const articles = response.data.articles.map((article: any, index: number) => ({
      id: `${Date.now()}-${index}`,
      title: article.title,
      description: article.description || article.content || 'No description available',
      image: article.urlToImage || 'https://via.placeholder.com/400x300?text=No+Image',
      url: article.url,
      readTime: calculateReadTime(article.content || article.description || ''),
      date: formatDate(article.publishedAt),
      category: category || 'General',
      source: article.source?.name || 'Unknown',
      author: article.author || 'Unknown',
      content: article.content,
    }));

    res.status(200).json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error: any) {
    console.error('Error fetching news:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching news articles',
      error: error.message,
    });
  }
};

// @desc    Get news by category
// @route   GET /api/news/category/:category
// @access  Public
export const getNewsByCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.params;

    const response = await axios.get(`${NEWS_API_URL}/top-headlines`, {
      params: {
        apiKey: NEWS_API_KEY,
        category: category,
        language: 'en',
        pageSize: 20,
      },
    });

    const articles = response.data.articles.map((article: any, index: number) => ({
      id: `${Date.now()}-${index}`,
      title: article.title,
      description: article.description || article.content || 'No description available',
      image: article.urlToImage || 'https://via.placeholder.com/400x300?text=No+Image',
      url: article.url,
      readTime: calculateReadTime(article.content || article.description || ''),
      date: formatDate(article.publishedAt),
      category: category,
      source: article.source?.name || 'Unknown',
      author: article.author || 'Unknown',
      content: article.content,
    }));

    res.status(200).json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error: any) {
    console.error('Error fetching news by category:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching news by category',
      error: error.message,
    });
  }
};

// @desc    Search news
// @route   GET /api/news/search
// @access  Public
export const searchNews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { q } = req.query;

    if (!q) {
      res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
      return;
    }

    const response = await axios.get(`${NEWS_API_URL}/everything`, {
      params: {
        apiKey: NEWS_API_KEY,
        q: q,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 20,
      },
    });

    const articles = response.data.articles.map((article: any, index: number) => ({
      id: `${Date.now()}-${index}`,
      title: article.title,
      description: article.description || article.content || 'No description available',
      image: article.urlToImage || 'https://via.placeholder.com/400x300?text=No+Image',
      url: article.url,
      readTime: calculateReadTime(article.content || article.description || ''),
      date: formatDate(article.publishedAt),
      source: article.source?.name || 'Unknown',
      author: article.author || 'Unknown',
      content: article.content,
    }));

    res.status(200).json({
      success: true,
      count: articles.length,
      articles,
    });
  } catch (error: any) {
    console.error('Error searching news:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching news',
      error: error.message,
    });
  }
};