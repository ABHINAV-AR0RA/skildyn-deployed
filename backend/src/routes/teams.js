const express = require('express');
const auth = require('../middleware/auth');
const Team = require('../models/Team');
const Hackathon = require('../models/Hackathon');
const logger = require('../utils/logger');

const router = express.Router();

// GET /teams (user's teams)
router.get('/', auth, async (req, res, next) => {
    logger.info('Teams: Get list', { userId: req.userId });
    try {
        const teams = await Team.find({ 'members.userId': req.userId })
            .populate('hackathonId', 'name domain deadline')
            .populate('members.userId', 'name profilePhotoUrl')
            .lean();

        res.json(teams.map(t => ({
            id: t._id,
            teamId: t._id,
            name: t.teamName,
            teamName: t.teamName,
            hackathonId: t.hackathonId?._id,
            hackathon: t.hackathonId?.name || 'Unknown',
            hackathonName: t.hackathonId?.name || 'Unknown',
            projectDomain: t.projectDomain,
            projectIdea: t.projectIdea,
            memberCount: t.members.length,
            maxMembers: t.maxMembers,
            members: t.members.map(m => ({
                userId: m.userId?._id,
                name: m.userId?.name || 'Unknown',
                role: m.role,
                photoUrl: m.userId?.profilePhotoUrl || '',
            })),
            requiredSkills: t.requiredSkills,
            isLeader: t.createdBy.toString() === req.userId.toString(),
            userRoleInTeam: t.members.find(m => m.userId?._id?.toString() === req.userId.toString())?.role || 'Member',
        })));
    } catch (err) {
        logger.error('Teams: Get list error', err);
        next(err);
    }
});

// GET /teams/:teamId
router.get('/:teamId', auth, async (req, res, next) => {
    logger.info('Teams: Get detail', { userId: req.userId, teamId: req.params.teamId });
    try {
        const team = await Team.findById(req.params.teamId)
            .populate('hackathonId', 'name domain deadline mode')
            .populate('members.userId', 'name profilePhotoUrl skills')
            .populate('createdBy', 'name')
            .lean();

        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        const isLeader = team.createdBy._id.toString() === req.userId.toString();
        const isMember = team.members.some(m =>
            m.userId?._id.toString() === req.userId.toString()
        );

        res.json({
            id: team._id,
            teamId: team._id,
            teamName: team.teamName,
            name: team.teamName, // Frontend often uses name
            hackathonId: team.hackathonId?._id, // Keep for compat
            hackathon: {
                id: team.hackathonId?._id,
                name: team.hackathonId?.name,
                deadline: team.hackathonId?.deadline,
                mode: team.hackathonId?.mode,
                domain: team.hackathonId?.domain
            },
            domain: team.projectDomain,
            projectDomain: team.projectDomain,
            projectIdea: team.projectIdea,
            requiredSkills: team.requiredSkills.map(s => ({
                skill: s.skill,
                level: s.minLevel || s.level || 'Intermediate',
                filled: s.filled
            })),
            maxMembers: team.maxMembers,
            members: team.members.map(m => ({
                id: m.userId?._id,
                userId: m.userId?._id,
                name: m.userId?.name || 'Unknown',
                role: m.role,
                photoUrl: m.userId?.profilePhotoUrl || '',
                skills: m.userId?.skills?.map(s => s.name) || [],
                initials: (m.userId?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
            })),
            isLeader,
            isMember,
            createdAt: team.createdAt
        });
    } catch (err) {
        logger.error('Teams: Get detail error', err);
        next(err);
    }
});

// POST /teams (create team)
router.post('/', auth, async (req, res, next) => {
    const teamName = (req.body.teamName || req.body.name || '').trim();
    const projectDomain = (req.body.projectDomain || req.body.domain || '').trim();
    logger.info('Teams: Create attempt', { userId: req.userId, teamName });
    try {
        const { hackathonId, projectIdea, maxMembers } = req.body;
        const requiredSkillsInput = Array.isArray(req.body.requiredSkills) ? req.body.requiredSkills : [];
        const maxMembersNum = Number(maxMembers);

        const normalizedRequiredSkills = requiredSkillsInput
            .map(s => ({
                skill: s.skill || s.name || '',
                minLevel: s.minLevel || s.level || 'Intermediate',
                filled: Boolean(s.filled),
            }))
            .filter(s => s.skill);

        if (!hackathonId || !teamName || !projectDomain) {
            return res.status(400).json({ error: 'hackathonId, teamName, and projectDomain are required' });
        }

        const hackathon = await Hackathon.findById(hackathonId);
        if (!hackathon) {
            return res.status(404).json({ error: 'Hackathon not found' });
        }

        const team = await Team.create({
            teamName,
            hackathonId,
            projectDomain,
            projectIdea: projectIdea || '',
            requiredSkills: normalizedRequiredSkills,
            maxMembers: Number.isFinite(maxMembersNum) && maxMembersNum > 0 ? maxMembersNum : 5,
            members: [{ userId: req.userId, role: 'Leader' }],
            createdBy: req.userId,
        });

        logger.info('Teams: Created successfully', { teamId: team._id });
        res.status(201).json({
            id: team._id,
            teamId: team._id,
            name: team.teamName,
            teamName: team.teamName,
        });
    } catch (err) {
        logger.error('Teams: Create error', err);
        next(err);
    }
});

// POST /teams/:teamId/remove-member
router.post('/:teamId/remove-member', auth, async (req, res, next) => {
    logger.info('Teams: Remove member', { userId: req.userId, teamId: req.params.teamId, targetUser: req.body.userId });
    try {
        const { userId } = req.body;
        const team = await Team.findById(req.params.teamId);

        if (!team) {
            return res.status(404).json({ error: 'Team not found' });
        }

        // Only team leader or admin can remove members
        const isLeader = team.createdBy.toString() === req.userId.toString();
        const isAdmin = req.user.role === 'admin';
        if (!isLeader && !isAdmin) {
            logger.warn('Teams: Remove member unauthorized', { userId: req.userId });
            return res.status(403).json({ error: 'Only team leader or admin can remove members' });
        }

        team.members = team.members.filter(m => m.userId.toString() !== userId);
        await team.save();

        logger.info('Teams: Member removed', { teamId: team._id, removedUserId: userId });
        res.json({ success: true });
    } catch (err) {
        logger.error('Teams: Remove member error', err);
        next(err);
    }
});

module.exports = router;
