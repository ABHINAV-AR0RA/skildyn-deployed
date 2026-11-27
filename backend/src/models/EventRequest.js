const mongoose = require('mongoose');

const eventRequestSchema = new mongoose.Schema({
    eventName: { type: String, required: true },
    organizer: { type: String, required: true },
    email: { type: String, required: true },
    domain: { type: String, required: true },
    date: { type: Date, required: true },
    deadline: { type: Date, required: true },
    description: { type: String, default: '' },
    prizes: [String],
    requirements: [String],
    location: { type: String, default: '' },
    mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Offline' },
    proofFileUrl: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('EventRequest', eventRequestSchema);
