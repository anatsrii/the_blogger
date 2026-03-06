import { useState } from 'react'
import { 
  Save, 
  Globe, 
  Key, 
  Database,
  CheckCircle,
  AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function Settings() {
  const [settings, setSettings] = useState({
    blogName: 'My Blog',
    blogDescription: 'A personal blog about technology and life',
    baseUrl: '',
    postsPerPage: 10,
    defaultAuthor: 'Admin',
    enableComments: false,
    enableNewsletter: false,
    googleAnalyticsId: '',
    openaiApiKey: ''
  })

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    // In a real app, save to backend
    toast.success('Settings saved successfully!')
  }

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
          Settings
        </h1>
        <p style={{ color: 'var(--color-text-muted)' }}>
          Configure your blog settings
        </p>
      </div>

      <div style={{ display: 'grid', gap: 'var(--space-xl)' }}>
        {/* General Settings */}
        <section style={{
          padding: 'var(--space-xl)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '2px solid var(--color-border)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            marginBottom: 'var(--space-lg)'
          }}>
            <Globe size={24} style={{ color: 'var(--color-primary)' }} />
            <h2 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--color-text-heading)',
              margin: 0
            }}>
              General
            </h2>
          </div>

          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Blog Name
              </label>
              <input
                type="text"
                value={settings.blogName}
                onChange={(e) => handleChange('blogName', e.target.value)}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Blog Description
              </label>
              <textarea
                value={settings.blogDescription}
                onChange={(e) => handleChange('blogDescription', e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Base URL
              </label>
              <input
                type="text"
                value={settings.baseUrl}
                onChange={(e) => handleChange('baseUrl', e.target.value)}
                placeholder="https://yourblog.com"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Posts Per Page
              </label>
              <input
                type="number"
                value={settings.postsPerPage}
                onChange={(e) => handleChange('postsPerPage', parseInt(e.target.value) || 10)}
                min={1}
                max={50}
                style={{
                  width: '100px',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </section>

        {/* API Settings */}
        <section style={{
          padding: 'var(--space-xl)',
          backgroundColor: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          border: '2px solid var(--color-border)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            marginBottom: 'var(--space-lg)'
          }}>
            <Key size={24} style={{ color: 'var(--color-primary)' }} />
            <h2 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--color-text-heading)',
              margin: 0
            }}>
              API & Integrations
            </h2>
          </div>

          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                OpenAI API Key (for AI Search)
              </label>
              <input
                type="password"
                value={settings.openaiApiKey}
                onChange={(e) => handleChange('openaiApiKey', e.target.value)}
                placeholder="sk-..."
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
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
                Required for AI-powered semantic search
              </p>
            </div>

            <div>
              <label style={{
                display: 'block',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                fontFamily: 'var(--font-ui)'
              }}>
                Google Analytics ID
              </label>
              <input
                type="text"
                value={settings.googleAnalyticsId}
                onChange={(e) => handleChange('googleAnalyticsId', e.target.value)}
                placeholder="G-XXXXXXXXXX"
                style={{
                  width: '100%',
                  padding: 'var(--space-md)',
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-text)',
                  fontSize: '0.9375rem',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </section>

        {/* Save Button */}
        <div>
          <button
            onClick={handleSave}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md) var(--space-xl)',
              backgroundColor: 'var(--color-primary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: 'white',
              fontFamily: 'var(--font-ui)',
              fontSize: '0.9375rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  )
}
