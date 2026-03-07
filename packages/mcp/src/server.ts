#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { hasAuth, login } from './auth.js';
import type { Tool } from './tools/index.js';

// Import all tools
import { searchPostsTool, getPostTool, getTagsTool, getCategoriesTool, searchByTagTool } from './tools/index.js';
import { listAllPostsTool, listDraftsTool, getRecentPostsTool, getPopularPostsTool } from './tools/index.js';
import { createPostTool, updatePostTool, updatePostBySlugTool, deletePostTool, togglePublishTool } from './tools/index.js';
import { getStatsTool } from './tools/index.js';
import { generateImageTool, previewImageTool } from './tools/index.js';

const allTools: Tool[] = [
  // Public
  searchPostsTool,
  getPostTool,
  getTagsTool,
  getCategoriesTool,
  searchByTagTool,
  // Admin - Lists
  listAllPostsTool,
  listDraftsTool,
  getRecentPostsTool,
  getPopularPostsTool,
  // Admin - CRUD
  createPostTool,
  updatePostTool,
  updatePostBySlugTool,
  deletePostTool,
  togglePublishTool,
  // Admin - Stats
  getStatsTool,
  // Admin - Image Generation
  generateImageTool,
  previewImageTool,
];

const server = new Server(
  { name: 'blog-mcp-server', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: allTools.map(tool => ({
      name: tool.name,
      description: tool.description + (tool.requireAuth ? ' [Requires Auth]' : ''),
      parameters: tool.parameters,
    })),
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const tool = allTools.find(t => t.name === request.params.name);
  
  if (!tool) {
    return { content: [{ type: 'text', text: `Tool "${request.params.name}" not found` }], isError: true };
  }

  // Check auth for protected tools
  if (tool.requireAuth && !hasAuth()) {
    return {
      content: [{ type: 'text', text: 'Authentication required. Please use login tool or set JWT_TOKEN environment variable.' }],
      isError: true,
    };
  }

  try {
    const args = tool.parameters.parse(request.params.arguments);
    return await tool.handler(args);
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error: ${error.message}` }], isError: true };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Blog MCP Server running on stdio');
  console.error(`Available tools: ${allTools.length} (${allTools.filter(t => !t.requireAuth).length} public, ${allTools.filter(t => t.requireAuth).length} admin)`);
}

main().catch(console.error);
