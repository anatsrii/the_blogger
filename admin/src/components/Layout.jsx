import { NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  Settings, 
  LogOut,
  Search,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/posts', label: 'All Posts', icon: FileText },
  { path: '/posts/new', label: 'New Post', icon: PlusCircle },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export default function Layout({ children }) {
  const navigate = useNavigate()
  const { logout, user } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        backgroundColor: 'var(--color-surface)',
        borderRight: '2px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 100,
        transform: isMobileMenuOpen ? 'translateX(0)' : undefined,
      }}>
        {/* Logo */}
        <div style={{
          padding: 'var(--space-lg)',
          borderBottom: '2px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            backgroundColor: 'var(--color-primary)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            color: 'white'
          }}>
            B
          </div>
          <div>
            <h1 style={{ 
              fontSize: '1.125rem', 
              fontWeight: 600,
              margin: 0,
              color: 'var(--color-text-heading)'
            }}>
              Blog Admin
            </h1>
            <p style={{ 
              fontSize: '0.75rem', 
              color: 'var(--color-text-muted)',
              margin: 0
            }}>
              Content Management
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: 'var(--space-md)' }}>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-sm)',
                  padding: 'var(--space-sm) var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? 'white' : 'var(--color-text)',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                  textDecoration: 'none',
                  marginBottom: 'var(--space-xs)',
                  transition: 'all 0.2s',
                  fontFamily: 'var(--font-ui)',
                  fontSize: '0.9375rem'
                })}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* User Section */}
        <div style={{
          padding: 'var(--space-md)',
          borderTop: '2px solid var(--color-border)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            marginBottom: 'var(--space-sm)',
            padding: 'var(--space-sm)',
            backgroundColor: 'var(--color-bg)',
            borderRadius: 'var(--radius-md)'
          }}>
            <div style={{
              width: '36px',
              height: '36px',
              backgroundColor: 'var(--color-primary)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.875rem',
              fontWeight: 600,
              color: 'white'
            }}>
              {user?.username?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--color-text-heading)',
                margin: 0,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {user?.username || 'Admin'}
              </p>
              <p style={{
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)',
                margin: 0
              }}>
                {user?.role || 'Administrator'}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-sm)',
              backgroundColor: 'transparent',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text)',
              fontFamily: 'var(--font-ui)',
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = 'var(--color-error)'
              e.target.style.color = 'var(--color-error)'
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = 'var(--color-border)'
              e.target.style.color = 'var(--color-text)'
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        style={{
          position: 'fixed',
          top: 'var(--space-md)',
          left: 'var(--space-md)',
          zIndex: 101,
          display: 'none',
          padding: 'var(--space-sm)',
          backgroundColor: 'var(--color-surface)',
          border: '2px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--color-text)',
          cursor: 'pointer'
        }}
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Main Content */}
      <main style={{
        flex: 1,
        marginLeft: '260px',
        padding: 'var(--space-xl)',
        minHeight: '100vh'
      }}>
        {children}
      </main>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 99
          }}
        />
      )}
    </div>
  )
}
