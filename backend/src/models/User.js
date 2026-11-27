const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    googleId: { type: String },
    name: { type: String, default: '' },
    profilePhotoUrl: { type: String, default: '' },
    course: { type: String, default: '' },
    year: { type: String, default: '' },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    skills: [{ name: String, level: String }],
    interests: [String],
    hoursPerWeek: { type: Number, default: 0 },
    preferredRole: { type: String, default: '' },
    preferredRoleText: { type: String, default: '' },
    projects: [{ name: String, link: String }], // Frontend uses 'link'
    certifications: [{ name: String, verificationLink: String }], // Frontend uses 'verificationLink'
    linkedinUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    aiSummary: { type: String, default: '' },
    savedHackathons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hackathon' }],
    onboardingCompleted: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.methods.toProfile = function () {
    const normalizedName = this.name?.trim() || this.email?.split('@')?.[0] || 'User';
    return {
        userId: this._id,
        id: this._id, // Standard alias
        name: normalizedName,
        profilePhotoUrl: this.profilePhotoUrl,
        photoUrl: this.profilePhotoUrl,
        course: this.course,
        year: this.year,
        skills: this.skills,
        interests: this.interests,
        availability: `${this.hoursPerWeek} hours/week`,
        hoursPerWeek: this.hoursPerWeek,
        preferredRole: this.preferredRole,
        preferredRoleText: this.preferredRoleText,
        projects: this.projects,
        certifications: this.certifications,
        linkedinUrl: this.linkedinUrl,
        linkedIn: this.linkedinUrl, // Frontend alias
        githubUrl: this.githubUrl,
        github: this.githubUrl, // Frontend alias
        aiSummary: this.aiSummary,
        role: this.role,
        onboardingCompleted: this.onboardingCompleted,
    };
};

module.exports = mongoose.model('User', userSchema);
