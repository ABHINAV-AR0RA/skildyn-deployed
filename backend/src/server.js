const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const config = require('./config/env');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter, authLimiter } = require('./middleware/rateLimiter');
const logger = require('./utils/logger');
const requestLogger = require('./middleware/requestLogger');

// Routes
const authRoutes = require('./routes/auth');
const onboardingRoutes = require('./routes/onboarding');
const userRoutes = require('./routes/users');
const dashboardRoutes = require('./routes/dashboard');
const hackathonRoutes = require('./routes/hackathons');
const teamRoutes = require('./routes/teams');
const applicationRoutes = require('./routes/applications');
const inviteRoutes = require('./routes/invites');
const aiRoutes = require('./routes/ai');
const eventRoutes = require('./routes/events');
const adminRoutes = require('./routes/admin');
const notificationRoutes = require('./routes/notifications');
const projectRoutes = require('./routes/projects');

const app = express();

// Trust Render / reverse-proxy headers (required for express-rate-limit)
app.set('trust proxy', 1);

// Connect to MongoDB
logger.info('Attempting to connect to MongoDB...');
connectDB().then(() => {
    logger.info('MongoDB connected successfully.');
}).catch(err => {
    logger.error('MongoDB connection failed', err);
});

const allowedOrigins = (config.FRONTEND_URL || '')
    .split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean);

// Global middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
    origin: (origin, callback) => {
        logger.debug(`CORS Check: Origin=${origin}`);
        // Allow requests with no origin (like mobile apps, health checks, or curl requests)
        if (!origin) return callback(null, true);
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (
            allowedOrigins.includes(normalizedOrigin) ||
            normalizedOrigin.startsWith('http://localhost') ||
            normalizedOrigin.startsWith('http://127.0.0.1')
        ) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
}));
app.use(requestLogger); // Custom request logger
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/', authLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/hackathons', hackathonRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/invites', inviteRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/projects', projectRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const PORT = config.PORT;
app.listen(PORT, () => {
    console.log(`SkilDyn backend running on port ${PORT}`);
    console.log(`API: http://localhost:${PORT}/api`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
});
