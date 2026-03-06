'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Editor from '@/components/Editor';
import { revalidatePost } from '@/lib/revalidate';

export default function EditPostPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [params.id]);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/blogs/admin/all`);
      if (!res.ok) throw new Error('Failed to fetch');
      
      const data = await res.json();
      const post = data.posts.find((p: any) => p._id === params.id);
      
      if (!post) {
        router.push('/posts');
        return;
      }
      
      setForm({
        ...post,
        tags: post.tags?.join(', ') || '',
      });
    } catch (error) {
      alert('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch(`/api/blogs/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          tags: form.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
        }),
      });

      if (!res.ok) throw new Error('Failed to update post');

      if (form.published) {
        await revalidatePost(form.slug);
      }
      
      router.push('/posts');
    } catch (error) {
      alert('Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    try {
      const res = await fetch(`/api/blogs/${params.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete post');
      
      router.push('/posts');
    } catch (error) {
      alert('Failed to delete post');
    }
  };

  const handleTogglePublish = async () => {
    try {
      const res = await fetch(`/api/blogs/${params.id}/publish`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Failed to toggle publish');
      
      const data = await res.json();
      setForm({ ...form, published: data.published });
      
      if (data.published) {
        await revalidatePost(form.slug);
      }
    } catch (error) {
      alert('Failed to toggle publish');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-muted">Loading...</p>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-muted">Post not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="bg-surface border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-white font-bold">B</div>
            <div>
              <h1 className="font-semibold text-text-heading">Blog Admin</h1>
              <p className="text-xs text-text-muted">Content Management</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link href="/posts" className="text-text-muted hover:text-text">← Back to posts</Link>
            <h2 className="text-2xl font-bold text-text-heading mt-4">Edit Post</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleTogglePublish}
              className={`px-4 py-2 rounded transition-colors ${
                form.published
                  ? 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20'
                  : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
              }`}
            >
              {form.published ? 'Unpublish' : 'Publish'}
            </button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-500/10 text-red-400 rounded hover:bg-red-500/20 transition-colors"
            >
              Delete
            </button>
          </div>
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
            <label className="block text-sm font-medium text-text-heading mb-1">Slug</label>
            <input type="text" value={form.slug} disabled className="w-full px-4 py-2 bg-bg border border-border rounded text-text-muted" />
            <p className="text-xs text-text-muted mt-1">Slug cannot be changed</p>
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
              <label className="block text-sm font-medium text-text-heading mb-1">Tags</label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="w-full px-4 py-2 bg-surface border border-border rounded text-text focus:outline-none focus:border-primary"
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
              id="featured"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
              className="w-4 h-4"
            />
            <label htmlFor="featured" className="text-text-heading">Feature this post</label>
          </div>

          <div className="flex gap-4">
            <button type="submit" disabled={saving} className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded transition-colors disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <Link href="/posts" className="px-6 py-2 border border-border rounded text-text hover:bg-surface transition-colors">Cancel</Link>
          </div>
        </form>
      </main>
    </div>
  );
}
