const express = require('express');
const auth = require('../middleware/auth');
const adminGuard = require('../middleware/admin');
const EventRequest = require('../models/EventRequest');
const Hackathon = require('../models/Hackathon');
const Team = require('../models/Team');
const User = require('../models/User');
const Application = require('../models/Application');
const Invite = require('../models/Invite');
const { createNotification } = require('../services/notificationService');
const logger = require('../utils/logger');

const router = express.Router();

// All admin routes require auth + admin role
router.use(auth, adminGuard);

// GET /admin/event-requests
router.get('/event-requests', async (req, res, next) => {
    logger.info('Admin: Get event requests', { userId: req.userId });
    try {
        const requests = await EventRequest.find()
            .sort({ createdAt: -1 })
            .lean();

        res.json(requests.map(r => ({
            requestId: r._id,
            eventName: r.eventName,
            organizer: r.organizer,
            email: r.email,
            domain: r.domain,
            date: r.date,
            eventDate: r.date, // Frontend expects eventDate
            deadline: r.deadline,
            description: r.description,
            prizes: r.prizes || [],
            requirements: r.requirements || [],
            location: r.location || '',
            mode: r.mode || 'Offline',
            proofFile: r.proofFileUrl,
            status: r.status,
            submittedAt: r.createdAt,
        })));
    } catch (err) {
        logger.error('Admin: Get event requests error', err);
        next(err);
    }
});

// POST /admin/event-requests/:requestId/approve
router.post('/event-requests/:requestId/approve', async (req, res, next) => {
    logger.info('Admin: Approve event', { userId: req.userId, requestId: req.params.requestId });
    try {
        const eventRequest = await EventRequest.findById(req.params.requestId);
        if (!eventRequest) {
            return res.status(404).json({ error: 'Event request not found' });
        }

        if (eventRequest.status !== 'pending') {
            return res.status(400).json({ error: 'Event request has already been processed' });
        }

        eventRequest.status = 'approved';
        await eventRequest.save();

        // Create hackathon from approved event
        const hackathon = await Hackathon.create({
            name: eventRequest.eventName,
            organizer: eventRequest.organizer,
            domain: eventRequest.domain,
            deadline: eventRequest.deadline,
            mode: eventRequest.mode || 'Offline',
            location: eventRequest.location || '',
            description: eventRequest.description,
            prizes: eventRequest.prizes || [],
            requirements: eventRequest.requirements || [],
            status: 'active',
            fromEventRequest: eventRequest._id,
        });

        // Notify submitter
        await createNotification(
            eventRequest.submittedBy,
            'event',
            `Your event "${eventRequest.eventName}" has been approved!`
        );

        logger.info('Admin: Event approved', { hackathonId: hackathon._id });
        res.json({ success: true, hackathonId: hackathon._id });
    } catch (err) {
        logger.error('Admin: Approve event error', err);
        next(err);
    }
});

// POST /admin/event-requests/:requestId/reject
router.post('/event-requests/:requestId/reject', async (req, res, next) => {
    logger.info('Admin: Reject event', { userId: req.userId, requestId: req.params.requestId });
    try {
        const eventRequest = await EventRequest.findById(req.params.requestId);
        if (!eventRequest) {
            return res.status(404).json({ error: 'Event request not found' });
        }

        if (eventRequest.status !== 'pending') {
            return res.status(400).json({ error: 'Event request has already been processed' });
        }

        eventRequest.status = 'rejected';
        await eventRequest.save();

        // Notify submitter
        await createNotification(
            eventRequest.submittedBy,
            'event',
            `Your event "${eventRequest.eventName}" has been rejected`
        );

        logger.info('Admin: Event rejected', { requestId: req.params.requestId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Admin: Reject event error', err);
        next(err);
    }
});

// DELETE /admin/hackathons/:hackathonId
router.delete('/hackathons/:hackathonId', async (req, res, next) => {
    logger.info('Admin: Delete hackathon', { userId: req.userId, hackathonId: req.params.hackathonId });
    try {
        const hackathon = await Hackathon.findByIdAndDelete(req.params.hackathonId);
        if (!hackathon) {
            return res.status(404).json({ error: 'Hackathon not found' });
        }

        // Clean up related teams, applications, invites
        const teams = await Team.find({ hackathonId: hackathon._id });
        const teamIds = teams.map(t => t._id);
        await Application.deleteMany({ teamId: { $in: teamIds } });
        await Invite.deleteMany({ teamId: { $in: teamIds } });
        await Team.deleteMany({ hackathonId: hackathon._id });

        // Remove from users' saved hackathons
        await User.updateMany(
            { savedHackathons: hackathon._id },
            { $pull: { savedHackathons: hackathon._id } }
        );

        logger.info('Admin: Hackathon deleted', { hackathonId: req.params.hackathonId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Admin: Delete hackathon error', err);
        next(err);
    }
});

// DELETE /admin/teams/:teamId
router.delete('/teams/:teamId', async (req, res, next) => {
    logger.info('Admin: Delete team', { userId: req.userId, teamId: req.params.teamId });
    try {
        const team = await Team.findByIdAndDelete(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        await Application.deleteMany({ teamId: team._id });
        await Invite.deleteMany({ teamId: team._id });

        logger.info('Admin: Team deleted', { teamId: req.params.teamId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Admin: Delete team error', err);
        next(err);
    }
});

// POST /admin/teams/:teamId/remove-user
router.post('/teams/:teamId/remove-user', async (req, res, next) => {
    logger.info('Admin: Remove user from team', { userId: req.userId, teamId: req.params.teamId, targetUser: req.body.userId });
    try {
        const { userId } = req.body;
        const team = await Team.findById(req.params.teamId);
        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        team.members = team.members.filter(m => m.userId.toString() !== userId);
        await team.save();

        logger.info('Admin: User removed from team', { teamId: req.params.teamId, removedUser: userId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Admin: Remove user error', err);
        next(err);
    }
});

// GET /admin/reports
router.get('/reports', async (req, res, next) => {
    logger.info('Admin: Get reports', { userId: req.userId });
    try {
        const [totalUsers, totalTeams, totalHackathons] = await Promise.all([
            User.countDocuments(),
            Team.countDocuments(),
            Hackathon.countDocuments(),
        ]);

        res.json({
            totalUsers,
            totalTeams,
            totalHackathons,
        });
    } catch (err) {
        logger.error('Admin: Get reports error', err);
        next(err);
    }
});

// POST /admin/promote (promote a user to admin)
router.post('/promote', async (req, res, next) => {
    logger.info('Admin: Promote user', { userId: req.userId, targetUser: req.body.userId });
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.role === 'admin') {
            return res.status(400).json({ error: 'User is already an admin' });
        }

        user.role = 'admin';
        await user.save();

        await createNotification(
            userId,
            'event',
            'You have been promoted to Admin!'
        );

        logger.info('Admin: User promoted', { targetUser: userId });
        res.json({ success: true, userId: user._id, role: 'admin' });
    } catch (err) {
        logger.error('Admin: Promote user error', err);
        next(err);
    }
});

// POST /admin/demote (demote an admin back to student)
router.post('/demote', async (req, res, next) => {
    logger.info('Admin: Demote user', { userId: req.userId, targetUser: req.body.userId });
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json({ error: 'userId is required' });
        }

        // Cannot demote yourself
        if (userId === req.userId.toString()) {
            return res.status(400).json({ error: 'You cannot demote yourself' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        if (user.role !== 'admin') {
            return res.status(400).json({ error: 'User is not an admin' });
        }

        user.role = 'student';
        await user.save();

        logger.info('Admin: User demoted', { targetUser: userId });
        res.json({ success: true, userId: user._id, role: 'student' });
    } catch (err) {
        logger.error('Admin: Demote user error', err);
        next(err);
    }
});

// GET /admin/users (list all users for admin management)
router.get('/users', async (req, res, next) => {
    logger.info('Admin: Get users', { userId: req.userId });
    try {
        const users = await User.find()
            .select('_id name email role profilePhotoUrl createdAt')
            .sort({ createdAt: -1 })
            .lean();

        res.json(users.map(u => ({
            userId: u._id,
            name: u.name,
            email: u.email,
            role: u.role,
            photoUrl: u.profilePhotoUrl,
            joinedAt: u.createdAt,
        })));
    } catch (err) {
        logger.error('Admin: Get users error', err);
        next(err);
    }
});

// GET /admin/hackathons
router.get('/hackathons', async (req, res, next) => {
    logger.info('Admin: Get hackathons', { userId: req.userId });
    try {
        const hackathons = await Hackathon.find()
            .sort({ createdAt: -1 })
            .lean();

        // Get team counts per hackathon
        const teamCounts = await Team.aggregate([
            { $group: { _id: '$hackathonId', count: { $sum: 1 }, participants: { $sum: { $size: '$members' } } } }
        ]);

        const countMap = teamCounts.reduce((acc, curr) => {
            acc[curr._id.toString()] = { teams: curr.count, participants: curr.participants };
            return acc;
        }, {});

        res.json(hackathons.map(h => ({
            id: h._id,
            name: h.name,
            organizer: h.organizer,
            domain: h.domain,
            date: new Date(h.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            teams: countMap[h._id.toString()]?.teams || 0,
            participants: countMap[h._id.toString()]?.participants || 0,
            status: h.status,
        })));
    } catch (err) {
        logger.error('Admin: Get hackathons error', err);
        next(err);
    }
});

// GET /admin/teams
router.get('/teams', async (req, res, next) => {
    logger.info('Admin: Get teams', { userId: req.userId });
    try {
        const teams = await Team.find()
            .populate('hackathonId', 'name')
            .lean();

        res.json(teams.map(t => ({
            id: t._id,
            name: t.teamName,
            hackathon: t.hackathonId?.name || 'Unknown',
            members: t.members.length,
            domain: t.projectDomain,
            status: t.members.length >= t.maxMembers ? 'complete' : 'recruiting',
        })));
    } catch (err) {
        logger.error('Admin: Get teams error', err);
        next(err);
    }
});

module.exports = router;
