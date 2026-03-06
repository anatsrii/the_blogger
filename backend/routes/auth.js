const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth');

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const { username, password } = req.body;
    
    // Simple admin authentication using env variables
    // In production, you should use a proper User model
    const adminUsername = process.env.ADMIN_USERNAME || 'admin';
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
    
    if (username !== adminUsername) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // If password hash is set in env, use bcrypt compare
    // Otherwise, use plain password comparison (for development only!)
    let isMatch = false;
    if (adminPasswordHash) {
      isMatch = await bcrypt.compare(password, adminPasswordHash);
    } else {
      // Development fallback - NOT for production
      isMatch = password === (process.env.ADMIN_PASSWORD || 'admin');
    }
    
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Generate JWT
    const payload = {
      user: {
        id: 'admin',
        username: adminUsername,
        role: 'admin'
      }
    };
    
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            username: adminUsername,
            role: 'admin'
          }
        });
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/verify
// @desc    Verify token is valid
// @access  Private
router.get('/verify', authMiddleware, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// @route   POST /api/auth/setup
// @desc    Generate password hash for setup (admin only)
// @access  Public (but should be protected or removed in production)
router.post('/setup', async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    res.json({
      hash,
      message: 'Add this hash to your ADMIN_PASSWORD_HASH environment variable'
    });
  } catch (error) {
    console.error('Setup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
