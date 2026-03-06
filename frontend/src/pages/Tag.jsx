import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Calendar, Clock, Hash } from 'lucide-react'
import { format } from 'date-fns'
import api from '../api'

export default function Tag() {
  const { tag } = useParams()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
  }, [tag])

  const fetchPosts = async () => {
    try {
      const response = await api.get(`/blogs?tag=${tag}`)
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

  return (
    <div>
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '0.5rem',
          color: 'var(--color-primary)',
          fontSize: '1.25rem',
          marginBottom: '0.5rem'
        }}>
          <Hash size={24} />
          {tag}
        </div>
        <h1 style={{ fontSize: '2rem' }}>Posts tagged with "{tag}"</h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          {posts.length} post{posts.length !== 1 ? 's' : ''}
        </p>
      </div>

      {posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          No posts found with this tag
        </div>
      ) : (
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
              </div>
              <h2 style={{ fontSize: '1.5rem', margin: '0 0 0.5rem' }}>
                <Link to={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="post-excerpt">{post.excerpt}</p>
            </article>
          ))}
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <Link to="/" style={{ color: 'var(--color-primary)' }}>
          ← Back to all posts
        </Link>
      </div>
    </div>
  )
}
