import { z } from 'zod';
import { createPost, updatePost, deletePost, togglePublish, listAllPosts } from '../api.js';

// Create post
const createSchema = z.object({
  title: z.string().describe('Post title'),
  content: z.string().describe('Post content (markdown)'),
  excerpt: z.string().optional().describe('Short excerpt'),
  tags: z.array(z.string()).optional().describe('Array of tags'),
  category: z.string().default('general').describe('Category'),
  published: z.boolean().default(false).describe('Publish immediately'),
});

export const createPostTool = {
  name: 'create_post',
  description: 'Create a new blog post (Admin only)',
  parameters: createSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof createSchema>) => {
    const slug = args.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const post = await createPost({ ...args, slug });
    return {
      content: [{ type: 'text', text: `✓ Created: "${post.title}"\nSlug: ${post.slug}\nPublished: ${post.published}\nURL: /blog/${post.slug}` }],
    };
  },
};

// Update post by ID
const updateSchema = z.object({
  id: z.string().describe('Post ID (MongoDB ObjectId)'),
  title: z.string().optional(),
  content: z.string().optional(),
  excerpt: z.string().optional(),
  tags: z.array(z.string()).optional(),
  category: z.string().optional(),
  published: z.boolean().optional(),
});

export const updatePostTool = {
  name: 'update_post',
  description: 'Update a post by ID (Admin only)',
  parameters: updateSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof updateSchema>) => {
    const { id, ...data } = args;
    const post = await updatePost(id, data);
    return { content: [{ type: 'text', text: `✓ Updated: "${post.title}"` }] };
  },
};

// Update post by slug
const updateBySlugSchema = z.object({
  slug: z.string().describe('Post slug'),
  title: z.string().optional(),
  content: z.string().optional(),
  excerpt: z.string().optional(),
  tags: z.array(z.string()).optional(),
  category: z.string().optional(),
  published: z.boolean().optional(),
});

export const updatePostBySlugTool = {
  name: 'update_post_by_slug',
  description: 'Update a post by slug (Admin only) - easier than using ID',
  parameters: updateBySlugSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof updateBySlugSchema>) => {
    const { slug, ...data } = args;
    const posts = await listAllPosts();
    const post = posts.find(p => p.slug === slug);
    if (!post) throw new Error(`Post with slug "${slug}" not found`);
    
    const updated = await updatePost(post._id, data);
    return { content: [{ type: 'text', text: `✓ Updated: "${updated.title}"` }] };
  },
};

// Delete post
const deleteSchema = z.object({
  id: z.string().describe('Post ID to delete'),
});

export const deletePostTool = {
  name: 'delete_post',
  description: 'Delete a post permanently (Admin only)',
  parameters: deleteSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof deleteSchema>) => {
    await deletePost(args.id);
    return { content: [{ type: 'text', text: `✓ Deleted post ${args.id}` }] };
  },
};

// Toggle publish
const toggleSchema = z.object({
  id: z.string().describe('Post ID to toggle'),
});

export const togglePublishTool = {
  name: 'toggle_publish',
  description: 'Toggle publish/unpublish status (Admin only)',
  parameters: toggleSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof toggleSchema>) => {
    const result = await togglePublish(args.id);
    const status = result.published ? 'published' : 'unpublished';
    return { content: [{ type: 'text', text: `✓ Post is now ${status}` }] };
  },
};
