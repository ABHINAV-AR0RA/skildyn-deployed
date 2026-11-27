const mongoose = require('mongoose');

const hackathonSchema = new mongoose.Schema({
    name: { type: String, required: true },
    organizer: { type: String, required: true },
    domain: { type: String, required: true },
    deadline: { type: Date, required: true },
    mode: { type: String, enum: ['Online', 'Offline', 'Hybrid'], default: 'Online' },
    location: { type: String, default: '' },
    description: { type: String, default: '' },
    prizes: [String],
    requirements: [String],
    status: { type: String, enum: ['active', 'upcoming', 'completed'], default: 'active' },
    fromEventRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'EventRequest' },
}, { timestamps: true });

module.exports = mongoose.model('Hackathon', hackathonSchema);
