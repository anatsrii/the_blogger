import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { usePostsStore } from '../store/postsStore'
import { 
  Search, 
  PlusCircle, 
  Edit2, 
  Trash2, 
  Eye, 
  EyeOff,
  Calendar,
  Tag,
  AlertCircle,
  X
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function Posts() {
  const { 
    posts, 
    pagination, 
    fetchPosts, 
    deletePost, 
    togglePublish,
    isLoading 
  } = usePostsStore()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchPosts({ search: searchQuery, page: 1 })
  }

  const handleDelete = async (id) => {
    try {
      await deletePost(id)
      setDeleteConfirm(null)
      toast.success('Post deleted successfully')
    } catch (error) {
      toast.error('Failed to delete post')
    }
  }

  const handleTogglePublish = async (id) => {
    try {
      await togglePublish(id)
      toast.success('Post status updated')
    } catch (error) {
      toast.error('Failed to update post')
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 'var(--space-md)',
        marginBottom: 'var(--space-xl)'
      }}>
        <div>
          <h1 style={{ 
            fontSize: '1.875rem', 
            fontWeight: 600,
            color: 'var(--color-text-heading)',
            marginBottom: 'var(--space-xs)'
          }}>
            All Posts
          </h1>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Manage your blog posts
          </p>
        </div>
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
          New Post
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={18} style={{
            position: 'absolute',
            left: 'var(--space-md)',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-text-muted)'
          }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search posts..."
            style={{
              width: '100%',
              padding: 'var(--space-md) var(--space-md) var(--space-md) 2.75rem',
              backgroundColor: 'var(--color-surface)',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              fontSize: '0.9375rem',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
          />
        </div>
      </form>

      {/* Posts Table */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
          Loading posts...
        </div>
      ) : posts.length === 0 ? (
        <div style={{
          padding: 'var(--space-2xl)',
          textAlign: 'center',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '2px solid var(--color-border)'
        }}>
          <p style={{ color: 'var(--color-text-muted)' }}>
            {searchQuery ? 'No posts found matching your search' : 'No posts yet'}
          </p>
        </div>
      ) : (
        <div style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '2px solid var(--color-border)',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse'
            }}>
              <thead>
                <tr style={{
                  backgroundColor: 'var(--color-bg)',
                  borderBottom: '2px solid var(--color-border)'
                }}>
                  <th style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    textAlign: 'left',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-ui)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Post
                  </th>
                  <th style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    textAlign: 'left',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-ui)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Status
                  </th>
                  <th style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    textAlign: 'left',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-ui)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Date
                  </th>
                  <th style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    textAlign: 'center',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-ui)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Views
                  </th>
                  <th style={{
                    padding: 'var(--space-md) var(--space-lg)',
                    textAlign: 'right',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    fontFamily: 'var(--font-ui)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr 
                    key={post._id}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      transition: 'background-color 0.2s'
                    }}
                  >
                    <td style={{ padding: 'var(--space-md) var(--space-lg)' }}>
                      <div>
                        <Link
                          to={`/posts/edit/${post._id}`}
                          style={{
                            display: 'block',
                            fontWeight: 500,
                            color: 'var(--color-text-heading)',
                            textDecoration: 'none',
                            marginBottom: 'var(--space-xs)'
                          }}
                        >
                          {post.title}
                        </Link>
                        {post.tags?.length > 0 && (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-xs)',
                            flexWrap: 'wrap'
                          }}>
                            <Tag size={12} style={{ color: 'var(--color-text-muted)' }} />
                            {post.tags.slice(0, 3).map((tag, i) => (
                              <span
                                key={tag}
                                style={{
                                  fontSize: '0.75rem',
                                  color: 'var(--color-text-muted)',
                                  fontFamily: 'var(--font-ui)'
                                }}
                              >
                                {tag}{i < Math.min(post.tags.length, 3) - 1 ? ', ' : ''}
                              </span>
                            ))}
                            {post.tags.length > 3 && (
                              <span style={{
                                fontSize: '0.75rem',
                                color: 'var(--color-text-muted)'
                              }}>
                                +{post.tags.length - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)' }}>
                      <button
                        onClick={() => handleTogglePublish(post._id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-xs)',
                          padding: 'var(--space-xs) var(--space-sm)',
                          backgroundColor: post.published 
                            ? 'rgba(74, 222, 128, 0.1)' 
                            : 'rgba(251, 191, 36, 0.1)',
                          border: 'none',
                          borderRadius: 'var(--radius-sm)',
                          color: post.published ? 'var(--color-success)' : 'var(--color-warning)',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          fontFamily: 'var(--font-ui)',
                          cursor: 'pointer',
                          textTransform: 'uppercase'
                        }}
                      >
                        {post.published ? (
                          <><Eye size={12} /> Published</>
                        ) : (
                          <><EyeOff size={12} /> Draft</>
                        )}
                      </button>
                    </td>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)',
                        fontSize: '0.875rem',
                        color: 'var(--color-text-muted)',
                        fontFamily: 'var(--font-ui)'
                      }}>
                        <Calendar size={14} />
                        {post.publishedAt 
                          ? format(new Date(post.publishedAt), 'MMM d, yyyy')
                          : format(new Date(post.createdAt), 'MMM d, yyyy')
                        }
                      </div>
                    </td>
                    <td style={{ 
                      padding: 'var(--space-md) var(--space-lg)',
                      textAlign: 'center',
                      fontSize: '0.875rem',
                      color: 'var(--color-text-muted)',
                      fontFamily: 'var(--font-ui)'
                    }}>
                      {post.views?.toLocaleString() || 0}
                    </td>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: 'var(--space-sm)'
                      }}>
                        <Link
                          to={`/posts/edit/${post._id}`}
                          style={{
                            padding: 'var(--space-sm)',
                            backgroundColor: 'var(--color-bg)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--color-text)',
                            transition: 'all 0.2s'
                          }}
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </Link>
                        <button
                          onClick={() => setDeleteConfirm(post)}
                          style={{
                            padding: 'var(--space-sm)',
                            backgroundColor: 'var(--color-bg)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--color-error)',
                            border: 'none',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md)',
              borderTop: '1px solid var(--color-border)'
            }}>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => fetchPosts({ page, search: searchQuery })}
                  style={{
                    padding: 'var(--space-sm) var(--space-md)',
                    backgroundColor: page === pagination.page 
                      ? 'var(--color-primary)' 
                      : 'var(--color-bg)',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    color: page === pagination.page ? 'white' : 'var(--color-text)',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '0.875rem',
                    cursor: 'pointer'
                  }}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: 'var(--space-md)'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '420px',
            padding: 'var(--space-xl)',
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--color-border)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              marginBottom: 'var(--space-md)',
              color: 'var(--color-error)'
            }}>
              <AlertCircle size={24} />
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--color-text-heading)',
                margin: 0
              }}>
                Delete Post?
              </h3>
            </div>
            <p style={{
              color: 'var(--color-text)',
              marginBottom: 'var(--space-lg)'
            }}>
              Are you sure you want to delete "<strong>{deleteConfirm.title}</strong>"? 
              This action cannot be undone.
            </p>
            <div style={{
              display: 'flex',
              gap: 'var(--space-md)'
            }}>
              <button
                onClick={() => setDeleteConfirm(null)}
                style={{
                  flex: 1,
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.9375rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm._id)}
                style={{
                  flex: 1,
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-error)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  color: 'white',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.9375rem',
                  cursor: 'pointer'
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
