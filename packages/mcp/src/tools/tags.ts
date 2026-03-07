import { z } from 'zod';
import { getTags, getCategories, searchByTag } from '../api.js';

// Get all tags
export const getTagsTool = {
  name: 'get_tags',
  description: 'Get all unique tags with post counts',
  parameters: z.object({}),
  requireAuth: false,
  handler: async () => {
    const tags = await getTags();
    const text = tags.map(t => `${t.name} (${t.count} posts)`).join('\n');
    return {
      content: [{ type: 'text', text: tags.length ? text : 'No tags found.' }],
    };
  },
};

// Get all categories
export const getCategoriesTool = {
  name: 'get_categories',
  description: 'Get all unique categories with post counts',
  parameters: z.object({}),
  requireAuth: false,
  handler: async () => {
    const categories = await getCategories();
    const text = categories.map(c => `${c.name} (${c.count} posts)`).join('\n');
    return {
      content: [{ type: 'text', text: categories.length ? text : 'No categories found.' }],
    };
  },
};

// Search by tag
const searchByTagSchema = z.object({
  tag: z.string().describe('Tag to search for'),
  limit: z.number().optional().describe('Maximum results (default: 10)'),
});

export const searchByTagTool = {
  name: 'search_by_tag',
  description: 'Search posts by a specific tag',
  parameters: searchByTagSchema,
  requireAuth: false,
  handler: async (args: z.infer<typeof searchByTagSchema>) => {
    const posts = await searchByTag(args.tag, args.limit || 10);
    
    if (posts.length === 0) {
      return { content: [{ type: 'text', text: `No posts found with tag "${args.tag}".` }] };
    }

    const results = posts.map(p => ({
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt || p.content.slice(0, 150) + '...',
      views: p.views,
    }));

    return {
      content: [{ type: 'text', text: `Found ${posts.length} post(s) with tag "${args.tag}":\n\n${JSON.stringify(results, null, 2)}` }],
    };
  },
};
