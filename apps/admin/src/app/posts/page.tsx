import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getSession } from '@/lib/session';
import { getPosts } from '@/lib/api';
import { format } from 'date-fns';

export default async function PostsPage() {
  const session = await getSession();
  
  if (!session.user || !session.token) {
    redirect('/login');
  }

  let posts = [];
  try {
    const data = await getPosts(session.token);
    posts = data.posts;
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
            <Link href="/dashboard" className="block px-4 py-2 text-text hover:bg-surface rounded transition-colors">
              Dashboard
            </Link>
            <Link href="/posts" className="block px-4 py-2 bg-primary text-white rounded">
              All Posts
            </Link>
            <Link href="/posts/new" className="block px-4 py-2 text-text hover:bg-surface rounded transition-colors">
              New Post
            </Link>
          </nav>
        </aside>

        {/* Main */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-text-heading">All Posts</h2>
            <Link 
              href="/posts/new" 
              className="px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded transition-colors"
            >
              + New Post
            </Link>
          </div>
          
          {posts.length === 0 ? (
            <div className="bg-surface rounded-lg border border-border p-8 text-center text-text-muted">
              No posts yet. Create your first post!
            </div>
          ) : (
            <div className="bg-surface rounded-lg border border-border overflow-hidden">
              <table className="w-full">
                <thead className="bg-bg border-b border-border">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-text-heading">Post</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-text-heading">Status</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-text-heading">Date</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-text-heading">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {posts.map((post: any) => (
                    <tr key={post._id}>
                      <td className="px-4 py-3">
                        <Link href={`/posts/${post._id}`} className="font-medium text-text-heading hover:text-primary">
                          {post.title}
                        </Link>
                        <p className="text-sm text-text-muted mt-1">{post.slug}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs rounded ${
                          post.published 
                            ? 'bg-green-500/10 text-green-400' 
                            : 'bg-yellow-500/10 text-yellow-400'
                        }`}>
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-muted">
                        {format(new Date(post.createdAt), 'MMM d, yyyy')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link 
                          href={`/posts/${post._id}`}
                          className="text-primary hover:text-primary-hover text-sm"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
