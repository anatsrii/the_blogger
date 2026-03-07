import { z } from 'zod';
import { searchPosts } from '../api.js';

const schema = z.object({
  query: z.string().describe('Search query string'),
  limit: z.number().optional().describe('Maximum number of results (default: 10)'),
});

export const searchPostsTool = {
  name: 'search_posts',
  description: 'Search blog posts by keyword or content',
  parameters: schema,
  requireAuth: false,
  handler: async (args: z.infer<typeof schema>) => {
    const { query, limit = 10 } = args;
    const posts = await searchPosts(query, limit);
    
    if (posts.length === 0) {
      return { content: [{ type: 'text', text: 'No posts found matching your query.' }] };
    }

    const results = posts.map(p => ({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt || p.content.slice(0, 200) + '...',
      published: p.published,
      views: p.views,
      url: `/blog/${p.slug}`,
    }));

    return {
      content: [{ type: 'text', text: `Found ${posts.length} post(s):\n\n${JSON.stringify(results, null, 2)}` }],
    };
  },
};
