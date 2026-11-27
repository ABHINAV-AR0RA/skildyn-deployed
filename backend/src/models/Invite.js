const mongoose = require('mongoose');

const inviteSchema = new mongoose.Schema({
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    inviterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    invitedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['sent', 'accepted', 'declined'], default: 'sent' },
}, { timestamps: true });

module.exports = mongoose.model('Invite', inviteSchema);
