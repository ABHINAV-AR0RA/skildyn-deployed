const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Hackathon = require('../models/Hackathon');
const Team = require('../models/Team');
const Invite = require('../models/Invite');
const logger = require('../utils/logger');

const router = express.Router();

// GET /dashboard
router.get('/', auth, async (req, res, next) => {
    logger.info('Dashboard: Get data', { userId: req.userId });
    try {
        const user = await User.findById(req.userId);

        // User profile for dashboard header
        const userProfile = {
            userId: user._id,
            name: user.name,
            avatarUrl: user.profilePhotoUrl,
            savedHackathonsCount: user.savedHackathons?.length || 0,
        };

        // Recommended hackathons — match by user interests/skills/domain
        let recommendedHackathons = [];
        const userDomains = user.interests.length > 0 ? user.interests : [];
        const userSkillNames = user.skills
            .map(s => s.name?.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
            .filter(Boolean);

        if (userDomains.length > 0 || userSkillNames.length > 0) {
            recommendedHackathons = await Hackathon.find({
                status: { $in: ['active', 'upcoming'] },
                deadline: { $gte: new Date() },
                $or: [
                    { domain: { $in: userDomains } },
                    { domain: { $regex: userSkillNames.join('|'), $options: 'i' } },
                ],
            })
                .sort({ deadline: 1 })
                .limit(5)
                .lean();
        }

        // Fall back to latest hackathons if no recommendations
        if (recommendedHackathons.length === 0) {
            recommendedHackathons = await Hackathon.find({
                status: { $in: ['active', 'upcoming'] },
                deadline: { $gte: new Date() },
            })
                .sort({ deadline: 1 })
                .limit(5)
                .lean();
        }

        recommendedHackathons = recommendedHackathons.map(h => ({
            hackathonId: h._id,
            name: h.name,
            domain: h.domain,
            deadline: h.deadline,
        }));

        // User's teams
        const teams = await Team.find({ 'members.userId': req.userId })
            .populate('hackathonId', 'name')
            .lean();

        const myTeams = teams.map(t => ({
            id: t._id,
            teamId: t._id,
            name: t.teamName,
            teamName: t.teamName,
            hackathon: t.hackathonId?.name || 'Unknown',
            hackathonName: t.hackathonId?.name || 'Unknown',
            role: t.members.find(m => m.userId.toString() === req.userId.toString())?.role || 'Member',
            userRoleInTeam: t.members.find(m => m.userId.toString() === req.userId.toString())?.role || 'Member',
            memberCount: t.members.length,
            maxMembers: t.maxMembers,
        }));

        // Pending invite count
        const teamInvitesCount = await Invite.countDocuments({
            invitedUserId: req.userId,
            status: 'sent',
        });

        logger.info('Dashboard: Data retrieved', {
            userId: req.userId,
            recommendations: recommendedHackathons.length,
            teams: myTeams.length,
            invites: teamInvitesCount
        });

        res.json({
            userProfile,
            recommendedHackathons,
            myTeams,
            teamInvitesCount,
        });
    } catch (err) {
        logger.error('Dashboard: Error', err);
        next(err);
    }
});

module.exports = router;
