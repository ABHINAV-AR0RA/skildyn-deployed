const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('./src/config/env');

const User = require('./src/models/User');
const Hackathon = require('./src/models/Hackathon');
const Team = require('./src/models/Team');
const Project = require('./src/models/Project');

// ─── helpers ──────
const hash = (pw) => bcrypt.hashSync(pw, 12);
const PASSWORD = hash('password123');

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ─── user data ──────
const usersData = [
  {
    email: 'arjun.mehta@muj.manipal.edu',
    name: 'Arjun Mehta',
    course: 'B.Tech CSE',
    year: '3rd Year',
    role: 'admin',
    skills: [
      { name: 'React', level: 'Advanced' },
      { name: 'Node.js', level: 'Advanced' },
      { name: 'TypeScript', level: 'Intermediate' },
      { name: 'MongoDB', level: 'Intermediate' },
    ],
    interests: ['Web Development', 'Open Source', 'Cloud Computing'],
    hoursPerWeek: 20,
    preferredRole: 'Full Stack Developer',
    linkedinUrl: 'https://linkedin.com/in/arjunmehta',
    githubUrl: 'https://github.com/arjunmehta',
    aiSummary: 'Experienced full-stack developer with a strong track record in hackathons. Comfortable leading teams and architecting scalable web applications. Active open-source contributor.',
    onboardingCompleted: true,
  },
  {
    email: 'priya.sharma@gmail.com',
    name: 'Priya Sharma',
    course: 'B.Tech CSE (AI/ML)',
    year: '4th Year',
    role: 'student',
    skills: [
      { name: 'Python', level: 'Advanced' },
      { name: 'TensorFlow', level: 'Advanced' },
      { name: 'PyTorch', level: 'Intermediate' },
      { name: 'Data Analysis', level: 'Advanced' },
      { name: 'SQL', level: 'Intermediate' },
    ],
    interests: ['Artificial Intelligence', 'Healthcare', 'Research'],
    hoursPerWeek: 15,
    preferredRole: 'ML Engineer',
    linkedinUrl: 'https://linkedin.com/in/priyasharma-ml',
    githubUrl: 'https://github.com/priya-ml',
    aiSummary: 'ML enthusiast with published research in medical imaging. Strong foundation in deep learning and data pipelines. Looking for impactful projects in healthcare AI.',
    onboardingCompleted: true,
  },
  {
    email: 'rohan.gupta@outlook.com',
    name: 'Rohan Gupta',
    course: 'B.Tech IT',
    year: '2nd Year',
    role: 'student',
    skills: [
      { name: 'Flutter', level: 'Advanced' },
      { name: 'Dart', level: 'Advanced' },
      { name: 'Firebase', level: 'Intermediate' },
      { name: 'Figma', level: 'Intermediate' },
    ],
    interests: ['Mobile Development', 'UI/UX', 'EdTech'],
    hoursPerWeek: 12,
    preferredRole: 'Mobile Developer',
    linkedinUrl: 'https://linkedin.com/in/rohangupta-dev',
    githubUrl: 'https://github.com/rohan-flutter',
    aiSummary: 'Passionate mobile developer who has shipped 3 apps on the Play Store. Strong design sensibility and fast iteration speed. Eager to learn and grow through hackathons.',
    onboardingCompleted: true,
  },
  {
    email: 'sneha.reddy@gmail.com',
    name: 'Sneha Reddy',
    course: 'B.Tech CSE',
    year: '3rd Year',
    role: 'student',
    skills: [
      { name: 'React', level: 'Intermediate' },
      { name: 'Next.js', level: 'Intermediate' },
      { name: 'Tailwind CSS', level: 'Advanced' },
      { name: 'Figma', level: 'Advanced' },
      { name: 'Framer Motion', level: 'Intermediate' },
    ],
    interests: ['Web Development', 'UI/UX', 'Sustainability'],
    hoursPerWeek: 18,
    preferredRole: 'Frontend Developer',
    linkedinUrl: 'https://linkedin.com/in/snehareddy',
    githubUrl: 'https://github.com/sneha-ui',
    aiSummary: 'Frontend specialist with a keen eye for design. Builds beautiful, accessible interfaces. Active in the design community and regularly participates in UI challenges.',
    onboardingCompleted: true,
  },
  {
    email: 'karthik.nair@muj.manipal.edu',
    name: 'Karthik Nair',
    course: 'B.Tech CSE (Cyber Security)',
    year: '4th Year',
    role: 'admin',
    skills: [
      { name: 'Python', level: 'Advanced' },
      { name: 'Go', level: 'Intermediate' },
      { name: 'Docker', level: 'Advanced' },
      { name: 'AWS', level: 'Intermediate' },
      { name: 'Kubernetes', level: 'Beginner' },
    ],
    interests: ['Cloud Computing', 'DevOps', 'Cyber Security'],
    hoursPerWeek: 16,
    preferredRole: 'Backend / DevOps Engineer',
    linkedinUrl: 'https://linkedin.com/in/karthiknair-sec',
    githubUrl: 'https://github.com/karthik-devops',
    aiSummary: 'Backend-focused engineer with strong DevOps skills. Has deployed production-grade infrastructure for multiple startups. Security-conscious and loves automation.',
    onboardingCompleted: true,
  },
  {
    email: 'ananya.joshi@gmail.com',
    name: 'Ananya Joshi',
    course: 'B.Tech ECE',
    year: '2nd Year',
    role: 'student',
    skills: [
      { name: 'C++', level: 'Advanced' },
      { name: 'Arduino', level: 'Intermediate' },
      { name: 'Python', level: 'Intermediate' },
      { name: 'MATLAB', level: 'Beginner' },
    ],
    interests: ['IoT', 'Embedded Systems', 'Healthcare'],
    hoursPerWeek: 10,
    preferredRole: 'Embedded/IoT Developer',
    linkedinUrl: 'https://linkedin.com/in/ananyajoshi',
    githubUrl: 'https://github.com/ananya-iot',
    aiSummary: 'Hardware-meets-software enthusiast. Built multiple IoT prototypes for smart campus projects. Eager to combine embedded skills with real-world problem solving.',
    onboardingCompleted: true,
  },
  {
    email: 'dev.patel@gmail.com',
    name: 'Dev Patel',
    course: 'B.Tech CSE',
    year: '3rd Year',
    role: 'student',
    skills: [
      { name: 'Java', level: 'Advanced' },
      { name: 'Spring Boot', level: 'Intermediate' },
      { name: 'React', level: 'Intermediate' },
      { name: 'PostgreSQL', level: 'Intermediate' },
      { name: 'Kafka', level: 'Beginner' },
    ],
    interests: ['FinTech', 'Web Development', 'System Design'],
    hoursPerWeek: 14,
    preferredRole: 'Backend Developer',
    linkedinUrl: 'https://linkedin.com/in/devpatel-java',
    githubUrl: 'https://github.com/dev-patel-swe',
    aiSummary: 'Backend developer with an interest in distributed systems and financial technology. Currently building a personal budgeting app. Strong problem-solving skills.',
    onboardingCompleted: true,
  },
  {
    email: 'meera.iyer@outlook.com',
    name: 'Meera Iyer',
    course: 'B.Des (Interaction Design)',
    year: '3rd Year',
    role: 'student',
    skills: [
      { name: 'Figma', level: 'Advanced' },
      { name: 'Adobe XD', level: 'Advanced' },
      { name: 'HTML/CSS', level: 'Intermediate' },
      { name: 'User Research', level: 'Advanced' },
      { name: 'Prototyping', level: 'Advanced' },
    ],
    interests: ['UI/UX', 'Accessibility', 'EdTech'],
    hoursPerWeek: 20,
    preferredRole: 'UI/UX Designer',
    linkedinUrl: 'https://linkedin.com/in/meeraiyer-design',
    githubUrl: '',
    aiSummary: 'Design-first thinker with a portfolio of 10+ shipped products. Passionate about inclusive design and user research. Bridges the gap between engineering and user needs.',
    onboardingCompleted: true,
  },
  {
    email: 'vikram.singh@gmail.com',
    name: 'Vikram Singh',
    course: 'B.Tech CSE (Data Science)',
    year: '4th Year',
    role: 'student',
    skills: [
      { name: 'Python', level: 'Advanced' },
      { name: 'R', level: 'Intermediate' },
      { name: 'Tableau', level: 'Advanced' },
      { name: 'SQL', level: 'Advanced' },
      { name: 'Spark', level: 'Intermediate' },
    ],
    interests: ['Data Science', 'FinTech', 'Sustainability'],
    hoursPerWeek: 12,
    preferredRole: 'Data Analyst / Scientist',
    linkedinUrl: 'https://linkedin.com/in/vikram-data',
    githubUrl: 'https://github.com/vikram-ds',
    aiSummary: 'Data science senior with internship experience at a fintech startup. Enjoys turning messy datasets into actionable insights. Proficient in statistical modeling and visualization.',
    onboardingCompleted: true,
  },
  {
    email: 'nisha.kumar@gmail.com',
    name: 'Nisha Kumar',
    course: 'B.Tech CSE',
    year: '2nd Year',
    role: 'student',
    skills: [
      { name: 'JavaScript', level: 'Intermediate' },
      { name: 'React', level: 'Beginner' },
      { name: 'Node.js', level: 'Beginner' },
      { name: 'Git', level: 'Intermediate' },
    ],
    interests: ['Web Development', 'Open Source', 'EdTech'],
    hoursPerWeek: 8,
    preferredRole: 'Frontend Developer',
    linkedinUrl: 'https://linkedin.com/in/nishakumar',
    githubUrl: 'https://github.com/nisha-dev',
    aiSummary: 'Sophomore developer actively learning React and contributing to open-source projects. Quick learner with a collaborative attitude. Looking for her first hackathon experience.',
    onboardingCompleted: true,
  },
  {
    email: 'aditya.rao@gmail.com',
    name: 'Aditya Rao',
    course: 'B.Tech CSE',
    year: '3rd Year',
    role: 'student',
    skills: [
      { name: 'Rust', level: 'Intermediate' },
      { name: 'Go', level: 'Advanced' },
      { name: 'gRPC', level: 'Intermediate' },
      { name: 'PostgreSQL', level: 'Advanced' },
      { name: 'Redis', level: 'Intermediate' },
    ],
    interests: ['Systems Programming', 'Cloud Computing', 'Open Source'],
    hoursPerWeek: 18,
    preferredRole: 'Backend / Systems Engineer',
    linkedinUrl: 'https://linkedin.com/in/adityarao-systems',
    githubUrl: 'https://github.com/aditya-systems',
    aiSummary: 'Systems-level thinker who writes high-performance backend services. Contributed to two CNCF projects. Comfortable with low-level optimization and concurrency patterns.',
    onboardingCompleted: true,
  },
  {
    email: 'zara.khan@outlook.com',
    name: 'Zara Khan',
    course: 'B.Tech Biotech',
    year: '3rd Year',
    role: 'student',
    skills: [
      { name: 'Python', level: 'Intermediate' },
      { name: 'R', level: 'Intermediate' },
      { name: 'Bioinformatics', level: 'Advanced' },
      { name: 'Data Visualization', level: 'Intermediate' },
    ],
    interests: ['Healthcare', 'Artificial Intelligence', 'Sustainability'],
    hoursPerWeek: 10,
    preferredRole: 'Data / Biotech Analyst',
    linkedinUrl: 'https://linkedin.com/in/zarakhan-bio',
    githubUrl: 'https://github.com/zara-bio',
    aiSummary: 'Interdisciplinary mind bridging biotechnology and computer science. Working on genomic data analysis for her capstone. Brings unique domain expertise to health-tech teams.',
    onboardingCompleted: true,
  },
];

// ─── hackathon data ──────
const hackathonsData = [
  {
    name: 'HackMIT 2026',
    organizer: 'MIT',
    domain: 'Artificial Intelligence',
    deadline: new Date('2026-05-20'),
    mode: 'Hybrid',
    location: 'MIT Campus, Cambridge, MA (virtual option available)',
    description: 'MIT\'s flagship hackathon challenges participants to build AI-powered solutions addressing real-world problems. This year\'s theme focuses on responsible AI and its applications in education, healthcare, and climate action. Open to students worldwide.',
    prizes: ['$10,000 Grand Prize', '$5,000 Runner-Up', 'Internship opportunities at sponsor companies', 'Cloud credits worth $2,000'],
    requirements: ['Currently enrolled students', 'Teams of 2-4 members', 'Must demo a working prototype'],
    status: 'active',
  },
  {
    name: 'ETHIndia 2026',
    organizer: 'Devfolio',
    domain: 'Finance',
    deadline: new Date('2026-06-10'),
    mode: 'Offline',
    location: 'KTPO Convention Center, Bengaluru',
    description: 'Asia\'s largest Ethereum hackathon returns to Bengaluru. Build decentralized applications, DeFi protocols, or NFT-based solutions. 36 hours of non-stop hacking with mentorship from top blockchain engineers.',
    prizes: ['$20,000 Prize Pool', 'Best DeFi Hack: $5,000', 'Best Social Impact: $3,000', 'Ecosystem bounties up to $15,000'],
    requirements: ['Open to all developers', 'Teams of 2-5', 'Project must use Ethereum or L2 chains'],
    status: 'active',
  },
  {
    name: 'SheHacks 7.0',
    organizer: 'Women Who Code India',
    domain: 'Healthcare',
    deadline: new Date('2026-05-05'),
    mode: 'Online',
    location: '',
    description: 'India\'s premier hackathon for women and non-binary developers. This edition focuses on digital health solutions — from telemedicine platforms to mental health chatbots. Mentorship from industry leaders at Google Health, Practo, and 1mg.',
    prizes: ['$3,000 Grand Prize', '$1,500 Best Design', '$1,000 Community Choice', 'Mentorship sessions with CXOs'],
    requirements: ['At least one woman or non-binary person per team', 'Teams of 2-4', 'Healthcare/wellness domain only'],
    status: 'active',
  },
  {
    name: 'Smart India Hackathon 2026',
    organizer: 'Government of India (MoE)',
    domain: 'Sustainability',
    deadline: new Date('2026-07-15'),
    mode: 'Hybrid',
    location: 'Multiple nodal centers across India',
    description: 'The nation-wide hackathon organized by the Ministry of Education. Problem statements from 50+ government ministries and industry partners covering waste management, water conservation, renewable energy, and smart agriculture.',
    prizes: ['₹1,00,000 per winning team', 'Incubation support', 'Recognition from Government of India'],
    requirements: ['Indian college students only', 'Teams of 6 members', 'Must solve an official problem statement'],
    status: 'upcoming',
  },
  {
    name: 'CalHacks 11.0',
    organizer: 'UC Berkeley',
    domain: 'Education',
    deadline: new Date('2026-06-01'),
    mode: 'Hybrid',
    location: 'UC Berkeley Campus, California',
    description: 'The world\'s largest collegiate hackathon. This year\'s focus is on reimagining education through technology — AI tutors, accessible learning platforms, and tools for educators. $100K+ in prizes and sponsor bounties.',
    prizes: ['$15,000 Grand Prize', '$7,500 Best AI/ML Hack', '$5,000 Best Mobile App', '$5,000 Best Social Impact'],
    requirements: ['Current students or recent grads (within 1 year)', 'Teams of 1-4', 'Must present to judges'],
    status: 'active',
  },
  {
    name: 'Manipal Hackathon 2026',
    organizer: 'Manipal University Jaipur',
    domain: 'Artificial Intelligence',
    deadline: new Date('2026-04-28'),
    mode: 'Offline',
    location: 'MUJ Campus, Jaipur',
    description: 'MUJ\'s annual inter-college hackathon. 24 hours to build innovative tech solutions. Tracks include AI/ML, Web3, IoT, and Social Good. Network with recruiters from Amazon, Microsoft, and Goldman Sachs.',
    prizes: ['₹50,000 Grand Prize', '₹25,000 Runner-Up', '₹10,000 per track winner', 'Goodies and swag'],
    requirements: ['Open to all Indian college students', 'Teams of 3-5', 'Bring your own laptop'],
    status: 'active',
  },
  {
    name: 'TreeHacks 2026',
    organizer: 'Stanford University',
    domain: 'Healthcare',
    deadline: new Date('2026-05-30'),
    mode: 'Offline',
    location: 'Stanford University, Palo Alto, CA',
    description: 'Stanford\'s annual hackathon invites builders to tackle challenges in health, sustainability, and education. Get mentored by Stanford professors, YC founders, and Silicon Valley engineers. Travel reimbursements available.',
    prizes: ['$10,000 Grand Prize', 'Best Health Hack: $5,000', 'Best Sustainability Hack: $5,000', 'Special sponsor prizes'],
    requirements: ['University students only', 'Teams of 1-4', 'Must attend in person'],
    status: 'upcoming',
  },
  {
    name: 'HackFin India',
    organizer: 'NASSCOM & Razorpay',
    domain: 'Finance',
    deadline: new Date('2026-06-25'),
    mode: 'Online',
    location: '',
    description: 'India\'s premier fintech hackathon co-hosted by NASSCOM and Razorpay. Build the next generation of financial products — payments, lending, insurance, or wealth management. Access to Razorpay APIs and sandbox environments.',
    prizes: ['₹3,00,000 Grand Prize', '₹1,50,000 Best UPI Innovation', '₹1,00,000 Best Credit Solution', 'Fast-track interviews at Razorpay'],
    requirements: ['Open to developers and designers', 'Teams of 2-5', 'Must use at least one sponsor API'],
    status: 'active',
  },
];

// ─── project data (will be assigned to users dynamically) ─────
const projectsData = [
  {
    title: 'CampusConnect — Student Collaboration Hub',
    description: 'Building a platform where students can find study partners, share notes, and organize group sessions for courses. Think of it as a Slack/Discord alternative designed specifically for academic collaboration — with features like shared whiteboards, deadline trackers, and professor Q&A integration.\n\nWe have the backend mostly done (Node.js + PostgreSQL) but need help with the React frontend and real-time features (WebSocket integration). Also looking for someone who can handle mobile responsiveness and accessibility.',
    domain: 'EdTech',
    repoLink: 'https://github.com/campusconnect/platform',
    liveLink: '',
    requiredSkills: [
      { skill: 'React', minLevel: 'Intermediate' },
      { skill: 'WebSocket', minLevel: 'Beginner' },
      { skill: 'Tailwind CSS', minLevel: 'Intermediate' },
    ],
    maxMembers: 5,
    status: 'open',
  },
  {
    title: 'MediScan — AI-Powered Medical Report Analyzer',
    description: 'An app that uses computer vision and NLP to parse medical reports (blood tests, X-rays, prescriptions) and presents them in simple, understandable language for patients. The goal is to bridge the gap between medical jargon and patient understanding.\n\nI\'ve trained a preliminary model on lab report PDFs with decent accuracy. Need a frontend developer to build the upload interface and results dashboard, and someone with NLP experience to improve the text extraction pipeline.',
    domain: 'Healthcare',
    repoLink: 'https://github.com/mediscan-ai/core',
    liveLink: '',
    requiredSkills: [
      { skill: 'Python', minLevel: 'Intermediate' },
      { skill: 'TensorFlow', minLevel: 'Intermediate' },
      { skill: 'React', minLevel: 'Beginner' },
      { skill: 'NLP', minLevel: 'Intermediate' },
    ],
    maxMembers: 4,
    status: 'open',
  },
  {
    title: 'BudgetBuddy — Personal Finance Tracker for Students',
    description: 'A mobile app designed for college students to track expenses, split bills with roommates, and set savings goals. Integrates with UPI payment history to auto-categorize transactions.\n\nThe Flutter app is about 60% done — we have the expense logging and basic charts. Need help with the UPI SMS parsing module, the bill-splitting feature, and backend API development (thinking Spring Boot or Express).',
    domain: 'FinTech',
    repoLink: 'https://github.com/budgetbuddy-app/mobile',
    liveLink: '',
    requiredSkills: [
      { skill: 'Flutter', minLevel: 'Intermediate' },
      { skill: 'Node.js', minLevel: 'Intermediate' },
      { skill: 'Firebase', minLevel: 'Beginner' },
    ],
    maxMembers: 4,
    status: 'open',
  },
  {
    title: 'GreenRoute — Carbon Footprint Tracker for Commuters',
    description: 'A web app that calculates the carbon footprint of your daily commute and suggests greener alternatives. Uses Google Maps API for route data and gamifies sustainable travel with points and leaderboards.\n\nI have the concept designed in Figma and a basic Next.js skeleton. Looking for a backend developer to build the footprint calculation engine and a frontend developer to bring the designs to life. Also open to someone who can handle the gamification/rewards system.',
    domain: 'Sustainability',
    repoLink: '',
    liveLink: 'https://greenroute-concept.vercel.app',
    requiredSkills: [
      { skill: 'Next.js', minLevel: 'Intermediate' },
      { skill: 'Node.js', minLevel: 'Intermediate' },
      { skill: 'PostgreSQL', minLevel: 'Beginner' },
      { skill: 'Google Maps API', minLevel: 'Beginner' },
    ],
    maxMembers: 5,
    status: 'open',
  },
  {
    title: 'CodeReview.ai — AI-Assisted Code Review Tool',
    description: 'Building a tool that integrates with GitHub PRs and provides AI-generated code review comments — catching bugs, suggesting optimizations, and flagging security issues before human reviewers see the code.\n\nThe GitHub App integration is working and we\'re using OpenAI\'s API for the analysis. Need someone to build the dashboard where teams can configure rules, view analytics on review patterns, and manage false positives. Also looking for someone to fine-tune prompts for different languages.',
    domain: 'Artificial Intelligence',
    repoLink: 'https://github.com/codereview-ai/app',
    liveLink: 'https://codereview-ai.dev',
    requiredSkills: [
      { skill: 'React', minLevel: 'Intermediate' },
      { skill: 'Python', minLevel: 'Intermediate' },
      { skill: 'GitHub API', minLevel: 'Beginner' },
      { skill: 'Prompt Engineering', minLevel: 'Intermediate' },
    ],
    maxMembers: 4,
    status: 'open',
  },
  {
    title: 'SmartCanteen — ML-Based Cafeteria Queue Predictor',
    description: 'Tired of long cafeteria queues? This project uses historical footfall data and real-time camera feeds to predict wait times at different campus food outlets. Students get push notifications when their favorite spot has a short queue.\n\nWe have access to the campus CCTV feeds (with permission) and historical POS data. Need CV engineers for the people-counting model, a backend dev for the prediction API, and a mobile dev for the student-facing app.',
    domain: 'Artificial Intelligence',
    repoLink: 'https://github.com/smartcanteen/ml-pipeline',
    liveLink: '',
    requiredSkills: [
      { skill: 'Python', minLevel: 'Advanced' },
      { skill: 'OpenCV', minLevel: 'Intermediate' },
      { skill: 'Flutter', minLevel: 'Beginner' },
      { skill: 'FastAPI', minLevel: 'Intermediate' },
    ],
    maxMembers: 5,
    status: 'open',
  },
  {
    title: 'EcoSort — Smart Waste Segregation System',
    description: 'An IoT + ML project that automates waste segregation using camera-equipped smart bins. The system identifies waste type (plastic, organic, metal, paper) and directs it to the correct compartment. Includes a dashboard for facility managers to monitor fill levels and collection schedules.\n\nThe hardware prototype (Raspberry Pi + servo motors) is ready. Looking for someone to improve the image classification model, build the management dashboard, and handle the MQTT-based communication layer.',
    domain: 'Sustainability',
    repoLink: 'https://github.com/ecosort/iot-hub',
    liveLink: '',
    requiredSkills: [
      { skill: 'Python', minLevel: 'Intermediate' },
      { skill: 'TensorFlow', minLevel: 'Intermediate' },
      { skill: 'React', minLevel: 'Beginner' },
      { skill: 'Arduino', minLevel: 'Intermediate' },
      { skill: 'MQTT', minLevel: 'Beginner' },
    ],
    maxMembers: 6,
    status: 'open',
  },
  {
    title: 'LegalEase — Plain Language Legal Document Summarizer',
    description: 'An NLP tool that takes dense legal documents (rental agreements, employment contracts, terms of service) and generates plain-English summaries highlighting key obligations, deadlines, and potential red flags.\n\nEarly prototype handles rental agreements well. Need help expanding to other document types, building a clean web interface, and improving the summarization model for edge cases like multi-party contracts.',
    domain: 'Artificial Intelligence',
    repoLink: 'https://github.com/legalease-nlp/summarizer',
    liveLink: '',
    requiredSkills: [
      { skill: 'Python', minLevel: 'Advanced' },
      { skill: 'NLP', minLevel: 'Advanced' },
      { skill: 'React', minLevel: 'Intermediate' },
    ],
    maxMembers: 3,
    status: 'open',
  },
];

// ─── seed logic ─────
async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(config.MONGO_URI);
  console.log('Connected.\n');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Hackathon.deleteMany({}),
    Team.deleteMany({}),
    Project.deleteMany({}),
  ]);
  console.log('Cleared existing data.\n');

  // Insert users
  const users = await User.insertMany(
    usersData.map((u) => ({
      ...u,
      passwordHash: PASSWORD,
      profilePhotoUrl: '',
      projects: [],
      certifications: [],
      savedHackathons: [],
    }))
  );
  console.log(`Created ${users.length} users.`);
  users.forEach((u) => console.log(`  - ${u.name} (${u.email})`));

  // Insert hackathons
  const hackathons = await Hackathon.insertMany(hackathonsData);
  console.log(`\nCreated ${hackathons.length} hackathons.`);
  hackathons.forEach((h) => console.log(`  - ${h.name}`));

  // Create a few teams for hackathons
  const teams = await Team.insertMany([
    {
      teamName: 'NeuralNinjas',
      hackathonId: hackathons[0]._id, // HackMIT
      projectDomain: 'Artificial Intelligence',
      projectIdea: 'An AI tutor that adapts to each student\'s learning style using reinforcement learning',
      requiredSkills: [
        { skill: 'Python', minLevel: 'Advanced' },
        { skill: 'React', minLevel: 'Intermediate' },
      ],
      members: [
        { userId: users[1]._id, role: 'Leader' },  // Priya
        { userId: users[4]._id, role: 'Member' },  // Karthik
      ],
      maxMembers: 4,
      createdBy: users[1]._id,
    },
    {
      teamName: 'PixelPirates',
      hackathonId: hackathons[5]._id, // Manipal Hackathon
      projectDomain: 'Web Development',
      projectIdea: 'A real-time collaborative whiteboard for remote teams with AI shape recognition',
      requiredSkills: [
        { skill: 'React', minLevel: 'Intermediate' },
        { skill: 'WebSocket', minLevel: 'Beginner' },
        { skill: 'Canvas API', minLevel: 'Beginner' },
      ],
      members: [
        { userId: users[0]._id, role: 'Leader' },  // Arjun
        { userId: users[3]._id, role: 'Member' },  // Sneha
        { userId: users[9]._id, role: 'Member' },  // Nisha
      ],
      maxMembers: 5,
      createdBy: users[0]._id,
    },
    {
      teamName: 'FinForce',
      hackathonId: hackathons[7]._id, // HackFin India
      projectDomain: 'FinTech',
      projectIdea: 'A voice-first UPI payment assistant for visually impaired users',
      requiredSkills: [
        { skill: 'Flutter', minLevel: 'Intermediate' },
        { skill: 'Node.js', minLevel: 'Intermediate' },
        { skill: 'Speech-to-Text', minLevel: 'Beginner' },
      ],
      members: [
        { userId: users[6]._id, role: 'Leader' },  // Dev
        { userId: users[2]._id, role: 'Member' },  // Rohan
      ],
      maxMembers: 4,
      createdBy: users[6]._id,
    },
    {
      teamName: 'BioBytes',
      hackathonId: hackathons[2]._id, // SheHacks
      projectDomain: 'Healthcare',
      projectIdea: 'A period health tracker with AI symptom analysis and doctor recommendations',
      requiredSkills: [
        { skill: 'React Native', minLevel: 'Intermediate' },
        { skill: 'Python', minLevel: 'Intermediate' },
      ],
      members: [
        { userId: users[11]._id, role: 'Leader' },  // Zara
        { userId: users[7]._id, role: 'Member' },   // Meera
      ],
      maxMembers: 4,
      createdBy: users[11]._id,
    },
  ]);
  console.log(`\nCreated ${teams.length} teams.`);
  teams.forEach((t) => console.log(`  - ${t.teamName}`));

  // Insert projects (assign owners from users)
  const ownerAssignments = [0, 1, 2, 3, 4, 10, 5, 8]; // index into users[]
  const projects = await Project.insertMany(
    projectsData.map((p, i) => ({
      ...p,
      members: [{ userId: users[ownerAssignments[i]]._id, role: 'Owner' }],
      createdBy: users[ownerAssignments[i]]._id,
    }))
  );
  console.log(`\nCreated ${projects.length} projects.`);
  projects.forEach((p) => console.log(`  - ${p.title} (by ${usersData[ownerAssignments[projects.indexOf(p)]].name})`));

  // Add some cross-membership to projects (people who already joined)
  // Sneha joins CampusConnect
  projects[0].members.push({ userId: users[3]._id, role: 'Member' });
  await projects[0].save();
  // Karthik joins CodeReview.ai
  projects[4].members.push({ userId: users[4]._id, role: 'Member' });
  await projects[4].save();
  // Ananya joins EcoSort
  projects[6].members.push({ userId: users[5]._id, role: 'Member' });
  await projects[6].save();

  // Save some hackathons for users
  users[0].savedHackathons = [hackathons[0]._id, hackathons[5]._id];
  users[3].savedHackathons = [hackathons[4]._id, hackathons[2]._id];
  users[6].savedHackathons = [hackathons[7]._id, hackathons[1]._id];
  await Promise.all([users[0].save(), users[3].save(), users[6].save()]);

  console.log('\n✓ Seed completed successfully!');
  console.log('\n  All users share password: password123');
  console.log('  Admin accounts: arjun.mehta@muj.manipal.edu, karthik.nair@muj.manipal.edu\n');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
