const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const Project = require('../models/Project');
const ProjectPitch = require('../models/ProjectPitch');
const { createNotification } = require('../services/notificationService');
const logger = require('../utils/logger');

const router = express.Router();

// GET /projects — public, list all projects
router.get('/', async (req, res, next) => {
    logger.info('Projects: Get list (public)');
    try {
        const projects = await Project.find()
            .populate('createdBy', 'name profilePhotoUrl')
            .populate('members.userId', 'name profilePhotoUrl')
            .sort({ createdAt: -1 })
            .lean();

        res.json(projects.map(p => ({
            id: p._id,
            title: p.title,
            description: p.description,
            domain: p.domain,
            repoLink: p.repoLink,
            liveLink: p.liveLink,
            requiredSkills: p.requiredSkills,
            memberCount: p.members.length,
            maxMembers: p.maxMembers,
            status: p.status,
            createdBy: {
                id: p.createdBy?._id,
                name: p.createdBy?.name || 'Unknown',
                photoUrl: p.createdBy?.profilePhotoUrl || '',
            },
            createdAt: p.createdAt,
        })));
    } catch (err) {
        logger.error('Projects: Get list error', err);
        next(err);
    }
});

// GET /projects/my — auth required, user's own projects
router.get('/my', auth, async (req, res, next) => {
    logger.info('Projects: Get my projects', { userId: req.userId });
    try {
        const projects = await Project.find({
            $or: [
                { createdBy: req.userId },
                { 'members.userId': req.userId },
            ],
        })
            .populate('createdBy', 'name profilePhotoUrl')
            .populate('members.userId', 'name profilePhotoUrl')
            .sort({ createdAt: -1 })
            .lean();

        res.json(projects.map(p => ({
            id: p._id,
            title: p.title,
            description: p.description,
            domain: p.domain,
            repoLink: p.repoLink,
            liveLink: p.liveLink,
            requiredSkills: p.requiredSkills,
            memberCount: p.members.length,
            maxMembers: p.maxMembers,
            status: p.status,
            isOwner: p.createdBy?._id?.toString() === req.userId.toString(),
            members: p.members.map(m => ({
                userId: m.userId?._id,
                name: m.userId?.name || 'Unknown',
                role: m.role,
                photoUrl: m.userId?.profilePhotoUrl || '',
            })),
            createdBy: {
                id: p.createdBy?._id,
                name: p.createdBy?.name || 'Unknown',
                photoUrl: p.createdBy?.profilePhotoUrl || '',
            },
            createdAt: p.createdAt,
        })));
    } catch (err) {
        logger.error('Projects: Get my projects error', err);
        next(err);
    }
});

// GET /projects/:id — public, single project detail
router.get('/:id', async (req, res, next) => {
    logger.info('Projects: Get detail (public)', { projectId: req.params.id });
    try {
        const project = await Project.findById(req.params.id)
            .populate('createdBy', 'name profilePhotoUrl skills')
            .populate('members.userId', 'name profilePhotoUrl skills')
            .lean();

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({
            id: project._id,
            title: project.title,
            description: project.description,
            domain: project.domain,
            repoLink: project.repoLink,
            liveLink: project.liveLink,
            requiredSkills: project.requiredSkills.map(s => ({
                skill: s.skill,
                level: s.minLevel || 'Intermediate',
            })),
            maxMembers: project.maxMembers,
            status: project.status,
            members: project.members.map(m => ({
                id: m.userId?._id,
                userId: m.userId?._id,
                name: m.userId?.name || 'Unknown',
                role: m.role,
                photoUrl: m.userId?.profilePhotoUrl || '',
                skills: m.userId?.skills?.map(s => s.name) || [],
                initials: (m.userId?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
            })),
            createdBy: {
                id: project.createdBy?._id,
                name: project.createdBy?.name || 'Unknown',
                photoUrl: project.createdBy?.profilePhotoUrl || '',
            },
            createdAt: project.createdAt,
        });
    } catch (err) {
        logger.error('Projects: Get detail error', err);
        next(err);
    }
});

// POST /projects — auth required, create project
router.post('/', auth, async (req, res, next) => {
    logger.info('Projects: Create attempt', { userId: req.userId });
    try {
        const title = (req.body.title || '').trim();
        const description = (req.body.description || '').trim();
        const domain = (req.body.domain || '').trim();

        if (!title || !description || !domain) {
            return res.status(400).json({ error: 'title, description, and domain are required' });
        }

        const requiredSkillsInput = Array.isArray(req.body.requiredSkills) ? req.body.requiredSkills : [];
        const normalizedSkills = requiredSkillsInput
            .map(s => ({
                skill: s.skill || s.name || '',
                minLevel: s.minLevel || s.level || 'Intermediate',
            }))
            .filter(s => s.skill);

        const maxMembersNum = Number(req.body.maxMembers);

        const project = await Project.create({
            title,
            description,
            domain,
            repoLink: req.body.repoLink || '',
            liveLink: req.body.liveLink || '',
            requiredSkills: normalizedSkills,
            maxMembers: Number.isFinite(maxMembersNum) && maxMembersNum > 0 ? maxMembersNum : 5,
            members: [{ userId: req.userId, role: 'Owner' }],
            createdBy: req.userId,
        });

        logger.info('Projects: Created successfully', { projectId: project._id });
        res.status(201).json({
            id: project._id,
            title: project.title,
        });
    } catch (err) {
        logger.error('Projects: Create error', err);
        next(err);
    }
});

// POST /projects/:id/pitch — auth required, pitch in to a project (with optional resume)
router.post('/:id/pitch', auth, upload.single('resume'), async (req, res, next) => {
    logger.info('Projects: Pitch attempt', { userId: req.userId, projectId: req.params.id });
    try {
        const message = (req.body.message || '').trim();
        if (!message) {
            return res.status(400).json({ error: 'A pitch message is required' });
        }

        const resumeUrl = req.file ? `/uploads/${req.file.filename}` : '';

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project.status !== 'open') {
            return res.status(400).json({ error: 'This project is not accepting new contributors' });
        }

        // Check if already pitched
        const existing = await ProjectPitch.findOne({
            projectId: req.params.id,
            userId: req.userId,
        });
        if (existing) {
            return res.status(409).json({ error: 'You have already pitched to this project' });
        }

        // Check if already a member
        const isMember = project.members.some(m => m.userId.toString() === req.userId.toString());
        if (isMember) {
            return res.status(409).json({ error: 'You are already a member of this project' });
        }

        const pitch = await ProjectPitch.create({
            projectId: req.params.id,
            userId: req.userId,
            message,
            resumeUrl,
        });

        // Notify project owner
        await createNotification(
            project.createdBy,
            'application',
            `New pitch received for your project "${project.title}"`
        );

        logger.info('Projects: Pitch created', { pitchId: pitch._id });
        res.status(201).json({
            id: pitch._id,
            status: pitch.status,
        });
    } catch (err) {
        logger.error('Projects: Pitch error', err);
        next(err);
    }
});

// GET /projects/:id/pitches — auth required, project owner sees pitches
router.get('/:id/pitches', auth, async (req, res, next) => {
    logger.info('Projects: Get pitches', { userId: req.userId, projectId: req.params.id });
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only the project owner can view pitches' });
        }

        const pitches = await ProjectPitch.find({ projectId: req.params.id })
            .populate('userId', 'name profilePhotoUrl skills')
            .sort({ createdAt: -1 })
            .lean();

        res.json(pitches.map(p => ({
            id: p._id,
            userId: p.userId?._id,
            name: p.userId?.name || 'Unknown',
            photoUrl: p.userId?.profilePhotoUrl || '',
            skills: p.userId?.skills?.map(s => s.name) || [],
            initials: (p.userId?.name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2),
            message: p.message,
            resumeUrl: p.resumeUrl || '',
            status: p.status,
            pitchedAt: p.createdAt?.toISOString().split('T')[0],
        })));
    } catch (err) {
        logger.error('Projects: Get pitches error', err);
        next(err);
    }
});

// POST /projects/pitches/:pitchId/accept — auth required, accept a pitch
router.post('/pitches/:pitchId/accept', auth, async (req, res, next) => {
    logger.info('Projects: Accept pitch', { userId: req.userId, pitchId: req.params.pitchId });
    try {
        const pitch = await ProjectPitch.findById(req.params.pitchId);
        if (!pitch) {
            return res.status(404).json({ error: 'Pitch not found' });
        }

        const project = await Project.findById(pitch.projectId);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only the project owner can accept pitches' });
        }

        if (project.members.length >= project.maxMembers) {
            return res.status(400).json({ error: 'Project team is full' });
        }

        pitch.status = 'accepted';
        await pitch.save();

        // Add user to project members
        project.members.push({ userId: pitch.userId, role: 'Member' });
        await project.save();

        await createNotification(
            pitch.userId,
            'application',
            `Your pitch to project "${project.title}" has been accepted!`
        );

        logger.info('Projects: Pitch accepted', { pitchId: pitch._id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Projects: Accept pitch error', err);
        next(err);
    }
});

// POST /projects/pitches/:pitchId/reject — auth required, reject a pitch
router.post('/pitches/:pitchId/reject', auth, async (req, res, next) => {
    logger.info('Projects: Reject pitch', { userId: req.userId, pitchId: req.params.pitchId });
    try {
        const pitch = await ProjectPitch.findById(req.params.pitchId);
        if (!pitch) {
            return res.status(404).json({ error: 'Pitch not found' });
        }

        const project = await Project.findById(pitch.projectId);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only the project owner can reject pitches' });
        }

        pitch.status = 'rejected';
        await pitch.save();

        await createNotification(
            pitch.userId,
            'application',
            `Your pitch to project "${project.title}" has been reviewed`
        );

        logger.info('Projects: Pitch rejected', { pitchId: pitch._id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Projects: Reject pitch error', err);
        next(err);
    }
});

// PUT /projects/:id — auth required, update project (owner only)
router.put('/:id', auth, async (req, res, next) => {
    logger.info('Projects: Update attempt', { userId: req.userId, projectId: req.params.id });
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only the project owner can update this project' });
        }

        const allowedFields = ['title', 'description', 'domain', 'repoLink', 'liveLink', 'status', 'maxMembers'];
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        }

        if (Array.isArray(req.body.requiredSkills)) {
            project.requiredSkills = req.body.requiredSkills
                .map(s => ({ skill: s.skill || s.name || '', minLevel: s.minLevel || s.level || 'Intermediate' }))
                .filter(s => s.skill);
        }

        await project.save();

        logger.info('Projects: Updated', { projectId: project._id });
        res.json({ success: true, id: project._id });
    } catch (err) {
        logger.error('Projects: Update error', err);
        next(err);
    }
});

// DELETE /projects/:id — auth required, delete project (owner only)
router.delete('/:id', auth, async (req, res, next) => {
    logger.info('Projects: Delete attempt', { userId: req.userId, projectId: req.params.id });
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project.createdBy.toString() !== req.userId.toString()) {
            return res.status(403).json({ error: 'Only the project owner can delete this project' });
        }

        await Project.findByIdAndDelete(req.params.id);
        await ProjectPitch.deleteMany({ projectId: req.params.id });

        logger.info('Projects: Deleted', { projectId: req.params.id });
        res.json({ success: true });
    } catch (err) {
        logger.error('Projects: Delete error', err);
        next(err);
    }
});

module.exports = router;
