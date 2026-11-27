const logger = require('../utils/logger');

const requestLogger = (req, res, next) => {
    const start = Date.now();

    // Log request details
    logger.info(`Incoming Request: ${req.method} ${req.originalUrl}`, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        params: req.params,
        query: req.query,
        // Avoid logging sensitive body data like passwords
        bodyKeys: Object.keys(req.body || {})
    });

    // Intercept response to log duration and status
    const originalSend = res.send;
    res.send = function (body) {
        const duration = Date.now() - start;
        logger.info(`Response Sent: ${req.method} ${req.originalUrl}`, {
            statusCode: res.statusCode,
            duration: `${duration}ms`
        });
        return originalSend.apply(this, arguments);
    };

    next();
};

module.exports = requestLogger;
