const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function getPosts(params?: { page?: number; limit?: number; tag?: string }) {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.tag) query.set('tag', params.tag);

  const res = await fetch(`${API_URL}/api/blogs?${query}`, {
    next: { revalidate: 60 },
  });
  
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json();
}

export async function getPost(slug: string) {
  const res = await fetch(`${API_URL}/api/blogs/${slug}`, {
    next: { revalidate: 60 },
  });
  
  if (!res.ok) throw new Error('Failed to fetch post');
  return res.json();
}

export async function getAllPosts() {
  const res = await fetch(`${API_URL}/api/blogs?limit=1000`, {
    next: { revalidate: 60 },
  });
  
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json();
}
