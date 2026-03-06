'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Editor from '@/components/Editor';
import { revalidatePost } from '@/lib/revalidate';

export default function NewPostPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    content: '',
    excerpt: '',
    tags: '',
    category: 'general',
    published: false,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        }),
      });

      if (!res.ok) throw new Error('Failed to create post');

      const data = await res.json();
      
      // Revalidate if published
      if (form.published) {
        await revalidatePost(data.slug);
      }
      
      router.push('/posts');
    } catch (error) {
      alert('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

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
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/posts" className="text-text-muted hover:text-text">← Back to posts</Link>
          <h2 className="text-2xl font-bold text-text-heading mt-4">New Post</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-text-heading mb-1">Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2 bg-surface border border-border rounded text-text focus:outline-none focus:border-primary"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-heading mb-1">Content</label>
            <Editor value={form.content} onChange={(val) => setForm({ ...form, content: val })} />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-heading mb-1">Excerpt</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full px-4 py-2 bg-surface border border-border rounded text-text focus:outline-none focus:border-primary"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-heading mb-1">Tags (comma separated)</label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="w-full px-4 py-2 bg-surface border border-border rounded text-text focus:outline-none focus:border-primary"
                placeholder="react, javascript, tutorial"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-heading mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2 bg-surface border border-border rounded text-text focus:outline-none focus:border-primary"
              >
                <option value="general">General</option>
                <option value="technology">Technology</option>
                <option value="programming">Programming</option>
                <option value="tutorial">Tutorial</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="review">Review</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="published"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="published" className="text-text-heading">Publish immediately</label>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Post'}
            </button>
            <Link href="/posts" className="px-6 py-2 border border-border rounded text-text hover:bg-surface transition-colors">
              Cancel
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}
