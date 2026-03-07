import { CONFIG } from './config.js';
import { getJWTToken } from './auth.js';
import type { Post, SearchResult, BlogStats } from './types.js';

async function fetchAPI<T>(path: string, options?: RequestInit, requireAuth = false): Promise<T> {
  const url = `${CONFIG.API_URL}${path}`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };

  if (requireAuth) {
    const token = getJWTToken();
    if (!token) {
      throw new Error('Authentication required. Please login first.');
    }
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  
  if (!res.ok) {
    const error = await res.text();
    throw new Error(`API Error: ${res.status} - ${error}`);
  }

  return res.json() as Promise<T>;
}

// ========== PUBLIC APIs ==========

export async function searchPosts(query: string, limit: number = 10): Promise<Post[]> {
  const data = await fetchAPI<SearchResult>(`/api/blogs?search=${encodeURIComponent(query)}&limit=${limit}`);
  return data.posts;
}

export async function getPost(slug: string): Promise<Post | null> {
  try {
    const data = await fetchAPI<{ post: Post }>(`/api/blogs/${slug}`);
    return data.post;
  } catch {
    return null;
  }
}

export async function getTags(): Promise<{ name: string; count: number }[]> {
  return fetchAPI('/api/blogs/tags');
}

export async function getCategories(): Promise<{ name: string; count: number }[]> {
  return fetchAPI('/api/blogs/categories');
}

export async function searchByTag(tag: string, limit: number = 10): Promise<Post[]> {
  const data = await fetchAPI<SearchResult>(`/api/blogs/tag/${encodeURIComponent(tag)}?limit=${limit}`);
  return data.posts;
}

// ========== ADMIN APIs (require JWT) ==========

export async function listAllPosts(search?: string): Promise<Post[]> {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  const data = await fetchAPI<{ posts: Post[] }>(`/api/blogs/admin/all${query}`, {}, true);
  return data.posts;
}

export async function listDrafts(): Promise<Post[]> {
  const data = await fetchAPI<{ posts: Post[] }>('/api/blogs/admin/drafts', {}, true);
  return data.posts;
}

export async function getRecentPosts(days: number): Promise<Post[]> {
  const data = await fetchAPI<{ posts: Post[] }>(`/api/blogs/admin/recent/${days}`, {}, true);
  return data.posts;
}

export async function getPopularPosts(limit: number = 10): Promise<Post[]> {
  const data = await fetchAPI<{ posts: Post[] }>(`/api/blogs/admin/popular?limit=${limit}`, {}, true);
  return data.posts;
}

export async function createPost(postData: Partial<Post>): Promise<Post> {
  return fetchAPI<Post>('/api/blogs', {
    method: 'POST',
    body: JSON.stringify(postData),
  }, true);
}

export async function updatePost(id: string, postData: Partial<Post>): Promise<Post> {
  return fetchAPI<Post>(`/api/blogs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(postData),
  }, true);
}

export async function deletePost(id: string): Promise<void> {
  await fetchAPI<void>(`/api/blogs/${id}`, { method: 'DELETE' }, true);
}

export async function togglePublish(id: string): Promise<{ published: boolean }> {
  return fetchAPI<{ published: boolean }>(`/api/blogs/${id}/publish`, { method: 'POST' }, true);
}

export async function getStats(): Promise<BlogStats> {
  const posts = await listAllPosts();
  const published = posts.filter(p => p.published);
  const drafts = posts.filter(p => !p.published);
  const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);

  return {
    totalPosts: posts.length,
    publishedPosts: published.length,
    draftPosts: drafts.length,
    totalViews,
    recentPosts: posts.slice(0, 5),
  };
}
