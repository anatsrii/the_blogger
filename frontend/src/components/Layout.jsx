import { Link } from 'react-router-dom'
import { Search, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Layout({ children }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">
            My Blog
          </Link>
          
          <nav className="nav" style={{ display: isMenuOpen ? 'flex' : undefined }}>
            <Link to="/">Home</Link>
            <Link to="/search">Search</Link>
            <a href="/admin" target="_blank" rel="noopener noreferrer">Admin</a>
          </nav>

          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            style={{
              display: 'none',
              background: 'none',
              border: 'none',
              color: 'var(--color-text)',
              cursor: 'pointer',
              '@media (max-width: 768px)': {
                display: 'block'
              }
            }}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container" style={{ paddingTop: 'var(--space-2xl)', paddingBottom: 'var(--space-2xl)' }}>
        {children}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>© {new Date().getFullYear()} My Blog. Built with ❤️</p>
        </div>
      </footer>
    </div>
  )
}
