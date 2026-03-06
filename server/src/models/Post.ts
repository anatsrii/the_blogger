import mongoose, { Schema, Document } from 'mongoose';
import slugify from 'slugify';
import readingTime from 'reading-time';

export interface IPost extends Document {
  title: string;
  titleEn?: string;
  slug: string;
  content: string;
  contentEn?: string;
  excerpt?: string;
  excerptEn?: string;
  readingTime: string;
  tags: string[];
  category: string;
  coverImage?: string;
  ogImage?: string;
  published: boolean;
  publishedAt?: Date;
  featured: boolean;
  views: number;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  canonicalUrl?: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}

const postSchema = new Schema<IPost>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    titleEn: {
      type: String,
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    contentEn: {
      type: String,
      default: '',
    },
    excerpt: {
      type: String,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    excerptEn: {
      type: String,
      maxlength: [500, 'Excerpt cannot exceed 500 characters'],
    },
    readingTime: {
      type: String,
      default: '0 min read',
    },
    tags: [{
      type: String,
      trim: true,
      lowercase: true,
    }],
    category: {
      type: String,
      trim: true,
      lowercase: true,
      default: 'general',
    },
    coverImage: {
      type: String,
      default: '',
    },
    ogImage: {
      type: String,
      default: '',
    },
    published: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
    metaTitle: {
      type: String,
      maxlength: [70, 'Meta title should be under 70 characters'],
    },
    metaDescription: {
      type: String,
      maxlength: [160, 'Meta description should be under 160 characters'],
    },
    keywords: [{
      type: String,
      trim: true,
      lowercase: true,
    }],
    canonicalUrl: {
      type: String,
      default: '',
    },
    author: {
      type: String,
      default: 'Admin',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for SEO and search
postSchema.index({ title: 'text', content: 'text', tags: 'text', keywords: 'text' });
postSchema.index({ tags: 1 });
postSchema.index({ category: 1 });
postSchema.index({ published: 1, publishedAt: -1 });
postSchema.index({ featured: 1 });

// Pre-save middleware
postSchema.pre('save', function (next) {
  // Generate slug
  if (!this.slug || this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true, locale: 'th' });
  }

  // Calculate reading time
  const contentToRead = this.content || '';
  this.readingTime = readingTime(contentToRead).text;

  // Auto-generate excerpt if not provided
  if (!this.excerpt && this.content) {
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

// Static methods
postSchema.statics.findPublished = function () {
  return this.find({ published: true }).sort({ publishedAt: -1 });
};

postSchema.statics.findBySlug = function (slug: string) {
  return this.findOne({ slug, published: true });
};

postSchema.statics.search = function (query: string) {
  return this.find(
    { $text: { $search: query }, published: true },
    { score: { $meta: 'textScore' } }
  ).sort({ score: { $meta: 'textScore' } });
};

export default mongoose.model<IPost>('Post', postSchema);
