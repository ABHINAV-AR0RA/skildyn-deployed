const express = require('express');
const auth = require('../middleware/auth');
const { analyzeApplication, summarizeProfile } = require('../services/aiService');
const User = require('../models/User');
const logger = require('../utils/logger');

const router = express.Router();

// POST /ai/analyze-application
router.post('/analyze-application', auth, async (req, res, next) => {
    logger.info('AI: Analyze application', { userId: req.userId });
    try {
        const { rawText } = req.body;
        if (!rawText || !rawText.trim()) {
            return res.status(400).json({ error: 'rawText is required' });
        }

        const aiSummary = await analyzeApplication(rawText);
        logger.info('AI: Application analyzed');
        res.json({ aiSummary });
    } catch (err) {
        logger.error('AI: Analyze application error', err);
        next(err);
    }
});

// POST /ai/summarize-profile
router.post('/summarize-profile', auth, async (req, res, next) => {
    logger.info('AI: Summarize profile', { userId: req.body.userId, requester: req.userId });
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const result = await summarizeProfile(user);

        logger.info('AI: Profile summarized', { userId });
        res.json(result);
    } catch (err) {
        logger.error('AI: Summarize profile error', err);
        next(err);
    }
});

module.exports = router;
