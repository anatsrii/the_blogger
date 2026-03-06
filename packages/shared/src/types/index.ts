// Shared types across all apps

export interface Post {
  _id: string;
  title: string;
  titleEn?: string;
  slug: string;
  content: string;
  contentEn?: string;
  excerpt?: string;
  excerptEn?: string;
  tags: string[];
  category: string;
  coverImage?: string;
  ogImage?: string;
  published: boolean;
  featured: boolean;
  views: number;
  readingTime: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export interface User {
  _id: string;
  username: string;
  role: 'admin';
}

export interface SearchResult {
  posts: Post[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface MCPTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface BlogStats {
  total: number;
  published: number;
  draft: number;
  totalViews: number;
}
