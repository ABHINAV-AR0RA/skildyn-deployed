const express = require('express');
const auth = require('../middleware/auth');
const Notification = require('../models/Notification');
const logger = require('../utils/logger');

const router = express.Router();

// GET /notifications
router.get('/', auth, async (req, res, next) => {
    logger.info('Notifications: Get list', { userId: req.userId });
    try {
        const notifications = await Notification.find({ userId: req.userId })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        res.json(notifications.map(n => ({
            id: n._id,
            type: n.type === 'event' ? 'approval' : n.type,
            message: n.message,
            time: n.createdAt,
            read: n.isRead,
        })));
    } catch (err) {
        logger.error('Notifications: Get list error', err);
        next(err);
    }
});

// PUT /notifications/:id/read
router.put('/:id/read', auth, async (req, res, next) => {
    logger.info('Notifications: Mark read', { userId: req.userId, notificationId: req.params.id });
    try {
        await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
        res.json({ success: true });
    } catch (err) {
        logger.error('Notifications: Mark read error', err);
        next(err);
    }
});

module.exports = router;
