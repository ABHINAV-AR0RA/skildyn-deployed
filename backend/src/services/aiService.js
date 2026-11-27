const config = require('../config/env');

/**
 * Calls DeepSeek via OpenRouter to generate AI summaries.
 */
async function callAI(systemPrompt, userPrompt) {
    const apiKey = config.OPENROUTER_API_KEY;
    if (!apiKey) {
        console.warn('OPENROUTER_API_KEY not set — returning placeholder AI summary');
        return 'AI summary unavailable (API key not configured).';
    }

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': config.FRONTEND_URL,
                'X-Title': 'SkilDyn',
            },
            body: JSON.stringify({
                model: 'deepseek/deepseek-chat',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt },
                ],
                max_tokens: 500,
                temperature: 0.7,
            }),
        });

        const data = await response.json();
        if (data.choices && data.choices[0]) {
            return data.choices[0].message.content.trim();
        }
        console.error('AI response error:', data);
        return 'AI summary could not be generated at this time.';
    } catch (err) {
        console.error('AI service error:', err.message);
        return 'AI summary could not be generated at this time.';
    }
}

/**
 * Analyze a team application's raw text and produce an AI summary.
 * Must include: skills mentioned, commitment level, collaboration style.
 * Must NOT: score, rank, or accept/reject users.
 */
async function analyzeApplication(rawText) {
    const systemPrompt = `You are a helpful team-matching assistant for a hackathon platform called SkilDyn.
Analyze the applicant's text and provide a concise summary (3-5 sentences).
Your summary MUST include:
- Skills mentioned by the applicant
- Their commitment level (hours/week, dedication level)
- Their collaboration style (team player, leader, independent, etc.)

You MUST NOT:
- Score or rank the applicant
- Accept or reject the applicant
- Make judgments about whether they should be accepted

Be neutral, factual, and helpful.`;

    return callAI(systemPrompt, `Applicant's text: "${rawText}"`);
}

/**
 * Summarize a user's profile for team leads to review.
 */
async function summarizeProfile(user) {
    const systemPrompt = `You are a helpful profile summarizer for SkilDyn, a hackathon team-building platform.
Write a concise, well-structured summary of the user's profile in 3-5 sentences as a single paragraph.
Cover their key skills, collaboration style based on their preferred role, and their availability/commitment level.

Important rules:
- Return ONLY the plain text paragraph, no JSON, no bullet points, no headings.
- Be professional and neutral.
- Do not score or rank the user.`;

    const profileText = `
Name: ${user.name}
Skills: ${user.skills.map(s => `${s.name} (${s.level})`).join(', ')}
Interests: ${user.interests.join(', ')}
Availability: ${user.hoursPerWeek} hours/week
Preferred Role: ${user.preferredRole}
Projects: ${user.projects.map(p => p.name).join(', ')}
Certifications: ${user.certifications.map(c => c.name).join(', ')}`;

    const result = await callAI(systemPrompt, profileText);

    return { summary: result };
}

module.exports = { analyzeApplication, summarizeProfile };
