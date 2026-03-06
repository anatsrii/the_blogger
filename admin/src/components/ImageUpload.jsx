import { useState, useRef } from 'react'
import { Upload, X, Image as ImageIcon, Loader2, Copy, Check } from 'lucide-react'
import api from '../api'
import toast from 'react-hot-toast'

export default function ImageUpload({ onImageSelect }) {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedImages, setUploadedImages] = useState([])
  const [copiedId, setCopiedId] = useState(null)
  const fileInputRef = useRef(null)

  const handleFileSelect = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select an image file (JPG, PNG, GIF, WebP, SVG)')
      return
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB')
      return
    }

    await uploadImage(file)
  }

  const uploadImage = async (file) => {
    setIsUploading(true)
    
    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await api.post('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      const newImage = {
        url: response.data.url,
        public_id: response.data.public_id,
        name: file.name
      }

      setUploadedImages(prev => [newImage, ...prev])
      toast.success('Image uploaded successfully!')
      
      // Auto copy to clipboard
      await copyToClipboard(newImage.url, newImage.public_id)
      
      // Notify parent
      if (onImageSelect) {
        onImageSelect(newImage.url)
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const copyToClipboard = async (url, id) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopiedId(id)
      toast.success('URL copied to clipboard!')
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      toast.error('Failed to copy')
    }
  }

  const removeImage = async (public_id) => {
    try {
      await api.delete(`/upload/image/${public_id}`)
      setUploadedImages(prev => prev.filter(img => img.public_id !== public_id))
      toast.success('Image removed')
    } catch (error) {
      toast.error('Failed to remove image')
    }
  }

  return (
    <div style={{
      padding: 'var(--space-lg)',
      backgroundColor: 'var(--color-surface)',
      borderRadius: 'var(--radius-lg)',
      border: '2px solid var(--color-border)'
    }}>
      <h3 style={{
        fontSize: '1rem',
        fontWeight: 600,
        marginBottom: 'var(--space-md)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-sm)'
      }}>
        <ImageIcon size={18} />
        Image Upload
      </h3>

      {/* Upload Area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        style={{
          padding: 'var(--space-xl)',
          border: '2px dashed var(--color-border)',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          cursor: isUploading ? 'not-allowed' : 'pointer',
          backgroundColor: isUploading ? 'var(--color-bg)' : 'transparent',
          transition: 'all 0.2s',
          opacity: isUploading ? 0.6 : 1
        }}
        onDragOver={(e) => {
          e.preventDefault()
          e.currentTarget.style.borderColor = 'var(--color-primary)'
          e.currentTarget.style.backgroundColor = 'rgba(74, 158, 255, 0.05)'
        }}
        onDragLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border)'
          e.currentTarget.style.backgroundColor = 'transparent'
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.currentTarget.style.borderColor = 'var(--color-border)'
          e.currentTarget.style.backgroundColor = 'transparent'
          
          const file = e.dataTransfer.files[0]
          if (file && file.type.startsWith('image/')) {
            uploadImage(file)
          }
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        
        {isUploading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-sm)' }}>
            <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} />
            <span>Uploading...</span>
          </div>
        ) : (
          <>
            <Upload size={32} style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-sm)' }} />
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-xs)' }}>
              Click to upload or drag and drop
            </p>
            <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
              JPG, PNG, GIF, WebP, SVG up to 5MB
            </p>
          </>
        )}
      </div>

      {/* Uploaded Images */}
      {uploadedImages.length > 0 && (
        <div style={{ marginTop: 'var(--space-lg)' }}>
          <h4 style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            marginBottom: 'var(--space-sm)',
            color: 'var(--color-text-muted)'
          }}>
            Uploaded Images ({uploadedImages.length})
          </h4>
          
          <div style={{ display: 'grid', gap: 'var(--space-sm)' }}>
            {uploadedImages.map((image) => (
              <div
                key={image.public_id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  backgroundColor: 'var(--color-bg)',
                  borderRadius: 'var(--radius-md)'
                }}
              >
                <img
                  src={image.url}
                  alt={image.name}
                  style={{
                    width: '60px',
                    height: '60px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-sm)'
                  }}
                />
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: '0.8125rem',
                    color: 'var(--color-text)',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {image.name}
                  </p>
                  <p style={{
                    fontSize: '0.75rem',
                    color: 'var(--color-text-muted)',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {image.url}
                  </p>
                </div>

                <button
                  onClick={() => copyToClipboard(image.url, image.public_id)}
                  style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: copiedId === image.public_id ? 'var(--color-success)' : 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                    color: copiedId === image.public_id ? 'white' : 'var(--color-text)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.75rem'
                  }}
                >
                  {copiedId === image.public_id ? <Check size={14} /> : <Copy size={14} />}
                  {copiedId === image.public_id ? 'Copied!' : 'Copy'}
                </button>

                <button
                  onClick={() => removeImage(image.public_id)}
                  style={{
                    padding: 'var(--space-sm)',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--color-error)',
                    cursor: 'pointer'
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Usage Tip */}
      <div style={{
        marginTop: 'var(--space-lg)',
        padding: 'var(--space-md)',
        backgroundColor: 'rgba(74, 158, 255, 0.1)',
        borderRadius: 'var(--radius-md)',
        fontSize: '0.8125rem',
        color: 'var(--color-text)'
      }}>
        <strong>Tip:</strong> Copy the URL and paste in your markdown like this:
        <code style={{ display: 'block', marginTop: 'var(--space-xs)', fontFamily: 'var(--font-mono)' }}>
          ![description](image-url)
        </code>
      </div>
    </div>
  )
}
