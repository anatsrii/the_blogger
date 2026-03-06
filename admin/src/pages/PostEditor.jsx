import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import MDEditor from '@uiw/react-md-editor'
import { usePostsStore } from '../store/postsStore'
import ImageUpload from '../components/ImageUpload'
import { 
  Save, 
  Eye, 
  ArrowLeft, 
  Tag, 
  Image,
  Globe,
  CheckCircle,
  AlertCircle,
  X,
  Loader2,
  Edit2
} from 'lucide-react'
import slugify from 'slugify'
import toast from 'react-hot-toast'

const initialPost = {
  title: '',
  titleEn: '',
  content: '',
  contentEn: '',
  excerpt: '',
  excerptEn: '',
  tags: [],
  category: 'general',
  coverImage: '',
  ogImage: '',
  published: false,
  featured: false,
  metaTitle: '',
  metaDescription: '',
  keywords: [],
  canonicalUrl: ''
}

export default function PostEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentPost, fetchPost, createPost, updatePost, clearCurrentPost } = usePostsStore()
  
  const [post, setPost] = useState(initialPost)
  const [tagInput, setTagInput] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('content') // 'content' | 'seo' | 'preview'
  const [isLoading, setIsLoading] = useState(!!id)

  const isEditing = !!id

  useEffect(() => {
    if (id) {
      setIsLoading(true)
      fetchPost(id).then((data) => {
        if (data) {
          setPost({ ...initialPost, ...data })
        }
        setIsLoading(false)
      }).catch(() => {
        setIsLoading(false)
        toast.error('Failed to load post')
        navigate('/posts')
      })
    }
    
    return () => {
      clearCurrentPost()
    }
  }, [id, fetchPost, navigate, clearCurrentPost])

  const handleChange = (field, value) => {
    setPost(prev => ({ ...prev, [field]: value }))
  }

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      const newTag = tagInput.trim().toLowerCase()
      if (!post.tags.includes(newTag)) {
        setPost(prev => ({ ...prev, tags: [...prev.tags, newTag] }))
      }
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    setPost(prev => ({ 
      ...prev, 
      tags: prev.tags.filter(tag => tag !== tagToRemove) 
    }))
  }

  const generateSlug = () => {
    if (post.title) {
      const newSlug = slugify(post.title, { lower: true, strict: true, locale: 'th' })
      handleChange('slug', newSlug)
      toast.success('Slug generated from title')
    }
  }

  const handleSave = async (publish = false) => {
    if (!post.title.trim()) {
      toast.error('Title is required')
      return
    }
    if (!post.content.trim()) {
      toast.error('Content is required')
      return
    }

    setIsSaving(true)
    try {
      const postData = {
        ...post,
        published: publish ? true : post.published
      }

      if (isEditing) {
        await updatePost(id, postData)
        toast.success(publish ? 'Post published!' : 'Post updated!')
      } else {
        const newPost = await createPost(postData)
        toast.success(publish ? 'Post published!' : 'Post created!')
        if (publish) {
          navigate(`/posts/edit/${newPost._id}`)
        } else {
          navigate('/posts')
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save post')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh'
      }}>
        <Loader2 size={32} style={{ 
          color: 'var(--color-primary)',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    )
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
        marginBottom: 'var(--space-lg)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <button
            onClick={() => navigate('/posts')}
            style={{
              padding: 'var(--space-sm)',
              backgroundColor: 'var(--color-surface)',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 600,
              color: 'var(--color-text-heading)',
              marginBottom: 'var(--space-xs)'
            }}>
              {isEditing ? 'Edit Post' : 'New Post'}
            </h1>
            <p style={{ 
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)'
            }}>
              {post.published ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)' }}>
                  <CheckCircle size={14} /> Published
                </span>
              ) : (
                'Draft'
              )}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button
            onClick={() => handleSave(false)}
            disabled={isSaving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md) var(--space-lg)',
              backgroundColor: 'var(--color-surface)',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              fontFamily: 'var(--font-ui)',
              fontWeight: 500,
              cursor: isSaving ? 'not-allowed' : 'pointer',
              opacity: isSaving ? 0.7 : 1
            }}
          >
            <Save size={18} />
            Save Draft
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={isSaving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md) var(--space-lg)',
              backgroundColor: 'var(--color-primary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: 'white',
              fontFamily: 'var(--font-ui)',
              fontWeight: 500,
              cursor: isSaving ? 'not-allowed' : 'pointer',
              opacity: isSaving ? 0.7 : 1
            }}
          >
            <Globe size={18} />
            {post.published ? 'Update' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 'var(--space-xs)',
        marginBottom: 'var(--space-lg)',
        borderBottom: '2px solid var(--color-border)'
      }}>
        {[
          { id: 'content', label: 'Content', icon: Edit2 },
          { id: 'seo', label: 'SEO', icon: Globe },
          { id: 'preview', label: 'Preview', icon: Eye }
        ].map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-xs)',
                padding: 'var(--space-sm) var(--space-md)',
                backgroundColor: 'transparent',
                border: 'none',
                borderBottom: `2px solid ${activeTab === tab.id ? 'var(--color-primary)' : 'transparent'}`,
                color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-muted)',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.9375rem',
                fontWeight: 500,
                cursor: 'pointer',
                marginBottom: '-2px'
              }}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div style={{ display: 'grid', gap: 'var(--space-xl)' }}>
        {activeTab === 'content' && (
          <>
            {/* Title */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Title (Thai) *
              </label>
              <input
                type="text"
                value={post.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Enter post title"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '1.125rem',
                  fontFamily: 'var(--font-serif)',
                  outline: 'none'
                }}
              />
            </div>

            {/* Title EN */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Title (English)
              </label>
              <input
                type="text"
                value={post.titleEn}
                onChange={(e) => handleChange('titleEn', e.target.value)}
                placeholder="Enter English title (optional)"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '1rem',
                  fontFamily: 'var(--font-serif)',
                  outline: 'none'
                }}
              />
            </div>

            {/* Slug */}
            <div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-sm)'
              }}>
                <label style={{
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: 'var(--color-text-heading)',
                  fontFamily: 'var(--font-ui)'
                }}>
                  Slug (URL)
                </label>
                <button
                  onClick={generateSlug}
                  style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-primary)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-ui)'
                  }}
                >
                  Generate from title
                </button>
              </div>
              <input
                type="text"
                value={post.slug || ''}
                onChange={(e) => handleChange('slug', e.target.value)}
                placeholder="url-friendly-name"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  fontFamily: 'var(--font-ui)',
                  outline: 'none'
                }}
              />
            </div>

            {/* Content */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Content (Thai) *
              </label>
              <div data-color-mode="dark">
                <MDEditor
                  value={post.content}
                  onChange={(value) => handleChange('content', value || '')}
                  height={400}
                  preview="edit"
                />
              </div>
            </div>

            {/* Content EN */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Content (English)
              </label>
              <div data-color-mode="dark">
                <MDEditor
                  value={post.contentEn}
                  onChange={(value) => handleChange('contentEn', value || '')}
                  height={300}
                  preview="edit"
                />
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Excerpt
              </label>
              <textarea
                value={post.excerpt}
                onChange={(e) => handleChange('excerpt', e.target.value)}
                placeholder="Brief description of the post (auto-generated if empty)"
                rows={3}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  fontFamily: 'var(--font-serif)',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Tags */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Tags
              </label>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-xs)',
                padding: 'var(--space-sm)',
                backgroundColor: 'var(--color-surface)',
                border: '2px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 'var(--space-sm)'
              }}>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: 'var(--space-xs) var(--space-sm)',
                      backgroundColor: 'var(--color-primary)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.8125rem',
                      fontFamily: 'var(--font-ui)',
                      color: 'white'
                    }}
                  >
                    {tag}
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'white',
                        cursor: 'pointer',
                        padding: 0,
                        display: 'flex'
                      }}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder={post.tags.length === 0 ? "Add tags (press Enter)" : ""}
                  style={{
                    flex: 1,
                    minWidth: '120px',
                    padding: 'var(--space-xs)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--color-text)',
                    fontSize: '0.875rem',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Category
              </label>
              <select
                value={post.category}
                onChange={(e) => handleChange('category', e.target.value)}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  fontFamily: 'var(--font-ui)',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="general">General</option>
                <option value="technology">Technology</option>
                <option value="programming">Programming</option>
                <option value="tutorial">Tutorial</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="review">Review</option>
              </select>
            </div>

            {/* Image Upload */}
            <ImageUpload 
              onImageSelect={(url) => {
                // Insert image markdown at cursor position or append to content
                const imageMarkdown = `\n![Image](${url})\n`
                handleChange('content', post.content + imageMarkdown)
                toast.success('Image added to content!')
              }}
            />

            {/* Cover Image */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Cover Image URL
              </label>
              <div style={{ position: 'relative' }}>
                <Image size={18} style={{
                  position: 'absolute',
                  left: 'var(--space-md)',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--color-text-muted)'
                }} />
                <input
                  type="text"
                  value={post.coverImage}
                  onChange={(e) => handleChange('coverImage', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  style={{
                    width: '100%',
                    padding: 'var(--space-md) var(--space-md) var(--space-md) 2.75rem',
                    backgroundColor: 'var(--color-surface)',
                    border: '2px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-text)',
                    fontSize: '0.9375rem',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Featured */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md)',
              backgroundColor: 'var(--color-surface)',
              borderRadius: 'var(--radius-md)',
              border: '2px solid var(--color-border)'
            }}>
              <input
                type="checkbox"
                id="featured"
                checked={post.featured}
                onChange={(e) => handleChange('featured', e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              <label 
                htmlFor="featured"
                style={{
                  cursor: 'pointer',
                  fontSize: '0.9375rem',
                  color: 'var(--color-text)',
                  fontFamily: 'var(--font-ui)'
                }}
              >
                Feature this post on homepage
              </label>
            </div>
          </>
        )}

        {activeTab === 'seo' && (
          <>
            <div style={{
              padding: 'var(--space-md)',
              backgroundColor: 'rgba(74, 158, 255, 0.1)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-lg)'
            }}>
              <p style={{
                fontSize: '0.875rem',
                color: 'var(--color-text)',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)'
              }}>
                <Globe size={16} style={{ color: 'var(--color-primary)' }} />
                Optimize your post for search engines and social sharing
              </p>
            </div>

            {/* Meta Title */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Meta Title
              </label>
              <input
                type="text"
                value={post.metaTitle}
                onChange={(e) => handleChange('metaTitle', e.target.value)}
                placeholder="SEO title (max 70 chars)"
                maxLength={70}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
              <p style={{
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)',
                marginTop: 'var(--space-xs)',
                fontFamily: 'var(--font-ui)'
              }}>
                {post.metaTitle?.length || 0}/70 characters
              </p>
            </div>

            {/* Meta Description */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Meta Description
              </label>
              <textarea
                value={post.metaDescription}
                onChange={(e) => handleChange('metaDescription', e.target.value)}
                placeholder="SEO description (max 160 chars)"
                maxLength={160}
                rows={3}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
              <p style={{
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)',
                marginTop: 'var(--space-xs)',
                fontFamily: 'var(--font-ui)'
              }}>
                {post.metaDescription?.length || 0}/160 characters
              </p>
            </div>

            {/* Keywords */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Keywords
              </label>
              <input
                type="text"
                value={post.keywords?.join(', ') || ''}
                onChange={(e) => handleChange('keywords', e.target.value.split(',').map(k => k.trim()).filter(Boolean))}
                placeholder="keyword1, keyword2, keyword3"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* OG Image */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Social Image URL
              </label>
              <input
                type="text"
                value={post.ogImage}
                onChange={(e) => handleChange('ogImage', e.target.value)}
                placeholder="Image for social sharing (1200x630 recommended)"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Canonical URL */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Canonical URL
              </label>
              <input
                type="text"
                value={post.canonicalUrl}
                onChange={(e) => handleChange('canonicalUrl', e.target.value)}
                placeholder="https://example.com/original-post-url"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>
          </>
        )}

        {activeTab === 'preview' && (
          <div style={{
            backgroundColor: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--color-border)',
            overflow: 'hidden'
          }}>
            {/* Preview Header */}
            <div style={{
              padding: 'var(--space-lg)',
              borderBottom: '1px solid var(--color-border)'
            }}>
              {post.coverImage && (
                <img
                  src={post.coverImage}
                  alt={post.title}
                  style={{
                    width: '100%',
                    height: '300px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 'var(--space-lg)'
                  }}
                />
              )}
              <h1 style={{
                fontSize: '2rem',
                fontWeight: 700,
                color: 'var(--color-text-heading)',
                marginBottom: 'var(--space-md)',
                lineHeight: 1.3
              }}>
                {post.title || 'Untitled Post'}
              </h1>
              {post.excerpt && (
                <p style={{
                  fontSize: '1.125rem',
                  color: 'var(--color-text-muted)',
                  fontStyle: 'italic',
                  marginBottom: 'var(--space-md)'
                }}>
                  {post.excerpt}
                </p>
              )}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-md)',
                flexWrap: 'wrap'
              }}>
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      backgroundColor: 'var(--color-bg)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.8125rem',
                      color: 'var(--color-text-muted)',
                      fontFamily: 'var(--font-ui)'
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Preview Content */}
            <div style={{ padding: 'var(--space-lg)' }}>
              <div className="markdown-preview">
                <MDEditor.Markdown 
                  source={post.content || '*No content yet*'} 
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


