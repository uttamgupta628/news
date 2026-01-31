import express from 'express';
import { getNews, getNewsByCategory, searchNews } from '../controllers/newsController';

const router = express.Router();

router.get('/articles', getNews);
router.get('/category/:category', getNewsByCategory);
router.get('/search', searchNews);

export default router;