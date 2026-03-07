import { z } from 'zod';
import { getStats } from '../api.js';

export const getStatsTool = {
  name: 'get_stats',
  description: 'Get blog statistics (Admin only)',
  parameters: z.object({}),
  requireAuth: true,
  handler: async () => {
    const stats = await getStats();

    const text = `📊 Blog Statistics

Total Posts: ${stats.totalPosts}
Published: ${stats.publishedPosts}
Drafts: ${stats.draftPosts}
Total Views: ${stats.totalViews.toLocaleString()}

Recent Posts:
${stats.recentPosts.map((p, i) => `${i + 1}. ${p.title} (${p.published ? '✓' : '✗'})`).join('\n')}`;

    return { content: [{ type: 'text', text }] };
  },
};
