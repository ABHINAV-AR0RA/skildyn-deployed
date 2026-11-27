const express = require('express');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const Hackathon = require('../models/Hackathon');
const User = require('../models/User');
const Team = require('../models/Team');
const logger = require('../utils/logger');

const router = express.Router();

function mapTeamSummary(teamDoc) {
    return {
        id: teamDoc._id,
        teamId: teamDoc._id,
        name: teamDoc.teamName,
        teamName: teamDoc.teamName,
        domain: teamDoc.projectDomain,
        projectDomain: teamDoc.projectDomain,
        description: teamDoc.projectIdea || '',
        projectIdea: teamDoc.projectIdea || '',
        memberCount: teamDoc.members.length,
        maxMembers: teamDoc.maxMembers,
        requiredSkills: (teamDoc.requiredSkills || []).map(s => ({
            skill: s.skill,
            minLevel: s.minLevel || s.level || 'Intermediate',
            level: s.minLevel || s.level || 'Intermediate',
            filled: Boolean(s.filled),
        })),
    };
}

// GET /hackathons
router.get('/', optionalAuth, async (req, res, next) => {
    logger.info('Hackathons: Get list', { userId: req.userId, query: req.query });
    try {
        const { domain, deadline, mode, search } = req.query;
        const filter = {};

        if (domain) filter.domain = { $regex: domain, $options: 'i' };
        if (mode) filter.mode = mode;
        if (deadline) filter.deadline = { $lte: new Date(deadline) };
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { organizer: { $regex: search, $options: 'i' } },
                { domain: { $regex: search, $options: 'i' } },
            ];
        }

        const hackathons = await Hackathon.find(filter)
            .sort({ deadline: 1 })
            .lean();

        logger.info('Hackathons: List retrieved', { count: hackathons.length });
        res.json(hackathons.map(h => ({
            id: h._id,
            hackathonId: h._id,
            name: h.name,
            domain: h.domain,
            deadline: h.deadline,
            organizer: h.organizer,
            mode: h.mode,
        })));
    } catch (err) {
        logger.error('Hackathons: List error', err);
        next(err);
    }
});

// GET /hackathons/saved
router.get('/saved', auth, async (req, res, next) => {
    logger.info('Hackathons: Get saved', { userId: req.userId });
    try {
        const user = await User.findById(req.userId)
            .populate('savedHackathons')
            .lean();

        res.json(user.savedHackathons.map(h => ({
            id: h._id,
            hackathonId: h._id,
            name: h.name,
            domain: h.domain,
            deadline: h.deadline,
            organizer: h.organizer,
            mode: h.mode,
            description: h.description || '',
        })));
    } catch (err) {
        logger.error('Hackathons: Get saved error', err);
        next(err);
    }
});

// GET /hackathons/:hackathonId
router.get('/:hackathonId', optionalAuth, async (req, res, next) => {
    logger.info('Hackathons: Get detail', { userId: req.userId, hackathonId: req.params.hackathonId });
    try {
        const hackathon = await Hackathon.findById(req.params.hackathonId).lean();
        if (!hackathon) {
            return res.status(404).json({ error: 'Hackathon not found' });
        }

        // Get teams for this hackathon
        const teams = await Team.find({ hackathonId: hackathon._id })
            .populate('members.userId', 'name profilePhotoUrl')
            .lean();

        // Check if user saved this hackathon (only if authenticated)
        let isSaved = false;
        if (req.userId) {
            const user = await User.findById(req.userId).lean();
            isSaved = user && user.savedHackathons
                ? user.savedHackathons.some(id => id.toString() === hackathon._id.toString())
                : false;
        }

        res.json({
            id: hackathon._id,
            hackathonId: hackathon._id,
            name: hackathon.name,
            organizer: hackathon.organizer,
            domain: hackathon.domain,
            deadline: hackathon.deadline,
            mode: hackathon.mode,
            location: hackathon.location,
            description: hackathon.description,
            prizes: hackathon.prizes,
            requirements: hackathon.requirements,
            status: hackathon.status,
            saved: isSaved,
            isSaved,
            teams: teams.map(mapTeamSummary),
        });
    } catch (err) {
        logger.error('Hackathons: Get detail error', err);
        next(err);
    }
});

// GET /hackathons/:hackathonId/teams
router.get('/:hackathonId/teams', optionalAuth, async (req, res, next) => {
    logger.info('Hackathons: Get teams', { userId: req.userId, hackathonId: req.params.hackathonId });
    try {
        const hackathon = await Hackathon.findById(req.params.hackathonId).lean();
        if (!hackathon) {
            return res.status(404).json({ error: 'Hackathon not found' });
        }

        const teams = await Team.find({ hackathonId: hackathon._id })
            .populate('members.userId', 'name profilePhotoUrl')
            .lean();

        res.json(teams.map(mapTeamSummary));
    } catch (err) {
        logger.error('Hackathons: Get teams error', err);
        next(err);
    }
});

// POST /hackathons/:hackathonId/save
router.post('/:hackathonId/save', auth, async (req, res, next) => {
    logger.info('Hackathons: Save', { userId: req.userId, hackathonId: req.params.hackathonId });
    try {
        const hackathon = await Hackathon.findById(req.params.hackathonId);
        if (!hackathon) {
            return res.status(404).json({ error: 'Hackathon not found' });
        }

        await User.findByIdAndUpdate(req.userId, {
            $addToSet: { savedHackathons: hackathon._id },
        });

        res.json({ success: true });
    } catch (err) {
        logger.error('Hackathons: Save error', err);
        next(err);
    }
});

// DELETE /hackathons/saved/:hackathonId
router.delete('/saved/:hackathonId', auth, async (req, res, next) => {
    logger.info('Hackathons: Unsave', { userId: req.userId, hackathonId: req.params.hackathonId });
    try {
        await User.findByIdAndUpdate(req.userId, {
            $pull: { savedHackathons: req.params.hackathonId },
        });

        res.json({ success: true });
    } catch (err) {
        logger.error('Hackathons: Unsave error', err);
        next(err);
    }
});


module.exports = router;
