// routes/authRoutes.js — Auth API routes
const express = require('express');
const { body } = require('express-validator');
const { signup, login, getProfile, googleAuth, getGoogleClientId } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation rules
const signupValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ max: 100 }).withMessage('Name is too long.'),
  body('email')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.'),
];

const loginValidation = [
  body('email')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.'),
];

const googleValidation = [
  body('credential')
    .notEmpty().withMessage('Google credential is required.'),
];

// Routes
router.get('/google-client', getGoogleClientId);
router.post('/google', googleValidation, googleAuth);
router.post('/signup', signupValidation, signup);
router.post('/login', loginValidation, login);
router.get('/profile', protect, getProfile);

module.exports = router;
