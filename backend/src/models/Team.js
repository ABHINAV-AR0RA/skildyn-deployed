const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
    teamName: { type: String, required: true },
    hackathonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hackathon', required: true },
    projectDomain: { type: String, required: true },
    projectIdea: { type: String, default: '' },
    requiredSkills: [{
        skill: String,
        minLevel: String,
        filled: { type: Boolean, default: false },
    }],
    members: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, default: 'Member' },
    }],
    maxMembers: { type: Number, default: 5 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Team', teamSchema);
