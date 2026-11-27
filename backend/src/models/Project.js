const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    domain: { type: String, required: true },
    repoLink: { type: String, default: '' },
    liveLink: { type: String, default: '' },
    requiredSkills: [{
        skill: String,
        minLevel: String,
    }],
    members: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, default: 'Member' },
    }],
    maxMembers: { type: Number, default: 5 },
    status: { type: String, enum: ['open', 'in_progress', 'completed'], default: 'open' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Project', projectSchema);
