const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const logger = require('../utils/logger');

const router = express.Router();

// POST /onboarding/skills (Step 1)
router.post('/skills', auth, async (req, res, next) => {
    logger.info('Onboarding: Skills step', { userId: req.userId, skillsCount: req.body.skills?.length });
    try {
        const { skills, interests } = req.body;

        if (!skills || !Array.isArray(skills) || skills.length === 0) {
            logger.warn('Onboarding: Skills failed - none provided', { userId: req.userId });
            return res.status(400).json({ error: 'At least one skill is required' });
        }

        await User.findByIdAndUpdate(req.userId, {
            skills,
            interests: interests || [],
        });

        logger.info('Onboarding: Skills saved', { userId: req.userId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Onboarding: Skills error', err);
        next(err);
    }
});

// POST /onboarding/availability (Step 2)
router.post('/availability', auth, async (req, res, next) => {
    logger.info('Onboarding: Availability step', { userId: req.userId });
    try {
        const { hoursPerWeek, preferredRole, preferredRoleText } = req.body;

        if (hoursPerWeek === undefined || !preferredRole) {
            logger.warn('Onboarding: Availability failed - missing fields', { userId: req.userId });
            return res.status(400).json({ error: 'Hours per week and preferred role are required' });
        }

        await User.findByIdAndUpdate(req.userId, {
            hoursPerWeek,
            preferredRole,
            preferredRoleText: preferredRole === 'Other' ? preferredRoleText || '' : '',
        });

        logger.info('Onboarding: Availability saved', { userId: req.userId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Onboarding: Availability error', err);
        next(err);
    }
});

// POST /onboarding/profile (Step 3)
router.post('/profile', auth, async (req, res, next) => {
    logger.info('Onboarding: Profile step (Complete)', { userId: req.userId });
    try {
        const { projects, certifications, linkedinUrl, githubUrl, name, course, year } = req.body;
        const normalizedName = typeof name === 'string' ? name.trim() : '';
        const normalizedCourse = typeof course === 'string' ? course.trim() : '';
        const normalizedYear = typeof year === 'string' ? year.trim() : '';
        const normalizedLinkedinUrl = typeof linkedinUrl === 'string' ? linkedinUrl.trim() : '';
        const normalizedGithubUrl = typeof githubUrl === 'string' ? githubUrl.trim() : '';
        const fallbackName = req.user?.name || req.user?.email?.split('@')?.[0] || '';

        await User.findByIdAndUpdate(req.userId, {
            projects: projects || [],
            certifications: certifications || [],
            linkedinUrl: normalizedLinkedinUrl,
            githubUrl: normalizedGithubUrl,
            name: normalizedName || fallbackName,
            course: normalizedCourse,
            year: normalizedYear,
            onboardingCompleted: true,
        });

        logger.info('Onboarding: Completed successfully', { userId: req.userId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Onboarding: Profile error', err);
        next(err);
    }
});

module.exports = router;
