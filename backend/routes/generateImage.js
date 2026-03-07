const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');
const authMiddleware = require('../middleware/auth');


const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// @route   POST /api/generate-image/preview
// @desc    Generate image preview using Gemini
// @access  Private
router.post('/preview', authMiddleware, async (req, res) => {
  try {
    const { prompt, width = 1024, height = 1024 } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: prompt,
      config: {
        responseModalities: ['IMAGE', 'TEXT'],
      },
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find(part => part.inlineData);

    if (!imagePart || !imagePart.inlineData) {
      throw new Error('No image generated from Gemini');
    }

    res.json({
      preview: {
        mimeType: imagePart.inlineData.mimeType,
        data: imagePart.inlineData.data,
      },
      prompt,
      provider: 'gemini',
      dimensions: { width, height },
    });
  } catch (error) {
    console.error('Generate image error:', error);
    res.status(500).json({ message: error.message || 'Failed to generate image' });
  }
});

// @route   POST /api/generate-image/upload
// @desc    Upload generated image to Cloudinary
// @access  Private
router.post('/upload', authMiddleware, async (req, res) => {
  try {
    const { base64Data, mimeType, filename } = req.body;

    if (!base64Data || !mimeType) {
      return res.status(400).json({ message: 'Image data required' });
    }

    const cloudinary = require('cloudinary').v2;
    
    const result = await cloudinary.uploader.upload(
      `data:${mimeType};base64,${base64Data}`,
      {
        folder: 'blog-generated',
        public_id: filename || `gen-${Date.now()}`,
        resource_type: 'image',
      }
    );

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: error.message || 'Failed to upload image' });
  }
});

module.exports = router;
