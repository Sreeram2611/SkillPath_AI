const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const outputPath = path.resolve(__dirname, '../../SkillPath_AI_Complete_Platform_Documentation.pdf');

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 45, bottom: 50, left: 45, right: 45 },
  bufferPages: true,
  autoFirstPage: true
});

const writeStream = fs.createWriteStream(outputPath);
doc.pipe(writeStream);

// Palette definitions
const NAVY = '#1E1B4B';
const PRIMARY = '#4338CA';
const PRIMARY_LIGHT = '#6366F1';
const TEAL = '#0E7490';
const CYAN = '#06B6D4';
const CHARCOAL = '#0F172A';
const SLATE = '#334155';
const MUTED = '#64748B';
const LIGHT_BG = '#F8FAFC';
const CARD_BG = '#F1F5F9';
const BORDER_COLOR = '#CBD5E1';
const EMERALD = '#059669';
const AMBER = '#D97706';

// Helper: Horizontal Divider
function drawDivider(yOffset = 8) {
  if (yOffset) doc.moveDown(yOffset / 14);
  const y = doc.y;
  doc.save()
    .strokeColor(BORDER_COLOR)
    .lineWidth(0.75)
    .moveTo(45, y)
    .lineTo(550, y)
    .stroke()
    .restore();
  doc.moveDown(0.6);
}

// Helper: Section Heading
function addChapterHeader(num, title) {
  doc.moveDown(1.2);
  const y = doc.y;
  if (y > 700) doc.addPage();
  
  doc.save()
    .fillColor(PRIMARY)
    .fontSize(10)
    .font('Helvetica-Bold')
    .text(`CHAPTER ${num.toUpperCase()}`, { characterSpacing: 1.5 });
  
  doc.fillColor(NAVY)
    .fontSize(18)
    .font('Helvetica-Bold')
    .text(title)
    .restore();
  
  doc.moveDown(0.2);
  doc.save()
    .strokeColor(PRIMARY_LIGHT)
    .lineWidth(2)
    .moveTo(45, doc.y)
    .lineTo(120, doc.y)
    .stroke()
    .restore();
  doc.moveDown(0.8);
}

// Helper: Subheading
function addSubHeading(title) {
  if (doc.y > 710) doc.addPage();
  doc.moveDown(0.6);
  doc.save()
    .fillColor(PRIMARY)
    .fontSize(13)
    .font('Helvetica-Bold')
    .text(title)
    .restore();
  doc.moveDown(0.4);
}

// Helper: Sub-subheading
function addSubSubHeading(title) {
  if (doc.y > 720) doc.addPage();
  doc.moveDown(0.4);
  doc.save()
    .fillColor(CHARCOAL)
    .fontSize(10.5)
    .font('Helvetica-Bold')
    .text(title)
    .restore();
  doc.moveDown(0.3);
}

// Helper: Body Paragraph
function addParagraph(text) {
  if (doc.y > 720) doc.addPage();
  doc.save()
    .fillColor(SLATE)
    .fontSize(9.5)
    .font('Helvetica')
    .text(text, { align: 'justify', lineGap: 3.5 })
    .restore();
  doc.moveDown(0.5);
}

// Helper: Bullet list item
function addBullet(label, text) {
  if (doc.y > 725) doc.addPage();
  doc.save()
    .fillColor(CHARCOAL)
    .fontSize(9)
    .font('Helvetica-Bold')
    .text(`• ${label}: `, { continued: true })
    .fillColor(SLATE)
    .font('Helvetica')
    .text(text, { align: 'justify', lineGap: 2.5 })
    .restore();
  doc.moveDown(0.3);
}

// Helper: Callout Box
function addCalloutBox(title, text, type = 'primary') {
  if (doc.y > 680) doc.addPage();
  doc.moveDown(0.4);
  const startY = doc.y;
  const accentColor = type === 'emerald' ? EMERALD : (type === 'amber' ? AMBER : PRIMARY);
  
  // Calculate approximate height
  doc.fontSize(8.5).font('Helvetica');
  const textHeight = doc.heightOfString(text, { width: 480 });
  const boxHeight = textHeight + 28;
  
  doc.save()
    .roundedRect(45, startY, 505, boxHeight, 6)
    .fillColor(LIGHT_BG)
    .fill()
    .strokeColor(BORDER_COLOR)
    .lineWidth(0.75)
    .stroke()
    .roundedRect(45, startY, 4, boxHeight, 2)
    .fillColor(accentColor)
    .fill()
    .restore();
  
  doc.save()
    .fillColor(accentColor)
    .fontSize(9)
    .font('Helvetica-Bold')
    .text(title, 58, startY + 8)
    .fillColor(SLATE)
    .fontSize(8.5)
    .font('Helvetica')
    .text(text, 58, startY + 22, { width: 480, lineGap: 2.5 })
    .restore();
  
  doc.y = startY + boxHeight + 8;
}

// Helper: Data Table
function addTable(headers, rows, colWidths) {
  if (doc.y > 670) doc.addPage();
  doc.moveDown(0.3);
  const startX = 45;
  const tableWidth = colWidths.reduce((a, b) => a + b, 0);
  
  // Header Row
  const headerY = doc.y;
  doc.save()
    .rect(startX, headerY, tableWidth, 20)
    .fillColor(NAVY)
    .fill()
    .restore();
  
  let curX = startX;
  headers.forEach((h, i) => {
    doc.save()
      .fillColor('#FFFFFF')
      .fontSize(8)
      .font('Helvetica-Bold')
      .text(h, curX + 6, headerY + 6, { width: colWidths[i] - 12, ellipsis: true })
      .restore();
    curX += colWidths[i];
  });
  
  doc.y = headerY + 20;
  
  // Rows
  rows.forEach((row, rIdx) => {
    if (doc.y > 720) doc.addPage();
    const rowY = doc.y;
    const isEven = rIdx % 2 === 0;
    
    doc.save()
      .rect(startX, rowY, tableWidth, 18)
      .fillColor(isEven ? '#FFFFFF' : CARD_BG)
      .fill()
      .strokeColor(BORDER_COLOR)
      .lineWidth(0.5)
      .stroke()
      .restore();
    
    let cellX = startX;
    row.forEach((cell, cIdx) => {
      doc.save()
        .fillColor(CHARCOAL)
        .fontSize(8)
        .font(cIdx === 0 ? 'Helvetica-Bold' : 'Helvetica')
        .text(String(cell), cellX + 6, rowY + 5, { width: colWidths[cIdx] - 12, ellipsis: true })
        .restore();
      cellX += colWidths[cIdx];
    });
    
    doc.y = rowY + 18;
  });
  
  doc.moveDown(0.6);
}

// ==========================================
// 1. COVER PAGE
// ==========================================
function renderCoverPage() {
  // Top Decorative Gradient Block
  doc.save()
    .rect(0, 0, 595, 230)
    .fillColor(NAVY)
    .fill()
    .rect(0, 226, 595, 4)
    .fillColor(CYAN)
    .fill()
    .restore();
  
  // Platform Icon / Emblem
  doc.save()
    .roundedRect(45, 50, 48, 48, 12)
    .fillColor(PRIMARY)
    .fill()
    .strokeColor(CYAN)
    .lineWidth(1.5)
    .stroke()
    .fillColor('#FFFFFF')
    .fontSize(22)
    .font('Helvetica-Bold')
    .text('SP', 55, 63)
    .restore();
  
  // Main Title
  doc.save()
    .fillColor('#FFFFFF')
    .fontSize(28)
    .font('Helvetica-Bold')
    .text('SkillPath AI', 106, 54)
    .fillColor(CYAN)
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('ENTERPRISE PLATFORM ARCHITECTURE & OPERATIONAL BLUEPRINT', 108, 86, { characterSpacing: 1 })
    .restore();
  
  doc.save()
    .fillColor('#E0E7FF')
    .fontSize(9.5)
    .font('Helvetica')
    .text('Comprehensive technical specification of the multi-persona career exploration, AI recommendation, skill index evaluation, gamified milestones, and governance infrastructure.', 108, 106, { width: 440, lineGap: 3 })
    .restore();
  
  // Badges on Header
  const badgeY = 165;
  const badges = [
    { text: 'Next.js 15 App Router', color: '#312E81' },
    { text: 'Node.js Express', color: '#312E81' },
    { text: 'Google Gemini 1.5 Flash', color: '#0E7490' },
    { text: 'MySQL + Prisma ORM', color: '#1E293B' },
    { text: 'Pure Vector SVG Radar', color: '#047857' }
  ];
  let bX = 108;
  badges.forEach(b => {
    const w = doc.widthOfString(b.text, { size: 7.5, font: 'Helvetica-Bold' }) + 14;
    doc.save()
      .roundedRect(bX, badgeY, w, 18, 5)
      .fillColor(b.color)
      .fill()
      .strokeColor('rgba(255,255,255,0.25)')
      .lineWidth(0.5)
      .stroke()
      .fillColor('#FFFFFF')
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text(b.text, bX + 7, badgeY + 5)
      .restore();
    bX += w + 6;
  });

  // Metadata Card
  doc.y = 265;
  doc.save()
    .roundedRect(45, 260, 505, 120, 10)
    .fillColor(CARD_BG)
    .fill()
    .strokeColor(BORDER_COLOR)
    .lineWidth(0.75)
    .stroke()
    .restore();
  
  const metaItems = [
    ['Document Type', 'Comprehensive Technical Specification & System Manual'],
    ['Version', 'Release v1.0.0 (Production Verified)'],
    ['Release Date', 'October 2026'],
    ['Target Personas', 'Students, Educators, Parents, Institution Administrators'],
    ['Core AI Models', 'Google Gemini 1.5 Flash + Local Rule Engine Fallback'],
    ['Security Architecture', 'Dual-Authentication JWT (Bearer + Query Token) & RBAC'],
    ['Data Tier Status', 'Hybrid MySQL Workbench + In-Memory Fallback Seed Engine'],
    ['Repository URL', 'Internal Monorepo (Next.js 15 Frontend + Express Backend)']
  ];

  metaItems.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const mX = col === 0 ? 60 : 315;
    const mY = 275 + (row * 24);
    
    doc.save()
      .fillColor(MUTED)
      .fontSize(8)
      .font('Helvetica-Bold')
      .text(item[0].toUpperCase(), mX, mY)
      .fillColor(CHARCOAL)
      .fontSize(8.5)
      .font('Helvetica')
      .text(item[1], mX, mY + 10, { width: 230, ellipsis: true })
      .restore();
  });

  // Executive Overview Block
  doc.y = 405;
  doc.save()
    .fillColor(NAVY)
    .fontSize(14)
    .font('Helvetica-Bold')
    .text('DOCUMENT SCOPE & PURPOSE')
    .restore();
  doc.moveDown(0.4);

  addParagraph('This technical report delivers an authoritative, complete architectural audit of SkillPath AI. It covers the full lifecycle of student engagement: interest and psychometric profiling, cognitive skill rating, real-time AI career recommendations via Gemini 1.5 Flash, mathematical vector mapping of the Evaluated Skill Index radar, milestone roadmap checklists with level progression, dedicated Teacher and Parent portals, administrative governance, and server-side PDF document streaming.');

  addCalloutBox(
    'Key System Capability Highlight',
    'SkillPath AI operates as a unified educational ecosystem. It bridges the gap between subjective student ambition and empirical industry demand by providing transparent, data-backed career discovery, actionable step-by-step milestones, and seamless multi-stakeholder monitoring.',
    'emerald'
  );

  doc.addPage();
}

// ==========================================
// 2. TABLE OF CONTENTS
// ==========================================
function renderTableOfContents() {
  doc.save()
    .fillColor(NAVY)
    .fontSize(20)
    .font('Helvetica-Bold')
    .text('Table of Contents')
    .restore();
  
  doc.save()
    .strokeColor(PRIMARY)
    .lineWidth(2)
    .moveTo(45, doc.y + 4)
    .lineTo(120, doc.y + 4)
    .stroke()
    .restore();
  doc.moveDown(1.2);

  const toc = [
    ['1. Executive Summary & Vision', 'The problem of career fragmentation and empirical guidance', '3'],
    ['2. High-Level System Architecture', 'Monorepo, Next.js 15, reverse-proxy rewrite layer, hybrid DB', '3'],
    ['3. Security, Authentication & RBAC', 'JWT dual-auth, HTTP query token support, password hashing', '4'],
    ['4. 4-Step Adaptive Assessment Engine', 'Interests, personality, cognitive skill scaling & normalization', '5'],
    ['5. AI Recommender & Gap Analysis', 'Gemini 1.5 Flash prompting, rules fallback, 85% readiness target', '6'],
    ['6. Evaluated Skill Index (Vector Radar)', 'Pure SVG trigonometry, React 19 sizing fix, dual-view toggle', '7'],
    ['7. Gamification & Progression Engine', 'XP calculation curves, leveling formula, badges & roadmaps', '8'],
    ['8. Multi-Stakeholder Portal Deep-Dive', 'Student, Teacher, Parent, and Administrator interfaces', '9'],
    ['9. Reporting & Export Pipelines', 'PDFKit vector streaming, client blob downloads, CSV exports', '11'],
    ['10. Database Schema & Data Models', 'Complete Prisma ORM schema and relational topology', '12'],
    ['11. RESTful API Endpoint Directory', 'Complete catalog of routes, authentication, and responses', '13'],
    ['12. Deployment & Operational Runbook', 'Environment vars, setup, start commands, test accounts', '14']
  ];

  toc.forEach(item => {
    const y = doc.y;
    doc.save()
      .fillColor(CHARCOAL)
      .fontSize(9.5)
      .font('Helvetica-Bold')
      .text(item[0], 45, y)
      .fillColor(MUTED)
      .fontSize(8.5)
      .font('Helvetica')
      .text(item[1], 45, y + 13)
      .fillColor(PRIMARY)
      .fontSize(9.5)
      .font('Helvetica-Bold')
      .text(item[2], 520, y, { align: 'right' })
      .restore();
    
    doc.save()
      .strokeColor(BORDER_COLOR)
      .lineWidth(0.5)
      .dash(2, { space: 3 })
      .moveTo(250, y + 7)
      .lineTo(510, y + 7)
      .stroke()
      .undash()
      .restore();
    
    doc.y = y + 28;
  });

  drawDivider(10);
}

// ==========================================
// 3. CHAPTER 1 & 2
// ==========================================
function renderChapters1And2() {
  addChapterHeader('1', 'Executive Summary & Platform Mission');
  
  addParagraph('Modern students face profound challenges in selecting academic concentrations and vocational pathways. Conventional guidance counseling often relies on subjective surveys, outdated occupational taxonomies, and isolated test scores. Meanwhile, educators lack real-time visibility into classroom skill competencies, parents are disconnected from daily developmental milestones, and academic administrators struggle to measure vocational readiness across cohorts.');
  
  addParagraph('SkillPath AI eliminates this fragmentation through an enterprise-grade EdTech platform that synthesizes:');
  
  addBullet('Empirical Psychometric & Skill Profiling', 'A 4-step diagnostic wizard capturing interests across 6 vocational domains, 5 personality axes, 6 cognitive skills, and learning styles.');
  addBullet('Generative AI Recommendation Modeling', 'Direct integration with Google Gemini 1.5 Flash to synthesize complex qualitative and quantitative profiles into specific career matches, projected salary ranges, and growth demand metrics.');
  addBullet('Transparent Gap Benchmark Analysis', 'Real-time delta metrics comparing student skills against standardized entry-level industry readiness standards (85% mastery target).');
  addBullet('Four Synchronized Stakeholder Experiences', 'Tailored workflows for Students (exploratory & gamified), Teachers (cohort metrics & classroom rosters), Parents (monitored child growth & verified PDF reports), and Administrators (RBAC user governance & system audits).');

  addChapterHeader('2', 'High-Level Architecture & Technical Stack');
  
  addParagraph('SkillPath AI is constructed as a modern TypeScript monorepo combining a high-performance Next.js 15 App Router frontend with a decoupled Node.js and Express.js REST API backend.');

  const stackData = [
    ['Layer', 'Technology', 'Version / Package', 'Architectural Role'],
    ['Frontend Framework', 'Next.js App Router', 'v15.1.0 (React 19)', 'SSR & CSR hybrid client UI, layout streaming'],
    ['Styling & Motion', 'Tailwind CSS + Framer Motion', 'Tailwind v3.4, FM v11', 'Glassmorphism dark/light design, micro-interactions'],
    ['Data Visualization', 'Custom Pure Vector SVG', 'Native React SVG Math', '100% crash-free responsive radar chart & bar modes'],
    ['Backend Server', 'Express.js on Node.js', 'Express v4.19, Node v20+', 'REST API, JWT validation, PDF streaming, seeding'],
    ['AI Generation', 'Google Generative AI SDK', '@google/generative-ai v0.11', 'Gemini 1.5 Flash career recommendations & chatbot'],
    ['Database & ORM', 'MySQL + Prisma ORM', 'Prisma v5.14, MySQL 8.0', 'Relational persistence, cascading deletes, JSON fields'],
    ['Security & Crypto', 'JWT + Bcrypt.js', 'jsonwebtoken v9, bcrypt v2.4', 'Dual-authentication token verification, password salt'],
    ['PDF Engine', 'PDFKit', 'pdfkit v0.15', 'Server-side vector career report compilation']
  ];

  addTable(stackData[0], stackData.slice(1), [95, 120, 110, 180]);

  addSubHeading('Internal Reverse-Proxy Rewrite Layer');
  addParagraph('To support external port forwarding (such as development tunnels, subdomains, and cloud reverse proxies) without triggering Cross-Origin Resource Sharing (CORS) blocks or mixed HTTPS content warnings, Next.js handles internal proxy rewrites via next.config.js:');
  
  addCalloutBox(
    'Next.js Internal Reverse Proxy Rule',
    'Rewrites all calls to "/api/:path*" to "http://localhost:5000/api/:path*". All frontend network calls execute using relative paths ("/api/..."), ensuring that Port 5000 never needs to be publicly exposed to external networks.',
    'primary'
  );
}

// ==========================================
// 4. CHAPTER 3 & 4
// ==========================================
function renderChapters3And4() {
  doc.addPage();
  addChapterHeader('3', 'Security, Authentication & Role-Based Access Control (RBAC)');
  
  addParagraph('The security architecture ensures that sensitive student records, parent links, and administrative controls are protected across the entire network boundary.');

  addSubHeading('Dual-Authentication Protocol');
  addParagraph('Standard REST APIs transmit authentication tokens exclusively in the "Authorization: Bearer <token>" HTTP header. However, when users initiate native file downloads (e.g., clicking a link or triggering a browser download of a PDF career report), web browsers do not append custom headers.');
  
  addParagraph('To solve this, SkillPath AI implements a resilient dual-authentication middleware (authMiddleware.ts):');
  addBullet('Primary Mechanism', 'Extracts token from "req.headers.authorization" (standard API calls from fetchAPI).');
  addBullet('Secondary Fallback', 'Inspects "req.query.token" for direct file downloads and streaming endpoints.');
  addBullet('Verification', 'Verifies signature and expiration using JSON Web Tokens (HS256) with a 7-day TTL.');

  addSubHeading('Role Governance Matrix');
  addParagraph('Every authenticated user is assigned one of four immutable roles enforced by the requireRole middleware:');

  const rbacTable = [
    ['Role', 'Portal Route', 'Capabilities & Boundaries'],
    ['STUDENT', '/dashboard', 'Take assessment, view radar, explore career matches, chat with AI, build portfolio'],
    ['TEACHER', '/teacher', 'Access classroom cohort metrics, view student roster, download student/class reports'],
    ['PARENT', '/parent', 'Monitor linked child level/XP, view evaluated skill bars, download child progress PDF'],
    ['ADMIN', '/admin', 'View platform-wide statistics, promote/demote user roles dynamically, export user CSV']
  ];

  addTable(rbacTable[0], rbacTable.slice(1), [65, 95, 345]);

  addChapterHeader('4', 'The 4-Step Adaptive Assessment Engine');
  
  addParagraph('The assessment wizard (located at /assessment) serves as the foundational data collection mechanism. It is structured into four sequential diagnostic dimensions:');

  addBullet('Step 1: Interest Assessment', 'Measures passion across 6 domains: Technology, Business, Arts, Science, Sports, and Communication (rated 1 to 10).');
  addBullet('Step 2: Personality Profile', 'Evaluates psychometric tendencies: Analytical Thinking, Leadership, Creativity, Teamwork, and Introversion vs. Extraversion.');
  addBullet('Step 3: Skill Evaluation', 'Gathers self-efficacy ratings across 6 canonical competencies: Coding, Mathematics, Problem Solving, Communication, Design Thinking, and Critical Thinking.');
  addBullet('Step 4: Learning Style', 'Identifies optimal educational methodology: Visual, Auditory, Kinesthetic, or Reading/Writing.');

  addSubHeading('Score Normalization & Duplicate Prevention');
  addParagraph('To resolve the discrepancy between 1–10 slider answers and the 0–100% radar domain, the backend controller (assessmentController.ts) enforces an automated scaling algorithm:');
  
  addCalloutBox(
    'Scaling Algorithm Formula',
    'parseScore(val) = (val > 0 && val <= 10) ? Math.min(100, Math.round(val * 10)) : Math.min(100, Math.round(val || defaultFallback));\nUpon assessment completion, any previous skills, career matches, and roadmaps for the user are safely purged via prisma.skill.deleteMany() before fresh data is recorded, eliminating duplicates.',
    'amber'
  );
}

// ==========================================
// 5. CHAPTER 5 & 6
// ==========================================
function renderChapters5And6() {
  doc.addPage();
  addChapterHeader('5', 'AI Recommendation Engine & Skill Gap Analysis');
  
  addParagraph('Once an assessment is completed, the profile data is processed by the AI recommendation subsystem to yield actionable career pathways.');

  addSubHeading('Gemini 1.5 Flash Prompt Engineering');
  addParagraph('When a valid GEMINI_API_KEY is detected, the platform issues a structured JSON generation prompt to Google Gemini 1.5 Flash:');
  
  addBullet('Input Payload', 'Normalized 6-skill scores, psychometric profile answers, and interest rankings.');
  addBullet('Strict JSON Schema', 'Requires a 3-element JSON array containing careerName, matchPercentage, reason, requiredSkills (5 items), futureDemand, salaryRange, and educationPath.');
  addBullet('Sanitization Pipeline', 'Regex filters strip markdown wrappers (```json ... ```) and validate array conformity.');

  addSubHeading('Deterministic Local Rule-Based Fallback');
  addParagraph('If no API key is configured, or during upstream network outages, the engine seamlessly activates a local EdTech rules engine (aiService.ts) containing curated heuristics for over 15 career paths (AI Engineer, Data Scientist, Fullstack Developer, UX Architect, Product Strategist, Robotics Specialist, etc.).');

  addSubHeading('Benchmark Skill Gap Analysis');
  addParagraph('Students can click "Analyze Gap" on any recommended career. The system extracts the career\'s required skills and compares the student\'s verified rating against the target industry readiness benchmark of 85%:');
  
  addBullet('Gap Computation', 'Gap = Math.max(0, 85 - CurrentScore). Displays orange warning bars for gaps, or emerald badges when benchmarks are exceeded.');

  addChapterHeader('6', 'Evaluated Skill Index & Vector Radar Visualization');
  
  addParagraph('A central highlight of the student dashboard is the Evaluated Skill Index, designed as a custom pure React SVG component (SkillRadarChart.tsx).');

  addSubHeading('Resolution of React 19 / Recharts Sizing Incompatibilities');
  addParagraph('In Next.js 15 with React 19, third-party chart libraries relying on ResizeObserver inside CSS grid containers frequently evaluate container dimensions as width: 0 and height: 0, resulting in blank or invisible charts. SkillPath AI replaces this with a bespoke, mathematical SVG radar implementation.');

  addSubHeading('Radar Trigonometric Mathematical Model');
  addParagraph('The radar chart positions 6 equidistant vertices around a 320x320 SVG viewport (Center: cx=160, cy=160, Radius: R=95). For any index i in [0..5]:');
  
  addCalloutBox(
    'Coordinate Equations',
    'Angle: theta_i = (2 * PI * i / 6) - (PI / 2)\nRing Polygon Vertices (Level L in [0.2, 0.4, 0.6, 0.8, 1.0]):\n  rx = cx + R * L * cos(theta_i), ry = cy + R * L * sin(theta_i)\nData Polygon Vertices (Normalized Score S_i in [0..100]):\n  dx = cx + R * (S_i / 100) * cos(theta_i), dy = cy + R * (S_i / 100) * sin(theta_i)',
    'primary'
  );

  addSubHeading('Dual-View Mode & Interactive Tooltips');
  addParagraph('The component features a toggle header allowing students to switch between the 6-Axis Radar Polygon and a Horizontal Progress Bar Breakdown. Hovering over any vertex displays an animated tooltip showing the exact score, skill name, and 4-tier proficiency status:');
  addBullet('Expert', '85% - 100% (Emerald badge)');
  addBullet('Proficient', '70% - 84% (Indigo badge)');
  addBullet('Intermediate', '55% - 69% (Cyan badge)');
  addBullet('Developing', '< 55% (Amber badge)');
}

// ==========================================
// 6. CHAPTER 7 & 8
// ==========================================
function renderChapters7And8() {
  doc.addPage();
  addChapterHeader('7', 'Gamification, Progression & Milestones');
  
  addParagraph('SkillPath AI embeds game-design principles to sustain student engagement throughout their multi-year learning trajectory.');

  addSubHeading('Experience Points (XP) & Level Curves');
  addBullet('Assessment Completion', 'Awards an initial 500 XP bonus upon submitting a diagnostic assessment.');
  addBullet('Milestone Node Toggle', 'Awards +20 XP for every task checked off in the generated career roadmap.');
  addBullet('Leveling Formula', 'Current Level = Math.floor(XP / 500) + 1. Progress to next level is visually rendered in a dual-color gradient progress bar.');

  addSubHeading('Dynamic Roadmaps & Achievements');
  addParagraph('Each top career recommendation automatically generates a 4-phase growth roadmap:');
  addBullet('Phase 1: Foundations', 'Core syntax, fundamental algorithms, and foundational theory.');
  addBullet('Phase 2: Applied Projects', 'Practical development, mini-projects, and version control integration.');
  addBullet('Phase 3: Advanced Topics', 'Architecture patterns, distributed systems, and optimization.');
  addBullet('Phase 4: Career Launch', 'Portfolio deployment, resume preparation, and interview practice.');

  addChapterHeader('8', 'Multi-Stakeholder Portal Deep-Dive');
  
  addSubHeading('8.1 Student Dashboard (/dashboard)');
  addParagraph('The central workspace for students featuring:');
  addBullet('Evaluated Skill Index', 'Pure SVG radar with interactive tooltips and radar/bars toggle.');
  addBullet('Top Strengths & Growth Areas', 'Automated list highlighting top 3 competencies and top 3 areas needing refinement.');
  addBullet('AI Career Matches', 'Cards detailing match %, reasoning, future demand, average salary, and education trajectory.');
  addBullet('Skill Gap Modal', 'Interactive delta modal comparing skills to entry-level benchmarks.');
  addBullet('Roadmap Tracker', 'Interactive checklist where checking off tasks awards +20 XP in real time.');
  addBullet('Portfolio Builder Modal', 'Generates an AI candidate profile with markdown export and copy-to-clipboard.');
  addBullet('Placement Drives Modal', 'Live list of matched internships with instant "Apply Now" status tracking.');
  addBullet('AI Mentor Chat Widget', 'Sticky expandable chatbot for conversational advice and learning tips.');

  addSubHeading('8.2 Teacher Portal (/teacher)');
  addParagraph('Equips educators with classroom cohort intelligence:');
  addBullet('Classroom Overview Card', 'Displays linked student count and an "Export Cohort Report (CSV)" button.');
  addBullet('Class Skill Averages Chart', 'Bar chart showing aggregated class skill metrics.');
  addBullet('Classroom Roster Table', 'Searchable list of all students with Level, XP, and top career match.');
  addBullet('Individual Report Download', 'One-click PDF download icon per student row.');

  addSubHeading('8.3 Parent Portal (/parent)');
  addParagraph('Provides parents with empirical transparency:');
  addBullet('Monitored Child Summary', 'Displays child\'s name, email, level badge, and total XP earned.');
  addBullet('Evaluated Skill Matrix', 'Horizontal progress bars tracking the child\'s 6 skill scores.');
  addBullet('Unlocked Badges', 'Showcase of earned achievement badges.');
  addBullet('Career Path Fit & Roadmap', 'Details child\'s top career recommendation and learning checklist.');
  addBullet('Download Career Report', 'Downloads the verified child career evaluation PDF with real-time spinner.');

  addSubHeading('8.4 Administrator Console (/admin)');
  addParagraph('Provides enterprise governance across the entire institutional deployment:');
  addBullet('Platform Metrics', 'Summary cards for Total Users, Students, Teachers, and Completed Assessments.');
  addBullet('User Management Table', 'Searchable roster of all registered accounts with XP levels.');
  addBullet('Dynamic RBAC Switcher', 'Live select dropdown to promote or reassign any user between STUDENT, TEACHER, PARENT, and ADMIN.');
  addBullet('Export Users (CSV)', 'Downloads a complete CSV spreadsheet of all users.');
}

// ==========================================
// 7. CHAPTER 9 & 10
// ==========================================
function renderChapters9And10() {
  doc.addPage();
  addChapterHeader('9', 'Reporting & Binary Document Generation Pipelines');
  
  addParagraph('A robust reporting subsystem allows students, educators, and parents to export publication-grade PDF documents and CSV spreadsheets.');

  addSubHeading('Server-Side PDFKit Vector Engine (pdfService.ts)');
  addParagraph('Reports are compiled in-memory as native vector PDFs using PDFKit:');
  addBullet('Document Structure', 'Branded header banner, metadata block, evaluated skill profile, numbered career recommendations with justification text, and copyright footer.');
  addBullet('RFC-Compliant Headers', 'Dispatches Content-Type: application/pdf and Content-Disposition: attachment; filename="SkillPath_AI_Report_<name>.pdf".');
  addBullet('Sanitization', 'Filename characters are sanitized (/[^a-zA-Z0-9_-]/g, "_") to ensure compatibility across all operating systems.');

  addSubHeading('Client-Side Authenticated Blob Downloader');
  addParagraph('Instead of raw HTML anchor tags that can trigger browser pop-up blocks or blank tabs, the frontend uses an authenticated blob downloader (downloadReportFile in api.ts):');
  
  addCalloutBox(
    'Blob Download Workflow',
    '1. Dispatches fetch() with Authorization Bearer header.\n2. Receives binary response and executes res.blob().\n3. Creates in-memory object URL via window.URL.createObjectURL(blob).\n4. Programmatically clicks an anchor element to initiate clean native save dialog.\n5. Revokes object URL to eliminate memory leaks.',
    'emerald'
  );

  addChapterHeader('10', 'Database Schema & Data Model Specification');
  
  addParagraph('The database schema is defined in Prisma ORM (schema.prisma) targeting MySQL Workbench, with support for JSON structures and cascading relations.');

  const schemaTable = [
    ['Model Name', 'Primary Keys & Indexes', 'Relations & Notable Fields'],
    ['User', 'id (UUID, PK), email (Unique)', 'role (ENUM), xp, level, relations to profiles, skills, assessments'],
    ['StudentProfile', 'id (UUID), userId (Unique)', 'parentId -> User, teacherId -> User (Classroom cohort linking)'],
    ['TeacherProfile', 'id (UUID), userId (Unique)', 'userId -> User (Cascade delete)'],
    ['ParentProfile', 'id (UUID), userId (Unique)', 'userId -> User (Cascade delete)'],
    ['Assessment', 'id (UUID), userId (Index)', 'status ("IN_PROGRESS" | "COMPLETED"), answers (JSON)'],
    ['Skill', 'id (UUID), userId (Index)', 'name (String), score (Int: 0-100), userId -> User'],
    ['CareerRecommendation', 'id (UUID), userId (Index)', 'careerName, matchPercentage, reason (Text), requiredSkills (JSON)'],
    ['Roadmap', 'id (UUID), userId (Index)', 'title, milestones (JSON array of phase objects with item completion)'],
    ['Achievement', 'id (UUID), title (Unique)', 'title, description, badgeIcon ("compass", "award", "zap", etc.)'],
    ['UserAchievement', 'id (UUID), userId + achId', 'earnedAt (DateTime), links User to Achievement'],
    ['Streak', 'id (UUID), userId (Unique)', 'count (Int), lastActive (DateTime)']
  ];

  addTable(schemaTable[0], schemaTable.slice(1), [85, 120, 300]);
}

// ==========================================
// 8. CHAPTER 11 & 12
// ==========================================
function renderChapters11And12() {
  doc.addPage();
  addChapterHeader('11', 'RESTful API Endpoint Directory');
  
  addParagraph('The complete catalog of RESTful endpoints exposed by the Express backend (api.ts):');

  const apiTable = [
    ['Method', 'Endpoint', 'Auth & Roles', 'Description & Payload'],
    ['POST', '/api/auth/register', 'Public', 'Registers user; body: { name, email, password, role }'],
    ['POST', '/api/auth/login', 'Public', 'Validates credentials; returns JWT token + user profile'],
    ['POST', '/api/auth/forgot-password', 'Public', 'Sends password recovery OTP code (123456)'],
    ['POST', '/api/auth/verify-otp', 'Public', 'Verifies OTP code for account unlock'],
    ['POST', '/api/ai/chat', 'All Roles', 'Conversational mentor chat; body: { message }'],
    ['POST', '/api/ai/skill-gap', 'All Roles', 'Calculates delta vs 85% readiness benchmark'],
    ['POST', '/api/assessments/save', 'STUDENT', 'Saves active draft answers without finalizing'],
    ['POST', '/api/assessments/submit', 'STUDENT', 'Finalizes assessment; runs AI recommender & awards XP'],
    ['GET', '/api/student/profile', 'STUDENT', 'Retrieves student profile stats, XP, and level'],
    ['GET', '/api/student/skills', 'STUDENT', 'Fetches normalized 6-skill scores array'],
    ['GET', '/api/student/careers', 'STUDENT', 'Fetches top 3 career recommendation objects'],
    ['GET', '/api/student/roadmap', 'STUDENT', 'Fetches 4-phase milestone growth checklist'],
    ['POST', '/api/student/update-roadmap', 'STUDENT', 'Toggles milestone task; awards +20 XP on complete'],
    ['GET', '/api/student/achievements', 'STUDENT', 'Fetches earned badges array'],
    ['GET', '/api/ai/report/download', 'ALL ROLES', 'Streams vector career report PDF (accepts ?studentId)'],
    ['GET', '/api/teacher/students', 'TEACHER', 'Fetches linked classroom roster with top career match'],
    ['GET', '/api/teacher/analytics', 'TEACHER', 'Aggregates classroom-wide skill competency averages'],
    ['GET', '/api/teacher/report/:id', 'TEACHER, ADMIN', 'Streams student PDF report by studentId parameter'],
    ['GET', '/api/parent/child-progress', 'PARENT', 'Retrieves linked child profile, skills, and roadmap'],
    ['GET', '/api/admin/users', 'ADMIN', 'Lists all registered system accounts across all roles'],
    ['POST', '/api/admin/users/:id/role', 'ADMIN', 'Updates user role; body: { role: RoleEnum }'],
    ['GET', '/api/admin/analytics', 'ADMIN', 'Aggregates platform user counts and assessments total']
  ];

  addTable(apiTable[0], apiTable.slice(1), [45, 135, 95, 230]);

  addChapterHeader('12', 'Deployment, Setup & Operational Runbook');
  
  addSubHeading('Local Development & Execution');
  addParagraph('To start the entire SkillPath AI platform concurrently on Windows, execute from the workspace root:');
  
  addCalloutBox(
    'Startup Command',
    'npm run dev\nThis concurrently initiates the Express API backend on http://localhost:5000 and the Next.js frontend on http://localhost:3000.',
    'primary'
  );

  addSubHeading('Pre-Configured Test Accounts');
  addParagraph('If database auto-seeding is triggered, the following verified test accounts are created with password "password":');
  addBullet('Student', 'student@skillpath.ai (Level 1, 100 XP, 6 evaluated skills, AI Engineer recommendation)');
  addBullet('Teacher', 'teacher@skillpath.ai (Linked to student cohort with aggregated classroom averages)');
  addBullet('Parent', 'parent@skillpath.ai (Linked to student@skillpath.ai child profile)');
  addBullet('Admin', 'admin@skillpath.ai (Full administrative governance & role switcher privileges)');

  addSubHeading('Files to Omit from Public Version Control');
  addParagraph('Ensure the following files remain strictly excluded from public Git repositories: .env, backend/.env, frontend/.env.local, node_modules/, frontend/.next/, backend/dist/, and all *.log files.');
}

// ==========================================
// RUN COMPILATION
// ==========================================
renderCoverPage();
renderTableOfContents();
renderChapters1And2();
renderChapters3And4();
renderChapters5And6();
renderChapters7And8();
renderChapters9And10();
renderChapters11And12();

// Final page numbering & footers
const totalPages = doc.bufferedPageRange().count;
for (let i = 0; i < totalPages; i++) {
  doc.switchToPage(i);
  if (i > 0) {
    // Header
    doc.save()
      .fillColor(MUTED)
      .fontSize(7.5)
      .font('Helvetica-Bold')
      .text('SKILLPATH AI — PLATFORM DOCUMENTATION & TECHNICAL ARCHITECTURE', 45, 24)
      .restore();
    
    doc.save()
      .strokeColor(BORDER_COLOR)
      .lineWidth(0.5)
      .moveTo(45, 34)
      .lineTo(550, 34)
      .stroke()
      .restore();
    
    // Footer
    doc.save()
      .strokeColor(BORDER_COLOR)
      .lineWidth(0.5)
      .moveTo(45, 790)
      .lineTo(550, 790)
      .stroke()
      .restore();
    
    doc.save()
      .fillColor(MUTED)
      .fontSize(7.5)
      .font('Helvetica')
      .text('Confidential & Proprietary — SkillPath AI Inc. © 2026', 45, 800)
      .text(`Page ${i + 1} of ${totalPages}`, 450, 800, { align: 'right' })
      .restore();
  }
}

doc.end();

writeStream.on('finish', () => {
  const stats = fs.statSync(outputPath);
  console.log(`Report generated successfully at: ${outputPath}`);
  console.log(`Total Pages: ${totalPages}`);
  console.log(`File Size: ${(stats.size / 1024).toFixed(2)} KB`);
});
