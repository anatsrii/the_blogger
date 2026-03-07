import { z } from 'zod';

export interface Tool {
  name: string;
  description: string;
  parameters: z.ZodSchema<any>;
  requireAuth: boolean;
  handler: (args: any) => Promise<any>;
}

// Public tools
export { searchPostsTool } from './search.js';
export { getPostTool } from './posts.js';
export { getTagsTool, getCategoriesTool, searchByTagTool } from './tags.js';

// Admin tools
export { listAllPostsTool, listDraftsTool, getRecentPostsTool, getPopularPostsTool } from './lists.js';
export { createPostTool, updatePostTool, updatePostBySlugTool, deletePostTool, togglePublishTool } from './admin.js';
export { getStatsTool } from './stats.js';
export { generateImageTool, previewImageTool } from './image.js';
