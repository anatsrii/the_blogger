// SEO Middleware - Adds SEO headers and generates sitemap data

const generateSEOMeta = (post) => {
  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    keywords: post.keywords?.join(', ') || post.tags?.join(', '),
    author: post.author,
    ogTitle: post.metaTitle || post.title,
    ogDescription: post.metaDescription || post.excerpt,
    ogImage: post.ogImage || post.coverImage,
    ogType: 'article',
    ogUrl: post.canonicalUrl,
    twitterCard: 'summary_large_image',
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
    readingTime: post.readingTime
  };
};

// Middleware to add SEO headers
const seoHeaders = (req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
};

// Generate structured data for posts (JSON-LD)
const generateStructuredData = (post, baseUrl) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage || post.ogImage,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Person',
      name: post.author
    },
    publisher: {
      '@type': 'Organization',
      name: 'Your Blog Name',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo.png`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/blog/${post.slug}`
    },
    keywords: post.tags?.join(', '),
    articleSection: post.category,
    wordCount: post.content?.split(/\s+/).length
  };
};

module.exports = {
  generateSEOMeta,
  seoHeaders,
  generateStructuredData
};
