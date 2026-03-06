const mongoose = require('mongoose');
const slugify = require('slugify');
const readingTime = require('reading-time');

const postSchema = new mongoose.Schema({
  // Basic Info
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  titleEn: {
    type: String,
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  
  // URL & SEO
  slug: {
    type: String,
    unique: true,
    index: true
  },
  
  // Content
  content: {
    type: String,
    required: [true, 'Content is required']
  },
  contentEn: {
    type: String,
    default: ''
  },
  
  // Excerpt for SEO
  excerpt: {
    type: String,
    maxlength: [500, 'Excerpt cannot exceed 500 characters']
  },
  excerptEn: {
    type: String,
    maxlength: [500, 'Excerpt cannot exceed 500 characters']
  },
  
  // Reading time
  readingTime: {
    type: String,
    default: '0 min read'
  },
  
  // Taxonomy
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  category: {
    type: String,
    trim: true,
    lowercase: true,
    default: 'general'
  },
  
  // Media
  coverImage: {
    type: String,
    default: ''
  },
  ogImage: {
    type: String,
    default: ''
  },
  
  // Status
  published: {
    type: Boolean,
    default: false,
    index: true
  },
  publishedAt: {
    type: Date,
    index: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  
  // Analytics
  views: {
    type: Number,
    default: 0
  },
  
  // AI Search - Vector embeddings for semantic search
  embedding: {
    type: [Number],
    default: [],
    index: '2dsphere'
  },
  
  // SEO Meta
  metaTitle: {
    type: String,
    maxlength: [70, 'Meta title should be under 70 characters']
  },
  metaDescription: {
    type: String,
    maxlength: [160, 'Meta description should be under 160 characters']
  },
  keywords: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  
  // Canonical URL
  canonicalUrl: {
    type: String,
    default: ''
  },
  
  // Author
  author: {
    type: String,
    default: 'Admin'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for SEO and search
postSchema.index({ title: 'text', content: 'text', tags: 'text', keywords: 'text' });
postSchema.index({ tags: 1 });
postSchema.index({ category: 1 });
postSchema.index({ published: 1, publishedAt: -1 });
postSchema.index({ featured: 1 });

// Pre-save middleware
postSchema.pre('save', function(next) {
  // Generate slug
  if (!this.slug || this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true, locale: 'th' });
  }
  
  // Calculate reading time
  const contentToRead = this.content || '';
  this.readingTime = readingTime(contentToRead).text;
  
  // Auto-generate excerpt if not provided
  if (!this.excerpt && this.content) {
    // Strip markdown and get first 150 chars
    const plainText = this.content
      .replace(/[#*_`\[\]\(\)]/g, '')
      .replace(/\n/g, ' ')
      .trim();
    this.excerpt = plainText.substring(0, 150) + (plainText.length > 150 ? '...' : '');
  }
  
  // Set publishedAt when post is published
  if (this.published && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  // Auto-generate meta tags
  if (!this.metaTitle) {
    this.metaTitle = this.title.substring(0, 70);
  }
  if (!this.metaDescription) {
    this.metaDescription = this.excerpt?.substring(0, 160) || '';
  }
  
  next();
});

// Virtual for URL
postSchema.virtual('url').get(function() {
  return `/blog/${this.slug}`;
});

// Method to increment views
postSchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
};

// Static method for AI semantic search
postSchema.statics.semanticSearch = async function(query, limit = 10) {
  // First try text search
  const textResults = await this.find(
    { $text: { $search: query }, published: true },
    { score: { $meta: 'textScore' } }
  )
    .sort({ score: { $meta: 'textScore' } })
    .limit(limit)
    .lean();
  
  return textResults;
};

// Static method to get related posts
postSchema.statics.getRelated = async function(postId, limit = 4) {
  const post = await this.findById(postId);
  if (!post) return [];
  
  return this.find({
    _id: { $ne: postId },
    published: true,
    $or: [
      { tags: { $in: post.tags } },
      { category: post.category }
    ]
  })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .lean();
};

module.exports = mongoose.model('Post', postSchema);
