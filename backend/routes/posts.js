const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Post = require('../models/Post');
const authMiddleware = require('../middleware/auth');
const { generateSEOMeta, generateStructuredData } = require('../middleware/seo');

// @route   GET /api/blogs
// @desc    Get all published posts (public)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      tag, 
      category, 
      search,
      featured 
    } = req.query;
    
    const query = { published: true };
    
    // Filters
    if (tag) query.tags = tag.toLowerCase();
    if (category) query.category = category.toLowerCase();
    if (featured === 'true') query.featured = true;
    
    // Text search
    if (search) {
      query.$text = { $search: search };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    let postsQuery = Post.find(query)
      .select('-embedding -contentEn') // Exclude large fields from list
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // Add text score if searching
    if (search) {
      postsQuery = postsQuery.select('score').sort({ score: { $meta: 'textScore' } });
    }
    
    const [posts, total] = await Promise.all([
      postsQuery.lean(),
      Post.countDocuments(query)
    ]);
    
    res.json({
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/search
// @desc    AI-powered semantic search
// @access  Public
router.get('/search', async (req, res) => {
  try {
    const { q, limit = 10 } = req.query;
    
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ message: 'Query must be at least 2 characters' });
    }
    
    // Use MongoDB text search for now (can be enhanced with OpenAI embeddings)
    const results = await Post.semanticSearch(q, parseInt(limit));
    
    res.json({
      query: q,
      results,
      count: results.length
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/tags
// @desc    Get all unique tags with counts
// @access  Public
router.get('/tags', async (req, res) => {
  try {
    const tags = await Post.aggregate([
      { $match: { published: true } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { name: '$_id', count: 1, _id: 0 } }
    ]);
    
    res.json(tags);
  } catch (error) {
    console.error('Get tags error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/categories
// @desc    Get all unique categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Post.aggregate([
      { $match: { published: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { name: '$_id', count: 1, _id: 0 } }
    ]);
    
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/tag/:tag
// @desc    Get posts by tag
// @access  Public
router.get('/tag/:tag', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const tag = req.params.tag.toLowerCase();
    
    const query = { published: true, tags: tag };
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [posts, total] = await Promise.all([
      Post.find(query)
        .select('-embedding -contentEn')
        .sort({ publishedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Post.countDocuments(query)
    ]);
    
    res.json({
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get posts by tag error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/:slug
// @desc    Get single post by slug (public)
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const post = await Post.findOne({ 
      slug: req.params.slug,
      published: true 
    }).lean();
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Increment views (async, don't wait)
    Post.findByIdAndUpdate(post._id, { $inc: { views: 1 } }).exec();
    
    // Get related posts
    const related = await Post.getRelated(post._id, 4);
    
    // Generate SEO meta
    const seo = generateSEOMeta(post);
    const structuredData = generateStructuredData(post, `${req.protocol}://${req.get('host')}`);
    
    res.json({
      post: {
        ...post,
        views: post.views + 1 // Optimistic update
      },
      seo,
      structuredData,
      related
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/:slug/related
// @desc    Get related posts
// @access  Public
router.get('/:slug/related', async (req, res) => {
  try {
    const post = await Post.findOne({ slug: req.params.slug, published: true });
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const related = await Post.getRelated(post._id, 4);
    res.json(related);
  } catch (error) {
    console.error('Get related error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ==================== ADMIN ROUTES ====================

// @route   GET /api/blogs/admin/drafts
// @desc    Get draft posts only
// @access  Private
router.get('/admin/drafts', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [posts, total] = await Promise.all([
      Post.find({ published: false })
        .select('-embedding')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Post.countDocuments({ published: false })
    ]);
    
    res.json({ posts, pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) } });
  } catch (error) {
    console.error('Get drafts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/admin/recent/:days
// @desc    Get posts from last N days
// @access  Private
router.get('/admin/recent/:days', authMiddleware, async (req, res) => {
  try {
    const days = parseInt(req.params.days) || 7;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const posts = await Post.find({ createdAt: { $gte: since } })
      .select('-embedding')
      .sort({ createdAt: -1 })
      .lean();
    
    res.json({ posts, count: posts.length, days });
  } catch (error) {
    console.error('Get recent error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/admin/popular
// @desc    Get most viewed posts
// @access  Private
router.get('/admin/popular', authMiddleware, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const posts = await Post.find()
      .select('-embedding')
      .sort({ views: -1 })
      .limit(parseInt(limit))
      .lean();
    
    res.json({ posts });
  } catch (error) {
    console.error('Get popular error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/admin/all
// @desc    Get all posts (admin - includes unpublished)
// @access  Private
router.get('/admin/all', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    
    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [posts, total] = await Promise.all([
      Post.find(query)
        .select('-embedding')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Post.countDocuments(query)
    ]);
    
    res.json({
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get admin posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/blogs
// @desc    Create new post
// @access  Private
router.post('/', [
  authMiddleware,
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').trim().notEmpty().withMessage('Content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const postData = req.body;
    
    // Check for duplicate slug
    if (postData.slug) {
      const existing = await Post.findOne({ slug: postData.slug });
      if (existing) {
        return res.status(400).json({ message: 'Slug already exists' });
      }
    }
    
    const post = new Post(postData);
    await post.save();
    
    res.status(201).json(post);
  } catch (error) {
    console.error('Create post error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/blogs/:id
// @desc    Update post
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Check for slug conflict if slug is being changed
    if (req.body.slug && req.body.slug !== post.slug) {
      const existing = await Post.findOne({ 
        slug: req.body.slug,
        _id: { $ne: req.params.id }
      });
      if (existing) {
        return res.status(400).json({ message: 'Slug already exists' });
      }
    }
    
    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        post[key] = req.body[key];
      }
    });
    
    await post.save();
    res.json(post);
  } catch (error) {
    console.error('Update post error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/blogs/:id
// @desc    Delete post
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    await post.deleteOne();
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/blogs/:id/publish
// @desc    Toggle publish status
// @access  Private
router.post('/:id/publish', authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    post.published = !post.published;
    if (post.published && !post.publishedAt) {
      post.publishedAt = new Date();
    }
    
    await post.save();
    res.json({ published: post.published, publishedAt: post.publishedAt });
  } catch (error) {
    console.error('Toggle publish error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
