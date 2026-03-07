import { z } from 'zod';
import type { Tool } from './index.js';
import { CONFIG } from '../config.js';
import { getJWTToken } from '../auth.js';

const generateImageSchema = z.object({
  prompt: z.string().describe('Description of the image to generate'),
  width: z.number().optional().default(1024).describe('Image width (default: 1024)'),
  height: z.number().optional().default(1024).describe('Image height (default: 1024)'),
});

export const generateImageTool: Tool = {
  name: 'generate_image',
  description: 'Generate an image using Gemini AI and upload to Cloudinary (Admin only)',
  parameters: generateImageSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof generateImageSchema>) => {
    const token = getJWTToken();
    if (!token) {
      return {
        content: [{ type: 'text', text: 'Authentication required. Please set JWT_TOKEN environment variable.' }],
        isError: true,
      };
    }

    try {
      // Step 1: Generate preview
      const previewRes = await fetch(`${CONFIG.API_URL}/api/generate-image/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: args.prompt,
          width: args.width,
          height: args.height,
        }),
      });

      if (!previewRes.ok) {
        const error = await previewRes.json();
        throw new Error(error.message || 'Failed to generate image');
      }

      const previewData = await previewRes.json();

      // Step 2: Upload to Cloudinary
      const uploadRes = await fetch(`${CONFIG.API_URL}/api/generate-image/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          base64Data: previewData.preview.data,
          mimeType: previewData.preview.mimeType,
          filename: `ai-${Date.now()}`,
        }),
      });

      if (!uploadRes.ok) {
        throw new Error('Failed to upload image to Cloudinary');
      }

      const uploadData = await uploadRes.json();

      return {
        content: [
          {
            type: 'text',
            text: `✅ Image generated and uploaded successfully!\n\nPrompt: ${args.prompt}\nURL: ${uploadData.url}\n\nMarkdown: ![${args.prompt.slice(0, 50)}...](${uploadData.url})`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `❌ Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};

// Tool for preview only (without uploading)
const previewImageSchema = z.object({
  prompt: z.string().describe('Description of the image to generate'),
});

export const previewImageTool: Tool = {
  name: 'preview_image',
  description: 'Generate an image preview using Gemini AI (returns base64, does not upload) (Admin only)',
  parameters: previewImageSchema,
  requireAuth: true,
  handler: async (args: z.infer<typeof previewImageSchema>) => {
    const token = getJWTToken();
    if (!token) {
      return {
        content: [{ type: 'text', text: 'Authentication required.' }],
        isError: true,
      };
    }

    try {
      const res = await fetch(`${CONFIG.API_URL}/api/generate-image/preview`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ prompt: args.prompt }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to generate image');
      }

      const data = await res.json();

      return {
        content: [
          {
            type: 'text',
            text: `✅ Image preview generated!\n\nPrompt: ${data.prompt}\nDimensions: ${data.dimensions.width}x${data.dimensions.height}\n\nTo upload this image to Cloudinary, use the 'generate_image' tool or call 'upload_image' with the preview data.`,
          },
        ],
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `❌ Error: ${error.message}` }],
        isError: true,
      };
    }
  },
};
