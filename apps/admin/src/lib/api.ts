const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function login(username: string, password: string) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  
  if (!res.ok) throw new Error('Login failed');
  return res.json();
}

export async function getPosts(token: string) {
  const res = await fetch(`${API_URL}/api/blogs/admin/all`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json();
}

export async function createPost(token: string, data: any) {
  const res = await fetch(`${API_URL}/api/blogs`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) throw new Error('Failed to create post');
  return res.json();
}

export async function updatePost(token: string, id: string, data: any) {
  const res = await fetch(`${API_URL}/api/blogs/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) throw new Error('Failed to update post');
  return res.json();
}

export async function deletePost(token: string, id: string) {
  const res = await fetch(`${API_URL}/api/blogs/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (!res.ok) throw new Error('Failed to delete post');
  return res.json();
}
