const Notification = require('../models/Notification');

/**
 * Create a notification for a user.
 * @param {string} userId - The recipient user ID
 * @param {string} type - 'invite' | 'application' | 'event'
 * @param {string} message - Notification message
 */
async function createNotification(userId, type, message) {
    try {
        await Notification.create({ userId, type, message });
    } catch (err) {
        console.error('Failed to create notification:', err.message);
    }
}

module.exports = { createNotification };
