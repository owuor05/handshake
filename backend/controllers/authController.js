// controllers/authController.js — MVC controller for auth routes
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { validationResult } = require('express-validator');
const User = require('../models/User');

const googleClient = process.env.GOOGLE_CLIENT_ID
  ? new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
  : null;

/**
 * Generate a signed JWT for a user
 */
const signToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const buildAuthResponse = (user, res, statusCode = 200, message = 'Success') => {
  const token = signToken(user._id);

  return res.status(statusCode).json({
    message,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      university: user.university,
      careerInterests: user.careerInterests,
      profilePicture: user.profilePicture,
      authProvider: user.authProvider,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  });
};

// =============================================
// POST /api/auth/signup
// =============================================
exports.signup = async (req, res) => {
  // 1. Validate input
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    name,
    email,
    password,
    phoneNumber = '',
    university = '',
    careerInterests = [],
    profilePicture = '',
  } = req.body;

  try {
    // 2. Check for duplicate email
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // 3. Create user (password hashed by pre-save hook)
    const user = await User.create({
      name,
      email,
      password,
      authProvider: 'local',
      phoneNumber,
      university,
      careerInterests,
      profilePicture,
    });

    return buildAuthResponse(user, res, 201, 'Account created successfully.');
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// =============================================
// GET /api/auth/google-client
// =============================================
exports.getGoogleClientId = async (req, res) => {
  return res.status(200).json({
    googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  });
};

// =============================================
// POST /api/auth/google
// =============================================
exports.googleAuth = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { credential } = req.body;

  if (!googleClient) {
    return res.status(503).json({
      message: 'Google sign-in is not configured on the server.',
    });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload?.email) {
      return res.status(400).json({ message: 'Google account did not return an email address.' });
    }

    const email = payload.email.toLowerCase();
    const googleId = payload.sub;
    const name = payload.name || payload.given_name || email.split('@')[0];
    const profilePicture = payload.picture || '';

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      if (!user.googleId) {
        user.googleId = googleId;
      }
      if (!user.name && name) {
        user.name = name;
      }
      if (!user.profilePicture && profilePicture) {
        user.profilePicture = profilePicture;
      }
      if (!user.authProvider || user.authProvider === 'local') {
        user.authProvider = user.password ? 'local' : 'google';
      }
      await user.save();
      return buildAuthResponse(user, res, 200, 'Google sign-in successful.');
    }

    user = await User.create({
      name,
      email,
      authProvider: 'google',
      googleId,
      password: undefined,
      profilePicture,
    });

    return buildAuthResponse(user, res, 201, 'Google account created successfully.');
  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(401).json({ message: 'Google sign-in failed. Please try again.' });
  }
};

// =============================================
// POST /api/auth/login
// =============================================
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // 1. Find user, explicitly select password (it's select:false in schema)
    const user = await User.findOne({ email }).select('+password');

    // 2. Check user exists and password matches
    if (user && user.authProvider === 'google' && !user.password) {
      return res.status(401).json({ message: 'This account uses Google sign-in. Please continue with Google.' });
    }
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    return buildAuthResponse(user, res, 200, 'Login successful.');
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
};

// =============================================
// GET /api/auth/profile  (protected)
// =============================================
exports.getProfile = async (req, res) => {
  try {
    // req.user set by authMiddleware
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        university: user.university,
        careerInterests: user.careerInterests,
        profilePicture: user.profilePicture,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ message: 'Server error.' });
  }
};
