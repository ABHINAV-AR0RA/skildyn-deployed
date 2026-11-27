const express = require('express');
const auth = require('../middleware/auth');
const Invite = require('../models/Invite');
const Team = require('../models/Team');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');
const logger = require('../utils/logger');

const router = express.Router();

// POST /teams/:teamId/invites
router.post('/teams/:teamId/invites', auth, async (req, res, next) => {
    logger.info('Invites: Create attempt', { userId: req.userId, teamId: req.params.teamId, invitedUserId: req.body.invitedUserId });
    try {
        const { invitedUserId } = req.body;
        if (!invitedUserId) {
            return res.status(400).json({ error: 'invitedUserId is required' });
        }

        const team = await Team.findById(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        // Check if already invited
        const existing = await Invite.findOne({
            teamId: req.params.teamId,
            invitedUserId,
            status: 'sent',
        });
        if (existing) {
            logger.warn('Invites: Already invited', { userId: req.userId, invitedUserId });
            return res.status(409).json({ error: 'User has already been invited' });
        }

        // Check if already a member
        const isMember = team.members.some(m => m.userId.toString() === invitedUserId);
        if (isMember) {
            return res.status(409).json({ error: 'User is already a member of this team' });
        }

        const invite = await Invite.create({
            teamId: req.params.teamId,
            inviterId: req.userId,
            invitedUserId,
        });

        // Notify invited user
        await createNotification(
            invitedUserId,
            'invite',
            `You've been invited to join team "${team.teamName}"`
        );

        logger.info('Invites: Created successfully', { inviteId: invite._id });
        res.status(201).json({
            inviteId: invite._id,
            status: invite.status,
        });
    } catch (err) {
        logger.error('Invites: Create error', err);
        next(err);
    }
});

// POST /teams/:teamId/invite-user (alias for above — from profile page)
router.post('/teams/:teamId/invite-user', auth, async (req, res, next) => {
    req.url = `/teams/${req.params.teamId}/invites`;
    router.handle(req, res, next);
});

// GET / (current user's invites)
router.get('/', auth, async (req, res, next) => {
    logger.info('Invites: Get list', { userId: req.userId });
    try {
        const invites = await Invite.find({ invitedUserId: req.userId })
            .populate({
                path: 'teamId',
                select: 'teamName projectDomain hackathonId',
                populate: { path: 'hackathonId', select: 'name' },
            })
            .populate('inviterId', 'name')
            .sort({ createdAt: -1 })
            .lean();

        res.json(invites.map(inv => ({
            status: inv.status === 'sent' ? 'pending' : inv.status,
            rawStatus: inv.status,
            id: inv._id,
            inviteId: inv._id,
            teamId: inv.teamId?._id,
            teamName: inv.teamId?.teamName || 'Unknown',
            hackathon: inv.teamId?.hackathonId?.name || 'Unknown', // Frontend expects 'hackathon' string
            hackathonName: inv.teamId?.hackathonId?.name || 'Unknown',
            projectDomain: inv.teamId?.projectDomain || '',
            invitedBy: inv.inviterId?.name || 'Unknown',
            invitedAt: inv.createdAt, // Frontend might want relative time, but ISO is safer for now
        })));
    } catch (err) {
        logger.error('Invites: Get list error', err);
        next(err);
    }
});

// GET /:teamId/suggestions (mock for now, or simple user search)
router.get('/:teamId/suggestions', auth, async (req, res, next) => {
    try {
        // In a real app, strict filtering based on skills/availability
        // For now, return some random users excluding current team members
        const team = await Team.findById(req.params.teamId);
        const memberIds = team ? team.members.map(m => m.userId) : [];

        const users = await User.find({
            _id: { $nin: [...memberIds, req.userId] }
        }).limit(10).lean();

        res.json(users.map(u => ({
            id: u._id,
            name: u.name,
            skills: (u.skills || []).map(s => ({
                name: s.name || s.skill || 'Skill',
                level: s.level || 'Intermediate',
            })),
            availability: u.hoursPerWeek ? `${u.hoursPerWeek} hours/week` : 'Flexible',
            domain: (u.interests && u.interests[0]) || u.preferredRole || 'General',
        })));
    } catch (err) {
        next(err);
    }
});

// GET /users/:userId/invites - Keep for admin or specific user View
router.get('/users/:userId/invites', auth, async (req, res, next) => {
    logger.info('Invites: Get list by user', { userId: req.params.userId });
    try {
        const invites = await Invite.find({ invitedUserId: req.params.userId })
            .populate({
                path: 'teamId',
                select: 'teamName projectDomain hackathonId',
                populate: { path: 'hackathonId', select: 'name' },
            })
            .populate('inviterId', 'name')
            .sort({ createdAt: -1 })
            .lean();

        res.json(invites.map(inv => ({
            status: inv.status === 'sent' ? 'pending' : inv.status,
            rawStatus: inv.status,
            id: inv._id,
            inviteId: inv._id,
            teamId: inv.teamId?._id,
            teamName: inv.teamId?.teamName || 'Unknown',
            hackathonName: inv.teamId?.hackathonId?.name || 'Unknown',
            projectDomain: inv.teamId?.projectDomain || '',
            invitedBy: inv.inviterId?.name || 'Unknown',
            invitedAt: inv.createdAt,
        })));
    } catch (err) {
        logger.error('Invites: Get list error', err);
        next(err);
    }
});

// POST /invites/:inviteId/accept
router.post('/:inviteId/accept', auth, async (req, res, next) => {
    logger.info('Invites: Accept attempt', { userId: req.userId, inviteId: req.params.inviteId });
    try {
        const invite = await Invite.findById(req.params.inviteId);
        if (!invite) {
            return res.status(404).json({ error: 'Invite not found' });
        }

        if (invite.invitedUserId.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'You can only respond to your own invites' });
        }

        if (invite.status !== 'sent') {
            return res.status(400).json({ error: 'Invite has already been responded to' });
        }

        const team = await Team.findById(invite.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        // Check team capacity
        if (team.members.length >= team.maxMembers) {
            return res.status(400).json({ error: 'Team is full' });
        }

        invite.status = 'accepted';
        await invite.save();

        // Add user to team
        team.members.push({ userId: req.userId, role: 'Member' });
        await team.save();

        // Notify inviter
        await createNotification(
            invite.inviterId,
            'invite',
            `${req.user.name} accepted your invite to team "${team.teamName}"`
        );

        logger.info('Invites: Accepted', { inviteId: invite._id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Invites: Accept error', err);
        next(err);
    }
});

// POST /invites/:inviteId/decline
router.post('/:inviteId/decline', auth, async (req, res, next) => {
    logger.info('Invites: Decline attempt', { userId: req.userId, inviteId: req.params.inviteId });
    try {
        const invite = await Invite.findById(req.params.inviteId);
        if (!invite) {
            return res.status(404).json({ error: 'Invite not found' });
        }

        if (invite.invitedUserId.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'You can only respond to your own invites' });
        }

        if (invite.status !== 'sent') {
            return res.status(400).json({ error: 'Invite has already been responded to' });
        }

        invite.status = 'declined';
        await invite.save();

        logger.info('Invites: Declined', { inviteId: invite._id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Invites: Decline error', err);
        next(err);
    }
});

module.exports = router;
