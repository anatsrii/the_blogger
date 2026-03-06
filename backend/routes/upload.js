const express = require('express');
const router = express.Router();
const { upload } = require('../config/cloudinary');
const authMiddleware = require('../middleware/auth');

// @route   POST /api/upload/image
// @desc    Upload image to Cloudinary
// @access  Private
router.post('/image', authMiddleware, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    res.json({
      url: req.file.path,
      public_id: req.file.filename,
      message: 'Image uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
});

// @route   DELETE /api/upload/image/:public_id
// @desc    Delete image from Cloudinary
// @access  Private
router.delete('/image/:public_id', authMiddleware, async (req, res) => {
  try {
    const { cloudinary } = require('../config/cloudinary');
    const result = await cloudinary.uploader.destroy(req.params.public_id);
    
    res.json({
      message: 'Image deleted',
      result
    });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;
