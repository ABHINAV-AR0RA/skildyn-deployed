const express = require('express');
const auth = require('../middleware/auth');
const Application = require('../models/Application');
const Team = require('../models/Team');
const { analyzeApplication } = require('../services/aiService');
const { createNotification } = require('../services/notificationService');
const logger = require('../utils/logger');

const router = express.Router();

async function createApplication(req, res, next) {
    logger.info('Applications: Create attempt', { userId: req.userId, teamId: req.params.teamId });
    try {
        const rawText = (req.body.rawText || req.body.content || '').trim();
        if (!rawText) {
            return res.status(400).json({ error: 'Application text is required' });
        }

        const team = await Team.findById(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        // Check if already applied
        const existing = await Application.findOne({
            teamId: req.params.teamId,
            userId: req.userId,
        });
        if (existing) {
            logger.warn('Applications: Already applied', { userId: req.userId, teamId: req.params.teamId });
            return res.status(409).json({ error: 'You have already applied to this team' });
        }

        // Check if already a member
        const isMember = team.members.some(m => m.userId.toString() === req.userId.toString());
        if (isMember) {
            return res.status(409).json({ error: 'You are already a member of this team' });
        }

        // Generate AI summary
        logger.info('Applications: Generating AI summary');
        const aiSummary = await analyzeApplication(rawText);

        const application = await Application.create({
            teamId: req.params.teamId,
            userId: req.userId,
            rawText,
            aiSummary,
        });

        // Notify team leader
        await createNotification(
            team.createdBy,
            'application',
            `New application received for team "${team.teamName}"`
        );

        logger.info('Applications: Created successfully', { applicationId: application._id });
        res.status(201).json({
            applicationId: application._id,
            id: application._id,
            status: application.status,
        });
    } catch (err) {
        logger.error('Applications: Create error', err);
        next(err);
    }
}

async function getApplications(req, res, next) {
    logger.info('Applications: Get list', { userId: req.userId, teamId: req.params.teamId });
    try {
        const team = await Team.findById(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        // Only team leader or admin can view applications
        const isLeader = team.createdBy.toString() === req.userId.toString();
        const isAdmin = req.user.role === 'admin';
        if (!isLeader && !isAdmin) {
            return res.status(403).json({ error: 'Only team leader can view applications' });
        }

        const applications = await Application.find({ teamId: req.params.teamId })
            .populate('userId', 'name profilePhotoUrl skills')
            .sort({ createdAt: -1 })
            .lean();

        res.json(applications.map(a => ({
            id: a._id,
            applicationId: a._id,
            userId: a.userId?._id,
            name: a.userId?.name || 'Unknown',
            initials: (a.userId?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
            aiSummary: a.aiSummary,
            skills: a.userId?.skills?.map(s => s.name) || [],
            appliedAt: a.createdAt?.toISOString().split('T')[0],
            status: a.status,
        })));
    } catch (err) {
        logger.error('Applications: Get list error', err);
        next(err);
    }
}

// Canonical routes
router.post('/teams/:teamId/applications', auth, createApplication);
router.get('/teams/:teamId/applications', auth, getApplications);

// Compatibility aliases used by older frontend pages
router.post('/:teamId/apply', auth, createApplication);
router.post('/teams/:teamId/apply', auth, createApplication);
router.get('/:teamId', auth, getApplications);

// POST /applications/:applicationId/accept
router.post('/:applicationId/accept', auth, async (req, res, next) => {
    logger.info('Applications: Accept attempt', { userId: req.userId, applicationId: req.params.applicationId });
    try {
        const application = await Application.findById(req.params.applicationId);
        if (!application) {
            return res.status(404).json({ error: 'Application not found' });
        }

        const team = await Team.findById(application.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        // Only team leader can accept
        if (team.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only team leader can accept applications' });
        }

        // Check team capacity
        if (team.members.length >= team.maxMembers) {
            return res.status(400).json({ error: 'Team is full' });
        }

        application.status = 'accepted';
        await application.save();

        // Add user to team
        team.members.push({ userId: application.userId, role: 'Member' });
        await team.save();

        // Notify applicant
        await createNotification(
            application.userId,
            'application',
            `Your application to team "${team.teamName}" has been accepted!`
        );

        logger.info('Applications: Accepted', { applicationId: application._id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Applications: Accept error', err);
        next(err);
    }
});

// POST /applications/:applicationId/reject
router.post('/:applicationId/reject', auth, async (req, res, next) => {
    logger.info('Applications: Reject attempt', { userId: req.userId, applicationId: req.params.applicationId });
    try {
        const application = await Application.findById(req.params.applicationId);
        if (!application) {
            return res.status(404).json({ error: 'Application not found' });
        }

        const team = await Team.findById(application.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        if (team.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only team leader can reject applications' });
        }

        application.status = 'rejected';
        await application.save();

        // Notify applicant
        await createNotification(
            application.userId,
            'application',
            `Your application to team "${team.teamName}" has been reviewed`
        );

        logger.info('Applications: Rejected', { applicationId: application._id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Applications: Reject error', err);
        next(err);
    }
});

module.exports = router;
