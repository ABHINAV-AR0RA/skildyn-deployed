const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const logger = require('../utils/logger');

const router = express.Router();

function generateToken(user) {
    return jwt.sign(
        { userId: user._id, role: user.role },
        config.JWT_SECRET,
        { expiresIn: config.JWT_EXPIRES_IN }
    );
}

// POST /auth/signup
router.post('/signup', async (req, res, next) => {
    logger.info('Auth: Signup attempt', { email: req.body.email });
    try {
        const { email, password, name } = req.body;

        if (!email || !password) {
            logger.warn('Auth: Signup failed - missing fields');
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            logger.warn('Auth: Signup failed - email already exists', { email });
            return res.status(409).json({ error: 'Email already registered' });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        // @muj.manipal.edu emails → admin; ADMIN_EMAILS env as fallback
        let role = 'student';
        if (email.toLowerCase().endsWith('@muj.manipal.edu')) {
            role = 'admin';
        } else if (config.ADMIN_EMAILS.includes(email.toLowerCase())) {
            role = 'admin';
        }

        const user = await User.create({
            email: email.toLowerCase(),
            passwordHash,
            name: name || '',
            role,
        });
        const fallbackName = user.name || user.email.split('@')[0] || 'User';

        logger.info('Auth: Signup successful', { userId: user._id, role });
        const token = generateToken(user);
        res.status(201).json({
            userId: user._id,
            name: fallbackName,
            role: user.role,
            authToken: token,
            profilePhotoUrl: user.profilePhotoUrl,
            onboardingCompleted: user.onboardingCompleted,
        });
    } catch (err) {
        logger.error('Auth: Signup error', err);
        next(err);
    }
});

// POST /auth/login
router.post('/login', async (req, res, next) => {
    logger.info('Auth: Login attempt', { email: req.body.email });
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            logger.warn('Auth: Login failed - missing fields');
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user || !user.passwordHash) {
            logger.warn('Auth: Login failed - invalid credentials', { email });
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            logger.warn('Auth: Login failed - password mismatch', { email });
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        logger.info('Auth: Login successful', { userId: user._id });
        const token = generateToken(user);
        const fallbackName = user.name || user.email.split('@')[0] || 'User';
        res.json({
            userId: user._id,
            role: user.role,
            authToken: token,
            onboardingCompleted: user.onboardingCompleted,
            name: fallbackName,
            profilePhotoUrl: user.profilePhotoUrl,
        });
    } catch (err) {
        logger.error('Auth: Login error', err);
        next(err);
    }
});

// POST /auth/google (MOCK — returns fake auth for development)
router.post('/google', async (req, res, next) => {
    logger.info('Auth: Google login attempt');
    try {
        // Mock Google OAuth: create or find a test user
        const mockEmail = 'google-user@skildyn.dev';
        let user = await User.findOne({ email: mockEmail });

        if (!user) {
            user = await User.create({
                email: mockEmail,
                name: 'Google User',
                googleId: 'mock-google-id-12345',
                role: 'student',
            });
        }

        logger.info('Auth: Google login successful', { userId: user._id });
        const token = generateToken(user);
        const fallbackName = user.name || user.email.split('@')[0] || 'User';
        res.json({
            userId: user._id,
            role: user.role,
            authToken: token,
            onboardingCompleted: user.onboardingCompleted,
            name: fallbackName,
            profilePhotoUrl: user.profilePhotoUrl,
        });
    } catch (err) {
        logger.error('Auth: Google login error', err);
        next(err);
    }
});

// POST /auth/logout
router.post('/logout', (req, res) => {
    logger.info('Auth: Logout');
    // JWT is stateless — client should discard token
    // For a production blacklist, you'd store the token in Redis
    res.json({ success: true });
});

// POST /auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
    logger.info('Auth: Forgot password attempt', { email: req.body.email });
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        // Always return success to prevent email enumeration
        if (user) {
            // In production: send password reset email
            logger.info(`Password reset requested for: ${email}`);
        } else {
            logger.info(`Password reset requested for non-existent email: ${email}`);
        }

        res.json({ success: true, message: 'If this email exists, a reset link has been sent.' });
    } catch (err) {
        logger.error('Auth: Forgot password error', err);
        next(err);
    }
});

module.exports = router;
