import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import { Calendar, Clock, Eye, ArrowLeft, Share2 } from 'lucide-react'
import { format } from 'date-fns'
import api from '../api'

export default function Post() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPost()
  }, [slug])

  const fetchPost = async () => {
    try {
      const response = await api.get(`/blogs/${slug}`)
      setPost(response.data.post)
      setRelated(response.data.related || [])
      
      // Update document title
      document.title = response.data.post.title
    } catch (error) {
      console.error('Failed to fetch post:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: post.title,
        text: post.excerpt,
        url: window.location.href
      })
    } else {
      await navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>
  }

  if (!post) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1>Post not found</h1>
        <Link to="/" style={{ color: 'var(--color-primary)' }}>
          ← Back to home
        </Link>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>{post.metaTitle || post.title}</title>
        <meta name="description" content={post.metaDescription || post.excerpt} />
        <meta name="keywords" content={post.keywords?.join(', ') || post.tags?.join(', ')} />
        
        {/* Open Graph */}
        <meta property="og:title" content={post.metaTitle || post.title} />
        <meta property="og:description" content={post.metaDescription || post.excerpt} />
        <meta property="og:image" content={post.ogImage || post.coverImage} />
        <meta property="og:type" content="article" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.metaTitle || post.title} />
        <meta name="twitter:description" content={post.metaDescription || post.excerpt} />
        <meta name="twitter:image" content={post.ogImage || post.coverImage} />
      </Helmet>

      <article>
        {/* Back Button */}
        <Link 
          to="/" 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: 'var(--color-text-muted)',
            marginBottom: '2rem',
            fontFamily: 'var(--font-ui)',
            fontSize: '0.9375rem'
          }}
        >
          <ArrowLeft size={16} />
          Back to posts
        </Link>

        {/* Post Header */}
        <header className="post-header">
          <div className="post-meta" style={{ justifyContent: 'center', marginBottom: '1rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Calendar size={14} />
              {format(new Date(post.publishedAt), 'MMMM d, yyyy')}
            </span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={14} />
              {post.readingTime}
            </span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Eye size={14} />
              {post.views?.toLocaleString()} views
            </span>
          </div>

          <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>{post.title}</h1>

          {post.excerpt && (
            <p style={{ 
              fontSize: '1.25rem', 
              color: 'var(--color-text-muted)',
              maxWidth: '600px',
              margin: '0 auto'
            }}>
              {post.excerpt}
            </p>
          )}

          <div className="post-tags" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
            {post.tags?.map((tag) => (
              <Link key={tag} to={`/tag/${tag}`} className="tag">
                #{tag}
              </Link>
            ))}
          </div>
        </header>

        {/* Cover Image */}
        {post.coverImage && (
          <img 
            src={post.coverImage} 
            alt={post.title}
            className="post-cover"
          />
        )}

        {/* Post Content */}
        <div className="post-content">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        {/* Share Button */}
        <div style={{ 
          borderTop: '1px solid var(--color-border)',
          paddingTop: '2rem',
          marginTop: '3rem',
          textAlign: 'center'
        }}>
          <button
            onClick={handleShare}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '8px',
              color: 'var(--color-text)',
              fontFamily: 'var(--font-ui)',
              fontSize: '0.9375rem',
              cursor: 'pointer'
            }}
          >
            <Share2 size={16} />
            Share this post
          </button>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Related Posts</h2>
            <div>
              {related.map((relPost) => (
                <article key={relPost._id} className="post-card" style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', margin: '0 0 0.5rem' }}>
                    <Link to={`/blog/${relPost.slug}`}>{relPost.title}</Link>
                  </h3>
                  <p style={{ color: 'var(--color-text-muted)', margin: 0, fontSize: '0.9375rem' }}>
                    {relPost.excerpt?.substring(0, 100)}...
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </article>
    </>
  )
}
