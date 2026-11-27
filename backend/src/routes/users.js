const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const User = require('../models/User');
const logger = require('../utils/logger');

const router = express.Router();

// GET /users/me (current user's profile)
router.get('/me', auth, async (req, res, next) => {
    logger.info('Users: Get me', { userId: req.userId });
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            logger.warn('Users: Me not found', { userId: req.userId });
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user.toProfile());
    } catch (err) {
        logger.error('Users: Get me error', err);
        next(err);
    }
});

// PUT /users/me (update own profile)
router.put('/me', auth, async (req, res, next) => {
    logger.info('Users: Update me', { userId: req.userId, updates: Object.keys(req.body) });
    try {
        const allowedFields = [
            'name', 'course', 'year', 'skills', 'interests',
            'hoursPerWeek', 'preferredRole', 'preferredRoleText',
            'projects', 'certifications', 'linkedinUrl', 'githubUrl',
        ];

        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const user = await User.findByIdAndUpdate(req.userId, updates, { new: true });
        logger.info('Users: Update me success', { userId: req.userId });
        res.json(user.toProfile());
    } catch (err) {
        logger.error('Users: Update me error', err);
        next(err);
    }
});

// PUT /users/me/photo
router.put('/me/photo', auth, upload.single('photo'), async (req, res, next) => {
    logger.info('Users: Upload own photo', { userId: req.userId });
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No photo file provided' });
        }

        const profilePhotoUrl = `/uploads/${req.file.filename}`;
        await User.findByIdAndUpdate(req.userId, { profilePhotoUrl });

        logger.info('Users: Photo uploaded', { profilePhotoUrl });
        res.json({ profilePhotoUrl });
    } catch (err) {
        logger.error('Users: Upload photo error', err);
        next(err);
    }
});

// GET /users/:userId
router.get('/:userId', auth, async (req, res, next) => {
    logger.info('Users: Get by ID', { targetId: req.params.userId, requester: req.userId });
    try {
        const user = await User.findById(req.params.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user.toProfile());
    } catch (err) {
        logger.error('Users: Get by ID error', err);
        next(err);
    }
});

// PUT /users/:userId
router.put('/:userId', auth, async (req, res, next) => {
    logger.info('Users: Update by ID', { targetId: req.params.userId, requester: req.userId });
    try {
        if (req.userId.toString() !== req.params.userId) {
            logger.warn('Users: Unauthorized update attempt', { targetId: req.params.userId, requester: req.userId });
            return res.status(403).json({ error: 'You can only update your own profile' });
        }

        const allowedFields = [
            'name', 'course', 'year', 'skills', 'interests',
            'hoursPerWeek', 'preferredRole', 'preferredRoleText',
            'projects', 'certifications', 'linkedinUrl', 'githubUrl',
        ];

        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const user = await User.findByIdAndUpdate(req.params.userId, updates, { new: true });
        res.json(user.toProfile());
    } catch (err) {
        logger.error('Users: Update by ID error', err);
        next(err);
    }
});

// PUT /users/:userId/photo
router.put('/:userId/photo', auth, upload.single('photo'), async (req, res, next) => {
    logger.info('Users: Upload photo', { targetId: req.params.userId, requester: req.userId });
    try {
        if (req.userId.toString() !== req.params.userId) {
            return res.status(403).json({ error: 'You can only update your own photo' });
        }

        if (!req.file) {
            return res.status(400).json({ error: 'No photo file provided' });
        }

        const profilePhotoUrl = `/uploads/${req.file.filename}`;
        await User.findByIdAndUpdate(req.params.userId, { profilePhotoUrl });

        logger.info('Users: Photo uploaded', { profilePhotoUrl });
        res.json({ profilePhotoUrl });
    } catch (err) {
        logger.error('Users: Upload photo error', err);
        next(err);
    }
});

// GET /users/search?q=... (for invite feature — find users by name/email)
router.get('/', auth, async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) {
            return res.json([]);
        }

        const users = await User.find({
            $or: [
                { name: { $regex: q, $options: 'i' } },
                { email: { $regex: q, $options: 'i' } },
            ],
            _id: { $ne: req.userId },
        })
            .select('_id name email profilePhotoUrl skills')
            .limit(20);

        res.json(users.map(u => ({
            userId: u._id,
            name: u.name || u.email?.split('@')?.[0] || 'User',
            email: u.email,
            photoUrl: u.profilePhotoUrl,
            skills: u.skills.map(s => s.name),
        })));
    } catch (err) {
        logger.error('Users: Search error', err);
        next(err);
    }
});

module.exports = router;
