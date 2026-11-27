const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const EventRequest = require('../models/EventRequest');
const logger = require('../utils/logger');

const router = express.Router();

// POST /events/request
router.post('/request', auth, upload.single('proofFile'), async (req, res, next) => {
    logger.info('Events: Create request', { userId: req.userId, eventName: req.body.eventName });
    try {
        const { eventName, organizer, email, domain, date, deadline, description, location, mode } = req.body;

        // Parse prizes and requirements from comma-separated strings or JSON arrays
        let prizes = [];
        if (req.body.prizes) {
            try { prizes = JSON.parse(req.body.prizes); } catch { prizes = req.body.prizes.split(',').map(s => s.trim()).filter(Boolean); }
        }
        let requirements = [];
        if (req.body.requirements) {
            try { requirements = JSON.parse(req.body.requirements); } catch { requirements = req.body.requirements.split(',').map(s => s.trim()).filter(Boolean); }
        }

        if (!eventName || !organizer || !email || !domain || !date || !deadline) {
            return res.status(400).json({ error: 'All required fields must be provided' });
        }

        const proofFileUrl = req.file ? `/uploads/${req.file.filename}` : '';

        const eventRequest = await EventRequest.create({
            eventName,
            organizer,
            email,
            domain,
            date: new Date(date),
            deadline: new Date(deadline),
            description: description || '',
            prizes,
            requirements,
            location: location || '',
            mode: mode || 'Offline',
            proofFileUrl,
            submittedBy: req.userId,
        });

        logger.info('Events: Request created', { requestId: eventRequest._id });
        res.status(201).json({
            requestId: eventRequest._id,
            status: eventRequest.status,
        });
    } catch (err) {
        logger.error('Events: Create request error', err);
        next(err);
    }
});

// GET /events/requests/:requestId
router.get('/requests/:requestId', auth, async (req, res, next) => {
    logger.info('Events: Get request', { userId: req.userId, requestId: req.params.requestId });
    try {
        const eventRequest = await EventRequest.findById(req.params.requestId).lean();
        if (!eventRequest) {
            return res.status(404).json({ error: 'Event request not found' });
        }

        res.json({
            requestId: eventRequest._id,
            status: eventRequest.status,
        });
    } catch (err) {
        logger.error('Events: Get request error', err);
        next(err);
    }
});

module.exports = router;
