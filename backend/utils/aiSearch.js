// AI Search utilities using OpenAI embeddings
// This enables semantic search capabilities

const { OpenAI } = require('openai');

let openai = null;

// Initialize OpenAI client
const initOpenAI = () => {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }
  return openai;
};

/**
 * Generate embedding vector for text using OpenAI
 * @param {string} text - Text to embed
 * @returns {Promise<number[]>} - Embedding vector
 */
const generateEmbedding = async (text) => {
  const client = initOpenAI();
  if (!client) {
    throw new Error('OpenAI not configured');
  }
  
  try {
    const response = await client.embeddings.create({
      model: 'text-embedding-ada-002',
      input: text.substring(0, 8000) // OpenAI limit
    });
    
    return response.data[0].embedding;
  } catch (error) {
    console.error('Embedding generation error:', error);
    throw error;
  }
};

/**
 * Generate embedding for a blog post
 * @param {Object} post - Post object with title, content, tags
 * @returns {Promise<number[]>} - Embedding vector
 */
const generatePostEmbedding = async (post) => {
  // Combine important fields for semantic search
  const textToEmbed = `
    Title: ${post.title}
    ${post.titleEn ? `Title (EN): ${post.titleEn}` : ''}
    Content: ${post.content?.substring(0, 2000) || ''}
    Tags: ${(post.tags || []).join(', ')}
    Category: ${post.category || 'general'}
  `.trim();
  
  return generateEmbedding(textToEmbed);
};

/**
 * Calculate cosine similarity between two vectors
 * @param {number[]} a - First vector
 * @param {number[]} b - Second vector
 * @returns {number} - Similarity score (0-1)
 */
const cosineSimilarity = (a, b) => {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Perform semantic search on posts
 * @param {string} query - Search query
 * @param {Array} posts - Array of posts with embeddings
 * @param {number} limit - Number of results
 * @returns {Promise<Array>} - Sorted results with similarity scores
 */
const semanticSearch = async (query, posts, limit = 10) => {
  const client = initOpenAI();
  
  // If OpenAI not configured, fall back to text search
  if (!client) {
    console.log('OpenAI not configured, using text search fallback');
    return posts
      .filter(p => {
        const searchText = `${p.title} ${p.content} ${p.tags?.join(' ')}`.toLowerCase();
        return searchText.includes(query.toLowerCase());
      })
      .slice(0, limit);
  }
  
  try {
    // Generate query embedding
    const queryEmbedding = await generateEmbedding(query);
    
    // Calculate similarity for each post
    const results = posts
      .filter(post => post.embedding && post.embedding.length > 0)
      .map(post => ({
        ...post,
        similarity: cosineSimilarity(queryEmbedding, post.embedding)
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);
    
    return results;
  } catch (error) {
    console.error('Semantic search error:', error);
    // Fallback to text search
    return posts
      .filter(p => {
        const searchText = `${p.title} ${p.content} ${p.tags?.join(' ')}`.toLowerCase();
        return searchText.includes(query.toLowerCase());
      })
      .slice(0, limit);
  }
};

/**
 * Auto-generate tags using AI
 * @param {string} content - Post content
 * @param {string} title - Post title
 * @returns {Promise<string[]>} - Suggested tags
 */
const generateTags = async (content, title) => {
  const client = initOpenAI();
  if (!client) return [];
  
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that generates relevant tags for blog posts. Return only a comma-separated list of 3-7 tags, no other text.'
        },
        {
          role: 'user',
          content: `Generate tags for this blog post:\n\nTitle: ${title}\n\nContent: ${content.substring(0, 2000)}`
        }
      ],
      temperature: 0.3,
      max_tokens: 100
    });
    
    const tagsText = response.choices[0].message.content;
    return tagsText
      .split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag.length > 0);
  } catch (error) {
    console.error('Tag generation error:', error);
    return [];
  }
};

/**
 * Auto-generate excerpt using AI
 * @param {string} content - Post content
 * @returns {Promise<string>} - Generated excerpt
 */
const generateExcerpt = async (content) => {
  const client = initOpenAI();
  if (!client) return '';
  
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'Generate a concise excerpt (max 150 characters) for this blog post. Capture the main point in an engaging way.'
        },
        {
          role: 'user',
          content: content.substring(0, 3000)
        }
      ],
      temperature: 0.5,
      max_tokens: 100
    });
    
    return response.choices[0].message.content.trim();
  } catch (error) {
    console.error('Excerpt generation error:', error);
    return '';
  }
};

module.exports = {
  generateEmbedding,
  generatePostEmbedding,
  semanticSearch,
  cosineSimilarity,
  generateTags,
  generateExcerpt,
  initOpenAI
};
