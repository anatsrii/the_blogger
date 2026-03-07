import { z } from 'zod';
import { getPost } from '../api.js';

const schema = z.object({
  slug: z.string().describe('Post slug (URL identifier)'),
});

export const getPostTool = {
  name: 'get_post',
  description: 'Get full post content by slug',
  parameters: schema,
  requireAuth: false,
  handler: async (args: z.infer<typeof schema>) => {
    const post = await getPost(args.slug);
    
    if (!post) {
      return { content: [{ type: 'text', text: `Post "${args.slug}" not found.` }], isError: true };
    }

    const result = {
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      tags: post.tags,
      category: post.category,
      published: post.published,
      views: post.views,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
    };

    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  },
};
