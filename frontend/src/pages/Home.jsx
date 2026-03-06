import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Clock, Eye } from 'lucide-react'
import { format } from 'date-fns'
import api from '../api'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await api.get('/blogs')
      setPosts(response.data.posts)
    } catch (error) {
      console.error('Failed to fetch posts:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>
  }

  if (posts.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h1>Welcome to My Blog</h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          No posts yet. Create your first post in the admin panel!
        </p>
        <a 
          href="/admin" 
          target="_blank"
          style={{
            display: 'inline-block',
            marginTop: '1rem',
            padding: '0.75rem 1.5rem',
            backgroundColor: 'var(--color-primary)',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontFamily: 'var(--font-ui)',
            fontWeight: 500
          }}
        >
          Go to Admin
        </a>
      </div>
    )
  }

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Latest Posts</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.125rem' }}>
          Thoughts, stories, and ideas
        </p>
      </div>

      <div>
        {posts.map((post) => (
          <article key={post._id} className="post-card">
            <div className="post-meta">
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} />
                {format(new Date(post.publishedAt || post.createdAt), 'MMM d, yyyy')}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} />
                {post.readingTime}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Eye size={14} />
                {post.views?.toLocaleString() || 0} views
              </span>
            </div>

            <h2>
              <Link to={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>

            <p className="post-excerpt">{post.excerpt}</p>

            <div className="post-tags">
              {post.tags?.map((tag) => (
                <Link key={tag} to={`/tag/${tag}`} className="tag">
                  #{tag}
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
