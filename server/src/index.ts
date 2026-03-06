import express from 'express';
import cors from 'cors';
import compression from 'compression';
import dotenv from 'dotenv';
import connectDB from './config/db';
import { apiLimiter } from './middleware/rateLimit';

// Import routes
import postsRoutes from './routes/posts';
import authRoutes from './routes/auth';
import uploadRoutes from './routes/upload';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS for Next.js apps
app.use(cors({
  origin: [
    'http://localhost:3000',   // web
    'http://localhost:3001',   // admin
    process.env.WEB_URL,
    process.env.ADMIN_URL,
  ].filter(Boolean),
  credentials: true,
}));

// Compression
app.use(compression());

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use(apiLimiter);

// Request logging in development
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
  });
}

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    env: process.env.NODE_ENV || 'development',
  });
});

// API Routes
app.use('/api/blogs', postsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);

// TODO: MCP routes (Phase 4)
// app.use('/mcp', mcpRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    message: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 API: http://localhost:${PORT}/api`);
  console.log(`💚 Health: http://localhost:${PORT}/health`);
  console.log('');
  console.log('Available endpoints:');
  console.log(`  GET  /api/blogs`);
  console.log(`  GET  /api/blogs/:slug`);
  console.log(`  GET  /api/blogs/admin/all`);
  console.log(`  POST /api/blogs`);
  console.log(`  PUT  /api/blogs/:id`);
  console.log(`  DELETE /api/blogs/:id`);
  console.log(`  POST /api/auth/login`);
  console.log(`  POST /api/upload/image`);
});

export default app;
