import { Router } from 'express';
import Post from '../models/Post';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// @route   GET /api/blogs
// @desc    Get all published posts (public)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, tag, category, search } = req.query;

    const query: any = { published: true };

    if (tag) query.tags = (tag as string).toLowerCase();
    if (category) query.category = (category as string).toLowerCase();
    if (search) query.$text = { $search: search as string };

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    let postsQuery = Post.find(query)
      .select('-contentEn')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit as string));

    if (search) {
      postsQuery = postsQuery.select('score').sort({ score: { $meta: 'textScore' } });
    }

    const [posts, total] = await Promise.all([
      postsQuery.lean(),
      Post.countDocuments(query),
    ]);

    res.json({
      posts,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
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
      published: true,
    }).lean();

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Increment views (async, don't wait)
    Post.findByIdAndUpdate(post._id, { $inc: { views: 1 } }).exec();

    res.json({
      post: {
        ...post,
        views: post.views + 1,
      },
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/blogs/admin/all
// @desc    Get all posts (admin - includes unpublished)
// @access  Private
router.get('/admin/all', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    const query: any = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [posts, total] = await Promise.all([
      Post.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit as string))
        .lean(),
      Post.countDocuments(query),
    ]);

    res.json({
      posts,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Get admin posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/blogs
// @desc    Create new post
// @access  Private
router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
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
    if ((error as any).code === 11000) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/blogs/:id
// @desc    Update post
// @access  Private
router.put('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check for slug conflict
    if (req.body.slug && req.body.slug !== post.slug) {
      const existing = await Post.findOne({
        slug: req.body.slug,
        _id: { $ne: req.params.id },
      });
      if (existing) {
        return res.status(400).json({ message: 'Slug already exists' });
      }
    }

    // Update fields
    Object.keys(req.body).forEach((key) => {
      if (req.body[key] !== undefined) {
        (post as any)[key] = req.body[key];
      }
    });

    await post.save();
    res.json(post);
  } catch (error) {
    console.error('Update post error:', error);
    if ((error as any).code === 11000) {
      return res.status(400).json({ message: 'Slug already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/blogs/:id
// @desc    Delete post
// @access  Private
router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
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
router.post('/:id/publish', authMiddleware, async (req: AuthRequest, res) => {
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

export default router;
