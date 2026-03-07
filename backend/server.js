const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
require('dotenv').config();

const connectDB = require('./config/db');
const { seoHeaders } = require('./middleware/seo');

// Import routes
const postsRoutes = require('./routes/posts');
const authRoutes = require('./routes/auth');
const uploadRoutes = require('./routes/upload');
const generateImageRoutes = require('./routes/generateImage');

const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for API
  crossOriginEmbedderPolicy: false
}));

// CORS - Allow portfolio and admin domains
const allowedOrigins = [
  'http://localhost:5173',  // Admin dev
  'http://localhost:3000',  // Portfolio dev
  process.env.ADMIN_URL,
  process.env.PORTFOLIO_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Compression
app.use(compression());

// SEO headers
app.use(seoHeaders);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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
    env: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/blogs', postsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/generate-image', generateImageRoutes);

// Sitemap endpoint for SEO
app.get('/sitemap.xml', async (req, res) => {
  try {
    const Post = require('./models/Post');
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    
    const posts = await Post.find({ published: true })
      .select('slug updatedAt publishedAt')
      .sort({ publishedAt: -1 })
      .lean();
    
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/blog</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  ${posts.map(post => `
  <url>
    <loc>${baseUrl}/blog/${post.slug}</loc>
    <lastmod>${(post.updatedAt || post.publishedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('')}
</urlset>`;
    
    res.setHeader('Content-Type', 'application/xml');
    res.send(sitemap.trim());
  } catch (error) {
    console.error('Sitemap error:', error);
    res.status(500).send('Error generating sitemap');
  }
});

// RSS Feed endpoint
app.get('/rss.xml', async (req, res) => {
  try {
    const Post = require('./models/Post');
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const blogName = process.env.BLOG_NAME || 'My Blog';
    const blogDescription = process.env.BLOG_DESCRIPTION || 'A personal blog';
    
    const posts = await Post.find({ published: true })
      .sort({ publishedAt: -1 })
      .limit(20)
      .lean();
    
    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${blogName}</title>
    <link>${baseUrl}</link>
    <description>${blogDescription}</description>
    <language>th</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml"/>
    ${posts.map(post => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid isPermaLink="true">${baseUrl}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt || '')}</description>
      <category>${(post.tags || []).join(', ')}</category>
    </item>`).join('')}
  </channel>
</rss>`;
    
    res.setHeader('Content-Type', 'application/xml');
    res.send(rss.trim());
  } catch (error) {
    console.error('RSS error:', error);
    res.status(500).send('Error generating RSS');
  }
});

// XML escape helper
function escapeXml(unsafe) {
  if (!unsafe) return '';
  return unsafe.replace(/[<>&'"]/g, c => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
    }
  });
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'CORS error: Origin not allowed' });
  }
  
  res.status(500).json({ 
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message 
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 API Documentation:`);
  console.log(`   GET  /api/blogs - List all posts`);
  console.log(`   GET  /api/blogs/:slug - Get single post`);
  console.log(`   GET  /api/blogs/search?q=query - Search posts`);
  console.log(`   GET  /sitemap.xml - SEO Sitemap`);
  console.log(`   GET  /rss.xml - RSS Feed`);
});

module.exports = app;
