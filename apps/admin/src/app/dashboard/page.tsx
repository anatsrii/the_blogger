import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { getPosts } from '@/lib/api';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await getSession();
  
  if (!session.user || !session.token) {
    redirect('/login');
  }

  let posts = [];
  let stats = { total: 0, published: 0, draft: 0, totalViews: 0 };

  try {
    const data = await getPosts(session.token);
    posts = data.posts.slice(0, 5);
    
    stats.total = data.pagination?.total || 0;
    stats.published = data.posts.filter((p: any) => p.published).length;
    stats.draft = stats.total - stats.published;
    stats.totalViews = data.posts.reduce((sum: number, p: any) => sum + (p.views || 0), 0);
  } catch (error) {
    console.error('Failed to fetch posts:', error);
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
              B
            </div>
            <div>
              <h1 className="font-semibold text-text-heading">Blog Admin</h1>
              <p className="text-xs text-text-muted">Content Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-text-muted">{session.user.username}</span>
            <form action="/api/logout" method="POST">
              <button type="submit" className="px-4 py-2 border border-border rounded text-text hover:text-red-400 hover:border-red-400 transition-colors">
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Sidebar + Main */}
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-8">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0">
          <nav className="space-y-1">
            <Link href="/dashboard" className="block px-4 py-2 bg-primary text-white rounded">
              Dashboard
            </Link>
            <Link href="/posts" className="block px-4 py-2 text-text hover:bg-surface rounded transition-colors">
              All Posts
            </Link>
            <Link href="/posts/new" className="block px-4 py-2 text-text hover:bg-surface rounded transition-colors">
              New Post
            </Link>
          </nav>
        </aside>

        {/* Main */}
        <main className="flex-1">
          <h2 className="text-2xl font-bold text-text-heading mb-6">Dashboard</h2>
          
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-surface p-4 rounded-lg border border-border">
              <p className="text-sm text-text-muted">Total Posts</p>
              <p className="text-2xl font-bold text-text-heading">{stats.total}</p>
            </div>
            <div className="bg-surface p-4 rounded-lg border border-border">
              <p className="text-sm text-text-muted">Published</p>
              <p className="text-2xl font-bold text-green-400">{stats.published}</p>
            </div>
            <div className="bg-surface p-4 rounded-lg border border-border">
              <p className="text-sm text-text-muted">Drafts</p>
              <p className="text-2xl font-bold text-yellow-400">{stats.draft}</p>
            </div>
            <div className="bg-surface p-4 rounded-lg border border-border">
              <p className="text-sm text-text-muted">Total Views</p>
              <p className="text-2xl font-bold text-text-heading">{stats.totalViews.toLocaleString()}</p>
            </div>
          </div>

          {/* Recent Posts */}
          <div className="bg-surface rounded-lg border border-border">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-text-heading">Recent Posts</h3>
              <Link href="/posts" className="text-sm text-primary hover:text-primary-hover">
                View All →
              </Link>
            </div>
            
            {posts.length === 0 ? (
              <div className="p-8 text-center text-text-muted">
                No posts yet. Create your first post!
              </div>
            ) : (
              <div className="divide-y divide-border">
                {posts.map((post: any) => (
                  <div key={post._id} className="p-4 flex items-center justify-between">
                    <div>
                      <Link href={`/posts/${post._id}`} className="font-medium text-text-heading hover:text-primary">
                        {post.title}
                      </Link>
                      <p className="text-sm text-text-muted mt-1">
                        {new Date(post.createdAt).toLocaleDateString()} • {post.views} views
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded ${
                      post.published 
                        ? 'bg-green-500/10 text-green-400' 
                        : 'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
