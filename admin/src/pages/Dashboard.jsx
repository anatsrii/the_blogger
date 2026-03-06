import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePostsStore } from '../store/postsStore'
import { 
  FileText, 
  Eye, 
  TrendingUp, 
  PlusCircle,
  ArrowRight,
  Calendar,
  CheckCircle,
  Clock
} from 'lucide-react'
import { format } from 'date-fns'

export default function Dashboard() {
  const { posts, fetchPosts, isLoading } = usePostsStore()
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    totalViews: 0
  })

  useEffect(() => {
    fetchPosts({ limit: 5 })
  }, [fetchPosts])

  useEffect(() => {
    const total = posts.length
    const published = posts.filter(p => p.published).length
    const draft = total - published
    const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0)
    
    setStats({ total, published, draft, totalViews })
  }, [posts])

  const recentPosts = posts.slice(0, 5)

  const statCards = [
    { 
      label: 'Total Posts', 
      value: stats.total, 
      icon: FileText, 
      color: 'var(--color-primary)' 
    },
    { 
      label: 'Published', 
      value: stats.published, 
      icon: CheckCircle, 
      color: 'var(--color-success)' 
    },
    { 
      label: 'Drafts', 
      value: stats.draft, 
      icon: Clock, 
      color: 'var(--color-warning)' 
    },
    { 
      label: 'Total Views', 
      value: stats.totalViews.toLocaleString(), 
      icon: Eye, 
      color: 'var(--color-text-muted)' 
    },
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <h1 style={{ 
          fontSize: '1.875rem', 
          fontWeight: 600,
          color: 'var(--color-text-heading)',
          marginBottom: 'var(--space-xs)'
        }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          Overview of your blog performance
        </p>
      </div>

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 'var(--space-md)',
        marginBottom: 'var(--space-xl)'
      }}>
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              style={{
                padding: 'var(--space-lg)',
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                border: '2px solid var(--color-border)'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-sm)'
              }}>
                <span style={{
                  fontSize: '0.875rem',
                  color: 'var(--color-text-muted)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  {stat.label}
                </span>
                <Icon size={20} style={{ color: stat.color }} />
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: 700,
                color: 'var(--color-text-heading)'
              }}>
                {stat.value}
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{
          fontSize: '1.25rem',
          fontWeight: 600,
          color: 'var(--color-text-heading)',
          marginBottom: 'var(--space-md)'
        }}>
          Quick Actions
        </h2>
        <div style={{
          display: 'flex',
          gap: 'var(--space-md)',
          flexWrap: 'wrap'
        }}>
          <Link
            to="/posts/new"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md) var(--space-lg)',
              backgroundColor: 'var(--color-primary)',
              borderRadius: 'var(--radius-md)',
              color: 'white',
              textDecoration: 'none',
              fontFamily: 'var(--font-ui)',
              fontWeight: 500,
              transition: 'background-color 0.2s'
            }}
          >
            <PlusCircle size={18} />
            Create New Post
          </Link>
          <Link
            to="/posts"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md) var(--space-lg)',
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              textDecoration: 'none',
              fontFamily: 'var(--font-ui)',
              fontWeight: 500,
              border: '2px solid var(--color-border)',
              transition: 'all 0.2s'
            }}
          >
            <FileText size={18} />
            View All Posts
          </Link>
        </div>
      </div>

      {/* Recent Posts */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-md)'
        }}>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--color-text-heading)'
          }}>
            Recent Posts
          </h2>
          <Link
            to="/posts"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)',
              color: 'var(--color-primary)',
              fontSize: '0.875rem',
              fontFamily: 'var(--font-ui)',
              textDecoration: 'none'
            }}
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {isLoading ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
            Loading...
          </div>
        ) : recentPosts.length === 0 ? (
          <div style={{
            padding: 'var(--space-2xl)',
            textAlign: 'center',
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--color-border)'
          }}>
            <FileText size={48} style={{
              color: 'var(--color-border)',
              marginBottom: 'var(--space-md)'
            }} />
            <h3 style={{
              fontSize: '1.125rem',
              color: 'var(--color-text-heading)',
              marginBottom: 'var(--space-sm)'
            }}>
              No posts yet
            </h3>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-lg)' }}>
              Create your first blog post to get started
            </p>
            <Link
              to="/posts/new"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
                padding: 'var(--space-sm) var(--space-md)',
                backgroundColor: 'var(--color-primary)',
                borderRadius: 'var(--radius-md)',
                color: 'white',
                textDecoration: 'none',
                fontFamily: 'var(--font-ui)',
                fontWeight: 500
              }}
            >
              <PlusCircle size={16} />
              Create Post
            </Link>
          </div>
        ) : (
          <div style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--color-border)',
            overflow: 'hidden'
          }}>
            {recentPosts.map((post, index) => (
              <div
                key={post._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-md)',
                  padding: 'var(--space-md) var(--space-lg)',
                  borderBottom: index < recentPosts.length - 1 
                    ? '1px solid var(--color-border)' 
                    : 'none'
                }}
              >
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: post.published 
                    ? 'var(--color-success)' 
                    : 'var(--color-warning)',
                  flexShrink: 0
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/posts/edit/${post._id}`}
                    style={{
                      display: 'block',
                      fontWeight: 500,
                      color: 'var(--color-text-heading)',
                      textDecoration: 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      marginBottom: 'var(--space-xs)'
                    }}
                  >
                    {post.title}
                  </Link>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-md)',
                    fontSize: '0.8125rem',
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-ui)'
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={12} />
                      {post.publishedAt 
                        ? format(new Date(post.publishedAt), 'MMM d, yyyy')
                        : format(new Date(post.createdAt), 'MMM d, yyyy')
                      }
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Eye size={12} />
                      {post.views?.toLocaleString() || 0}
                    </span>
                  </div>
                </div>
                <span style={{
                  padding: 'var(--space-xs) var(--space-sm)',
                  backgroundColor: post.published 
                    ? 'rgba(74, 222, 128, 0.1)' 
                    : 'rgba(251, 191, 36, 0.1)',
                  color: post.published ? 'var(--color-success)' : 'var(--color-warning)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  fontFamily: 'var(--font-ui)',
                  textTransform: 'uppercase'
                }}>
                  {post.published ? 'Published' : 'Draft'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
