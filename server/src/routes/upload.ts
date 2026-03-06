import { Router } from 'express';
import { upload } from '../config/cloudinary';
import { authMiddleware } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimit';

const router = Router();

// @route   POST /api/upload/image
// @desc    Upload image to Cloudinary
// @access  Private
router.post(
  '/image',
  authMiddleware,
  uploadLimiter,
  upload.single('image'),
  (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No image uploaded' });
      }

      res.json({
        url: req.file.path,
        public_id: req.file.filename,
        message: 'Image uploaded successfully',
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: 'Upload failed', error: (error as Error).message });
    }
  }
);

export default router;
