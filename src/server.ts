import dotenv from 'dotenv';
dotenv.config(); // ← Move this to the TOP, before ANY other imports!

import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import connectDB from './config/database';
// Import routes
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import articleRoutes from './routes/articleRoutes';
import newsRoutes from './routes/newsRoutes';
import passwordResetRouter from './routes/passwordReset';

// Initialize express app
const app: Application = express();

// Connect to database
connectDB();

// ✅ CORS must be BEFORE routes
app.use(cors({
  origin: '*',  // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/password-reset', passwordResetRouter);

// Health check route
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ✅ FIX: Convert PORT to number explicitly
const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📡 Listening on 0.0.0.0:${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Android emulator: http://10.0.2.2:${PORT}`);
  console.log(`🌐 iOS simulator: http://localhost:${PORT}`);
});

export default app;