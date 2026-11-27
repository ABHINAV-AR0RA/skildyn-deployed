const mongoose = require('mongoose');
const dns = require('dns');
const config = require('./env');

const connectDB = async () => {
    const MAX_RETRIES = 3;
    const RETRY_DELAY_MS = 3000;

    // On Windows/Node, c-ares may default to loopback (127.0.0.1), causing
    // mongodb+srv:// SRV lookups to fail with querySrv ECONNREFUSED.
    const currentDns = dns.getServers();
    if (
        config.MONGO_URI?.startsWith('mongodb+srv://') &&
        currentDns.every((ip) => ip === '127.0.0.1' || ip === '::1')
    ) {
        dns.setServers(['1.1.1.1', '8.8.8.8']);
    }

    let lastError;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            const conn = await mongoose.connect(config.MONGO_URI, {
                serverSelectionTimeoutMS: 10000,
            });
            console.log(`MongoDB connected: ${conn.connection.host}`);
            return conn;
        } catch (err) {
            lastError = err;
            console.error(`MongoDB connection attempt ${attempt}/${MAX_RETRIES} failed: ${err.message}`);
            if (err.message?.includes('querySrv')) {
                dns.setServers(['1.1.1.1', '8.8.8.8']);
            }
            if (attempt < MAX_RETRIES) {
                console.log(`Retrying in ${RETRY_DELAY_MS / 1000}s...`);
                await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
            } else {
                console.error('All MongoDB connection attempts failed. Please check your MONGO_URI in .env');
            }
        }
    }
    throw lastError;
};

module.exports = connectDB;
