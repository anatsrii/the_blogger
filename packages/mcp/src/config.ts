export const CONFIG = {
  API_URL: process.env.API_URL || 'http://localhost:5000',
  JWT_TOKEN: process.env.JWT_TOKEN || '',
} as const;
