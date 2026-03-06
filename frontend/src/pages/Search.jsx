import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search as SearchIcon, Calendar, Clock } from 'lucide-react'
import { format } from 'date-fns'
import api from '../api'

export default function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      const response = await api.get(`/blogs/search?q=${encodeURIComponent(query)}`)
      setResults(response.data.results)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>Search</h1>

      <form onSubmit={handleSearch} className="search-box">
        <SearchIcon size={20} className="search-icon" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search posts..."
        />
      </form>

      {loading && (
        <div style={{ textAlign: 'center', padding: '2rem' }}>Searching...</div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            Found {results.length} result{results.length !== 1 ? 's' : ''}
          </p>
          {results.map((post) => (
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

      {!loading && query && results.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          No results found for "{query}"
        </div>
      )}
    </div>
  )
}
