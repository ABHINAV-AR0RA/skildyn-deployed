const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');

// Like auth middleware, but doesn't reject if no token is present.
// Sets req.user and req.userId if a valid token exists, otherwise continues.
const optionalAuth = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith('Bearer ')) {
            return next();
        }

        const token = header.split(' ')[1];
        const decoded = jwt.verify(token, config.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (user) {
            req.user = user;
            req.userId = user._id;
        }
    } catch {
        // Invalid/expired token — continue as unauthenticated
    }
    next();
};

module.exports = optionalAuth;
