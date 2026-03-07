import { z } from 'zod';
import { listAllPosts, listDrafts, getRecentPosts, getPopularPosts } from '../api.js';

// List all posts (admin)
const listAllSchema = z.object({
  search: z.string().optional().describe('Optional search term'),
});

export const listAllPostsTool = {
  name: 'list_all_posts',
  description: 'List all posts including drafts (Admin only)',
  parameters: listAllSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof listAllSchema>) => {
    const posts = await listAllPosts(args.search);
    const list = posts.map(p => `${p.published ? '✓' : '✗'} ${p.title} (${p.slug})`).join('\n');
    return { content: [{ type: 'text', text: `${posts.length} post(s):\n\n${list}` }] };
  },
};

// List drafts
export const listDraftsTool = {
  name: 'list_drafts',
  description: 'List all unpublished draft posts (Admin only)',
  parameters: z.object({}),
  requireAuth: true,
  handler: async () => {
    const posts = await listDrafts();
    const list = posts.map(p => `- ${p.title} (${p.slug})`).join('\n');
    return { content: [{ type: 'text', text: posts.length ? `${posts.length} draft(s):\n\n${list}` : 'No drafts found.' }] };
  },
};

// Get recent posts
const recentSchema = z.object({
  days: z.number().default(7).describe('Number of days to look back (default: 7)'),
});

export const getRecentPostsTool = {
  name: 'get_recent_posts',
  description: 'Get posts created in the last N days (Admin only)',
  parameters: recentSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof recentSchema>) => {
    const posts = await getRecentPosts(args.days);
    const list = posts.map(p => `- ${p.title} (${new Date(p.createdAt).toLocaleDateString()})`).join('\n');
    return { content: [{ type: 'text', text: posts.length ? `${posts.length} post(s) in last ${args.days} days:\n\n${list}` : 'No recent posts found.' }] };
  },
};

// Get popular posts
const popularSchema = z.object({
  limit: z.number().default(10).describe('Number of posts to return (default: 10)'),
});

export const getPopularPostsTool = {
  name: 'get_popular_posts',
  description: 'Get most viewed posts (Admin only)',
  parameters: popularSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof popularSchema>) => {
    const posts = await getPopularPosts(args.limit);
    const list = posts.map((p, i) => `${i + 1}. ${p.title} - ${p.views} views`).join('\n');
    return { content: [{ type: 'text', text: posts.length ? `Top ${posts.length} posts:\n\n${list}` : 'No posts found.' }] };
  },
};
