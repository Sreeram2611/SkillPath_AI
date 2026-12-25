# SkillPath AI

**AI-Powered Skill Discovery, Knowledge Assessment, and Career Recommendation Platform**

SkillPath AI is a full-stack TypeScript monorepo that evaluates students across six core competencies using an objective, server-graded MCQ assessment, visualizes results on an interactive six-axis SVG radar chart, and delivers personalized career recommendations and mentoring powered by **Google Gemini 1.5 Flash** with a deterministic rule-based fallback engine.

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.14-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![MySQL](https://img.shields.io/badge/MySQL-Database-4479A1?logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Gemini 1.5 Flash](https://img.shields.io/badge/Google%20Gemini-1.5%20Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: All Rights Reserved](https://img.shields.io/badge/License-All%20Rights%20Reserved-red.svg)](LICENSE)
[![Status: Patent Pending](https://img.shields.io/badge/Status-Patent%20Pending-orange.svg)](LICENSE)

> **Why this project stands out technically:** SkillPath AI deliberately separates **deterministic evaluation** (server-side MCQ scoring, competency math, grade boundaries, skill-gap deltas, anti-farming XP) from **LLM reasoning** (Gemini 1.5 Flash structured-JSON career recommendations and context-injected mentoring), backed by a zero-dependency local fallback so the platform remains functional even when the LLM API or MySQL is unavailable.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [How the AI Recommendation System Works](#how-the-ai-recommendation-system-works)
- [Gemini 1.5 Flash Integration & LLM Workflow](#gemini-15-flash-integration--llm-workflow)
- [Rule-Based Fallback Mechanism](#rule-based-fallback-mechanism)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Project Folder Structure](#project-folder-structure)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [Database Configuration & Migrations](#database-configuration--migrations)
- [Running Locally & Verification](#running-locally--verification)
- [API Endpoint Reference](#api-endpoint-reference)
- [Security Considerations](#security-considerations)
- [Future Improvements](#future-improvements)
- [Learning Outcomes & Technical Challenges](#learning-outcomes--technical-challenges)
- [License & Patent Notice](#license--patent-notice)
- [Author & Contact](#author--contact)

---

## Project Overview

SkillPath AI connects four stakeholder roles—**Students**, **Teachers**, **Parents**, and **Administrators**—in one web platform:

- Students complete a 4-step, server-graded knowledge assessment drawn from a 72-question bank (24 balanced MCQs per attempt).
- The backend computes competency percentages across **Analytical**, **Technical**, **Creative**, **Communication**, **Leadership**, and **Research** dimensions without exposing answer keys to the browser.
- Those verified scores feed a custom SVG radar chart, skill-gap analysis against a configurable 85% target benchmark, phased learning roadmaps, downloadable PDF reports, and LLM-generated career guidance.
- Teachers monitor cohort analytics and export CSV/PDF reports; Parents track their linked child's progress; Administrators manage user roles and view platform-wide metrics.

---

## Problem Statement

Students—especially in NGO-supported or underserved schools—often lack access to structured career counseling and objective feedback on their strengths. Common guidance tools rely on self-reported sliders ("rate your coding skill 1–10"), which conflate personal confidence with actual knowledge and produce unreliable career suggestions.

**SkillPath AI addresses this by:**
1. Replacing self-rated knowledge sliders with **objectively graded multiple-choice questions** evaluated exclusively on the backend.
2. Separating **student interests and learning style** (preference inputs) from **measured competency scores** (knowledge marks).
3. Pairing **Gemini 1.5 Flash** personalization with a **deterministic fallback engine** so deployments with limited connectivity or no API key still work reliably.
4. Giving educators and parents shared, role-scoped visibility into student progress and downloadable PDF summaries.

---

## Key Features

- **Knowledge-Based 4-Step Assessment Engine**
  - Reusable bank of **72 MCQs** (12 per competency) across 6 dimensions in `backend/src/data/questionBank.ts`.
  - Serves a balanced **24-question session** (4 per competency, deterministic seeded shuffle per user) across 4 steps: *Interests & Foundational Knowledge*, *Analytical Thinking*, *Technical & Academic Knowledge*, and *Applied Competencies & Final Submission*.
  - Draft auto-save and resume (`IN_PROGRESS` records) keep the assigned question set intact across refreshes.
  - Answer keys and explanations are stripped server-side before delivery; grading runs strictly on the backend (1 mark correct, 0 incorrect/unanswered, no negative marking).
  - Educational grade mapping: `A+` (90–100%), `A` (80–89%), `B` (70–79%), `C` (60–69%), `D` (40–59%), `F` (0–39%).
- **Interactive Evaluated Skill Index**
  - Custom trigonometric six-axis SVG radar chart (`SkillRadarChart.tsx`) with **Radar** and **Bar** view toggles, vertex hover tooltips, and percentage readouts.
  - Displays an unassessed empty state before a student completes their first assessment.
- **LLM Career Recommendations & Mentor Chatbot**
  - Structured career recommendations (`careerName`, `matchPercentage`, `reason`, `requiredSkills`, `futureDemand`, `salaryRange`, `educationPath`) generated by Gemini 1.5 Flash or the rule-based fallback.
  - Context-aware AI Mentor chatbot embedded in the student dashboard.
- **Skill-Gap Analysis & Growth Roadmaps**
  - Compares student competency scores against a platform-defined `85%` target benchmark (`gap = max(0, 85 - currentScore)`).
  - 4-phase interactive checklist roadmaps (*Beginner → Intermediate → Advanced → Career Ready*) with persistent completion tracking.
- **Gamification with Anti-Farming XP**
  - Awards `+300 XP` for the first completed assessment and `+30 XP` for retakes to discourage XP farming.
  - Dynamic leveling (`floor(xp / 500) + 1`), streak model, and achievement records (`Explorer`, `Skill Master`, `Fast Learner`, `Career Ready`).
- **Multi-Role Portals (RBAC)**
  - **Student (`/dashboard`, `/assessment`)**: Grade scorecard, radar chart, AI career matches, skill-gap modal, roadmap, mentor chat, PDF report download, copyable Markdown portfolio summary.
  - **Teacher (`/teacher`)**: Linked student roster, search, cohort skill averages bar chart (Recharts), CSV cohort export, individual student PDF reports.
  - **Parent (`/parent`)**: Linked child profile, skill summary, career matches, roadmap progress, downloadable PDF report.
  - **Admin (`/admin`)**: Platform statistics, searchable user directory, role management (`STUDENT`, `TEACHER`, `PARENT`, `ADMIN`), CSV export, platform documentation PDF link.
- **Server-Side PDF Reporting**
  - Dynamic A4 student reports generated via `pdfkit` (`backend/src/services/pdfService.ts`), including evaluation grade/marks (when available), competency percentages, benchmark gaps, and career pathways.
- **Dual Persistence Mode**
  - Connects to MySQL via Prisma ORM when available, and automatically falls back to an in-memory `MockDB` (`backend/src/db.ts`) if MySQL is unreachable at startup.

---

## How the AI Recommendation System Works

1. **Input Separation**: After submission, `assessmentController.ts` keeps measured competency scores (`0–100`) distinct from subjective context (`interests`, `learningStyle`).
2. **Deterministic Pre-Processing**: `evaluateStudentSubmission()` computes exact marks, overall percentage, educational grade, strongest competency, topic-level feedback, and competencies below 70%.
3. **Recommendation Generation**: `generateCareerRecommendations(profileContext, skillScores)` passes both the verified score map and profile context to **Gemini 1.5 Flash** (or to the local rule engine if unavailable).
4. **Post-Processing & Persistence**: The returned `AICareerRecommendation[]` array and generated 4-phase roadmap milestones are saved to the database (or `MockDB`) and served to the student, parent, and teacher portals.

---

## Gemini 1.5 Flash Integration & LLM Workflow

All LLM calls are encapsulated in [`backend/src/services/aiService.ts`](backend/src/services/aiService.ts) using the official `@google/generative-ai` SDK (`^0.11.0`) targeting `gemini-1.5-flash`.

### 1. Structured Career Recommendation Prompting
- Injects the student's evaluated `skillScores` JSON (`0–100` scale) and profile context (`interests`, `learningStyle`, `grade`, `overallPercentage`, `strongestCompetency`).
- Uses role-framing (*"Act as an expert EdTech Career Counselor"*) and **schema-constrained output instructions**, embedding the TypeScript `AICareerRecommendation` interface directly inside the prompt and asking for strictly **3 JSON objects** with no markdown fences.
- **Defensive Output Parsing**: Strips optional leading/trailing ` ```json ` / ` ``` ` wrappers before running `JSON.parse()`, validates `Array.isArray(careers) && careers.length > 0`, and catches any SDK, network, quota, or JSON parse failure to fall back gracefully.

### 2. Context-Injected AI Mentor Chat
- Injects the student's `name`, current `skills`, and active `careers` array directly into the prompt alongside the latest `userMessage`.
- Constrains response length and tone (*"friendly, highly encouraging, and brief (2–4 sentences)"*) and instructs the model to suggest concrete learning resources.

### Honest Scope Note
This implementation uses **direct prompt engineering, context injection, and structured JSON output parsing** against `gemini-1.5-flash`. It does **not** use RAG, vector databases, autonomous agents, fine-tuning, tool calling, or an automated LLM evaluation framework.

### Why Deterministic Logic Is Kept Separate from the LLM
- **No LLM grading of objective MCQs**: Correctness, marks, competency percentages, and grades are computed strictly by `questionBank.ts` to guarantee reproducibility, zero hallucinated scores, and zero latency/API cost during grading.
- **No LLM arithmetic for skill gaps**: Benchmark deltas (`max(0, 85 - currentScore)`) are computed directly in `aiController.ts`.
- **LLM is reserved for open-ended synthesis**: Career rationale explanations, educational pathway prose, and conversational mentoring.

---

## Rule-Based Fallback Mechanism

When `GEMINI_API_KEY` is empty, the Gemini API throws an error (rate limit, timeout, network outage), or the model returns unparseable JSON, `aiService.ts` automatically falls back without failing the user request:

- **`getLocalRecommendations(answers, skillScores)`**: Sorts the score map to identify primary and secondary strengths and returns tailored recommendation sets (e.g., *AI Engineer / Software Engineer / Data Scientist* for technical & quantitative profiles; *Graphic Designer / Product Manager* for design/communication profiles; *Entrepreneur / Research Scientist* otherwise).
- **`getLocalChatbotResponse(message, profile)`**: Matches user message keywords (`hello`/`hi`, `career`/`best`/`job`, `skill`/`learn`/`improve`, `course`/`study`/`certification`) and injects the student's name, top career match, and match percentage into a deterministic mentor reply.

This design makes the platform resilient for classroom demos, offline/low-connectivity NGO setups, and CI verification without requiring paid API credentials.

---

## System Architecture

```mermaid
flowchart TB
    User["User Browser (Student / Teacher / Parent / Admin)"]

    subgraph Frontend["Frontend — Next.js 15 App Router (Port 3000)"]
        Pages["Pages: /, /auth/*, /assessment, /dashboard, /teacher, /parent, /admin"]
        Radar["Custom SVG 6-Axis SkillRadarChart"]
        Recharts["Recharts Cohort Analytics (Teacher)"]
        APIClient["Typed Fetch Client (src/lib/api.ts)"]
    end

    subgraph Backend["Backend — Express.js + TypeScript (Port 5000)"]
        Router["REST API Router (/api/*)"]
        MW["JWT Auth + Role Middleware"]
        Controllers["Controllers: auth, assessment, student, teacher, parent, admin, ai"]
        QBank["Question Bank & Deterministic Grader (72 MCQs)"]
        AIService["AI Service (Gemini 1.5 Flash + Rule Fallback)"]
        PDFService["PDFKit Report Generator"]
    end

    subgraph External["External Services & Persistence"]
        Gemini["Google Gemini 1.5 Flash API"]
        RuleFB["Local Rule-Based Fallback"]
        MySQL["MySQL via Prisma ORM"]
        MockDB["In-Memory MockDB Fallback"]
    end

    User --> Pages
    Pages --> Radar
    Pages --> Recharts
    Pages --> APIClient
    APIClient -->|"/api/* rewrite proxy (next.config.js)"| Router
    Router --> MW
    MW --> Controllers
    Controllers --> QBank
    Controllers --> AIService
    Controllers --> PDFService
    AIService -->|"GEMINI_API_KEY set"| Gemini
    AIService -->|"Missing key / error"| RuleFB
    Controllers --> MySQL
    Controllers -.->|"DB unreachable"| MockDB
```

Additional sequence and ER diagrams are available in [`docs/architecture/overview.md`](docs/architecture/overview.md).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js `15` (App Router), React `19`, TypeScript `5.4`, Tailwind CSS `3.4`, Framer Motion `11`, Lucide React, Recharts `2.12`, custom SVG radar chart |
| **Backend** | Node.js, Express `4.19`, TypeScript `5.4`, `ts-node-dev`, `cors`, `dotenv` |
| **Database & ORM** | MySQL with Prisma ORM `5.14` (`@prisma/client`), automatic in-memory `MockDB` fallback |
| **AI / LLM** | Google Gemini `1.5 Flash` via `@google/generative-ai ^0.11.0`, deterministic local rule-based fallback |
| **Authentication & Security** | JSON Web Tokens (`jsonwebtoken 9`), `bcryptjs` (10 salt rounds), role-based access control (`STUDENT`, `TEACHER`, `PARENT`, `ADMIN`) |
| **Reporting & Visualization** | `pdfkit 0.15` (server-side A4 PDF generation), client-side CSV export, custom SVG radar chart, Recharts |
| **Monorepo Tooling** | npm Workspaces (`frontend`, `backend`), `concurrently` |

---

## Project Folder Structure

```text
SkillPath-AI/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma                     # MySQL schema (11 models, Role enum)
│   ├── scripts/
│   │   └── generate_platform_documentation.js# Optional PDFKit blueprint generator
│   ├── src/
│   │   ├── controllers/                      # auth, assessment, student, teacher, parent, admin, ai
│   │   ├── data/
│   │   │   └── questionBank.ts               # 72 MCQs, sanitizer, balanced selector, grader
│   │   ├── middleware/
│   │   │   └── authMiddleware.ts             # JWT verification & requireRole RBAC guard
│   │   ├── routes/
│   │   │   └── api.ts                        # Centralized REST route registration
│   │   ├── services/
│   │   │   ├── aiService.ts                  # Gemini 1.5 Flash + deterministic fallbacks
│   │   │   └── pdfService.ts                 # PDFKit student report generator
│   │   ├── tests/
│   │   │   ├── assessmentScoring.test.ts     # Unit tests (question bank, scoring, grades)
│   │   │   └── assessmentIntegration.test.ts # Controller integration & security tests
│   │   ├── db.ts                             # Prisma client + MockDB fallback & seed data
│   │   └── index.ts                          # Express bootstrap, MySQL check, auto-seeding
│   ├── .env.example                          # Backend env template
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── public/
│   │       
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/page.tsx                # Admin console
│   │   │   ├── assessment/page.tsx           # 4-step MCQ assessment wizard & scorecard
│   │   │   ├── auth/
│   │   │   │   ├── login/page.tsx            # Login & simulated OTP reset UI
│   │   │   │   └── register/page.tsx         # Role registration & parent/teacher linking
│   │   │   ├── dashboard/page.tsx            # Student dashboard, radar, roadmaps, chat
│   │   │   ├── parent/page.tsx               # Parent progress monitor
│   │   │   ├── teacher/page.tsx              # Teacher analytics & student roster
│   │   │   ├── globals.css
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx                      # Landing page
│   │   ├── components/
│   │   │   └── charts/
│   │   │       └── SkillRadarChart.tsx       # Pure SVG 6-axis radar & bar toggle
│   │   └── lib/
│   │       └── api.ts                        # Frontend API helpers & token storage
│   ├── .env.example                          # Frontend env template
│   ├── next.config.js                        # /api/* rewrite proxy to backend:5000
│   ├── tailwind.config.js
│   ├── package.json
│   └── tsconfig.json
├── docs/
│   ├── architecture/
│       └── overview.md                       # Detailed sequence, flow & ER diagrams
├── .env.example                              # Root env reference template
├── .gitignore
├── CONTRIBUTING.md
├── DEPLOYMENT_GUIDE.md
├── LICENSE
├── SECURITY.md
├── package.json                              # npm workspaces root scripts
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** `18+` (with `npm`)
- **MySQL** `8+` or **MariaDB** *(optional for quick evaluation—backend falls back to in-memory `MockDB` if MySQL is not running)*
- **Google Gemini API Key** *(optional—backend falls back to the rule-based engine if omitted)*

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/Sreeram2611/SkillPath_AI.git
cd SkillPath_AI
npm install
```

Because this repository uses **npm workspaces**, running `npm install` at the root installs dependencies for both `frontend` and `backend`.

---

## Environment Variables

Copy the provided example templates (never commit real `.env` files):

```bash
# Backend environment
cp backend/.env.example backend/.env

# Frontend environment (optional for local dev)
cp frontend/.env.example frontend/.env.local
```

On Windows PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

| Variable | File | Required | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | `backend/.env` | No (default `5000`) | Express API server port |
| `DATABASE_URL` | `backend/.env` (and root `.env` if running Prisma CLI from root) | For MySQL | MySQL URL: `mysql://<USER>:<PASSWORD>@localhost:3306/skillpath_ai` |
| `JWT_SECRET` | `backend/.env` | Strongly recommended | Random secret used to sign/verify JWTs |
| `GEMINI_API_KEY` | `backend/.env` | Optional | Google Gemini API key for `gemini-1.5-flash`. Leave empty for fallback mode |
| `NEXT_PUBLIC_API_URL` | `frontend/.env.local` | Optional | Public API base URL reference for deployments |

---

## Database Configuration & Migrations

1. Create an empty MySQL database named `skillpath_ai`.
2. Set `DATABASE_URL` in `backend/.env`.
3. Push the Prisma schema and generate the client:

```bash
cd backend
npx prisma db push
npx prisma generate
```

Or run from the repository root (if `DATABASE_URL` is exported or present in a root `.env`):

```bash
npx prisma db push --schema=./backend/prisma/schema.prisma
npx prisma generate --schema=./backend/prisma/schema.prisma
```

On first startup with an empty MySQL database, `backend/src/index.ts` automatically seeds sample achievements and demo accounts (`student@skillpath.ai`, `teacher@skillpath.ai`, `parent@skillpath.ai`, `admin@skillpath.ai`). If MySQL is unreachable, the server logs a warning and starts in `MockDB` mode with equivalent seeded data.

---

## Running Locally & Verification

### Start Both Servers Concurrently

```bash
npm run dev
```

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000` (health response at `GET /` includes `dbConnected` status)

Or run individually:

```bash
npm run dev:backend   # Express API on :5000
npm run dev:frontend  # Next.js dev server on :3000
```

### Build & Type-Check

```bash
npm run build         # Builds backend (tsc) and frontend (next build)
```

### Run Assessment Unit & Integration Tests

```bash
cd backend
npx ts-node src/tests/assessmentScoring.test.ts
npx ts-node src/tests/assessmentIntegration.test.ts
```

---

## API Endpoint Reference

All API endpoints are mounted under `/api` in [`backend/src/routes/api.ts`](backend/src/routes/api.ts) (plus `GET /` server status on the Express root).

### Public Authentication Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Create user account (links `parentEmail` / `teacherEmail` for students) |
| `POST` | `/api/auth/login` | Authenticate user and return 7-day JWT + user summary |
| `POST` | `/api/auth/forgot-password` | Simulated OTP password reset flow *(dev/demo only)* |
| `POST` | `/api/auth/verify-otp` | Verify simulated OTP code *(dev/demo only)* |

### Assessment Engine (`STUDENT`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/assessments/questions` | Fetch balanced 24-question set (answer keys & explanations stripped) |
| `POST` | `/api/assessments/save` | Save or update `IN_PROGRESS` draft answers, interests, and learning style |
| `POST` | `/api/assessments/submit` | Grade answers server-side, compute competency scores/grade, generate recommendations & roadmap, award XP |
| `GET` | `/api/assessments/latest` | Retrieve latest completed evaluation scorecard *(also accessible to Teacher/Parent/Admin)* |
| `GET` | `/api/assessments/history` | List previous completed assessment attempts |

### Student Portal (`STUDENT`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/student/profile` | Profile, XP, level, streak count, achievements count, completed assessment count |
| `GET` | `/api/student/skills` | Evaluated competency scores (`0–100`) |
| `GET` | `/api/student/careers` | Persisted AI / fallback career recommendations |
| `GET` | `/api/student/roadmap` | Active 4-phase learning roadmap |
| `POST` | `/api/student/update-roadmap` | Toggle milestone completion state |

### AI & Reporting (Authenticated)
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/ai/chat` | Any authenticated | Send message to Gemini mentor chatbot (with keyword fallback) |
| `POST` | `/api/ai/skill-gap` | Any authenticated | Compare required career skills against the `85%` benchmark |
| `GET` | `/api/ai/report/download` | `STUDENT`, `PARENT`, `TEACHER`, `ADMIN` | Stream generated PDF student report |

### Teacher, Parent & Admin Portals
| Method | Endpoint | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/teacher/students` | `TEACHER` | List linked students with skills and top career match |
| `GET` | `/api/teacher/analytics` | `TEACHER` | Cohort average skills and career distribution |
| `GET` | `/api/teacher/report/:studentId` | `TEACHER`, `ADMIN` | Stream PDF report for a specific student |
| `GET` | `/api/parent/child-progress` | `PARENT` | Linked child profile, skills, careers, roadmap, and achievements |
| `GET` | `/api/admin/users` | `ADMIN` | List all registered users (without password hashes) |
| `POST` | `/api/admin/users/:id/role` | `ADMIN` | Update a user's RBAC role |
| `GET` | `/api/admin/analytics` | `ADMIN` | Role counts and completed assessment totals |

---

## Security Considerations

Key protections implemented:
- Passwords hashed with `bcryptjs` (10 salt rounds).
- Answer keys and explanations kept strictly on the backend and stripped before sending questions to the client.
- Client-supplied scores are ignored; marks, percentages, grades, and XP deltas are computed exclusively server-side.
- JWT authentication (`authMiddleware`) and role-based route guards (`requireRole`).
- Secrets loaded via environment variables and excluded by `.gitignore`.

Before deploying publicly, review the hardening checklist in [`SECURITY.md`](SECURITY.md)—in particular, removing the demo password bypass and hardcoded fallback `JWT_SECRET`, replacing the simulated OTP flow, restricting self-registration roles, tightening CORS origins, removing query-string JWT support in favor of header/short-lived signed URLs, and enforcing student-ownership checks on report download endpoints.

---

## Future Improvements

- **Align fallback skill keys directly with canonical competency names**: `getLocalRecommendations()` currently inspects legacy keys (`Coding`, `Mathematics`, `Problem Solving`, `Design Thinking`, `Communication`) via alias writes; refactoring it to branch natively on `Analytical`, `Technical`, `Creative`, `Communication`, `Leadership`, and `Research` will remove legacy duplication.
- **Mount `/api/student/achievements` route**: `getStudentAchievements` is implemented in `studentController.ts` and referenced by `frontend/src/lib/api.ts`, but not yet registered in `backend/src/routes/api.ts`.
- **Structured LLM output validation**: Add schema validation (e.g., Zod) and retry/repair handling for Gemini JSON responses, plus configurable temperature/safety settings.
- **Database transactions**: Wrap multi-table assessment submission writes in `prisma.$transaction()` for atomic persistence.
- **Dynamic difficulty & academic-level filtering**: Filter `questionBank.ts` selections by each student's selected academic level (`Foundational`, `High School`, `College`).
- **Assessment comparison view**: Overlay multiple completed attempts on the SVG radar chart to visualize competency growth over time.
- **Production auth hardening**: Remove demo bypasses, enforce ownership checks, switch to HTTP-only cookies or short-lived refresh tokens, and integrate real SMTP/email OTP delivery.
- **Automated CI pipeline**: Add GitHub Actions workflows running TypeScript checks, Next.js build, and the backend test suites on every PR.

---

## Learning Outcomes & Technical Challenges

- **Designing Reliable LLM Integration**: Handling markdown-wrapped JSON, missing API keys, and transient API errors without breaking user flows by combining defensive JSON parsing with a deterministic fallback engine.
- **Separating Probabilistic AI from Deterministic Grading**: Ensuring objective knowledge tests are scored deterministically from server-side answer keys rather than delegating grading to an LLM.
- **Prompt Context Engineering**: Structuring prompt inputs to keep evaluated competency scores cleanly separated from student preference data and embedding explicit TypeScript output schemas.
- **Dual-Mode Full-Stack Engineering**: Supporting both MySQL/Prisma persistence and an in-memory `MockDB` fallback so the full app remains demonstrable without external database infrastructure.
- **Custom Data Visualization**: Building a responsive six-axis SVG radar chart using polar-to-cartesian trigonometry directly in React, avoiding extra charting overhead while supporting interactive tooltips and view toggles.
- **Full-Stack Security Auditing**: Identifying real-world gaps between local demo conveniences (fallback secrets, test OTPs, query-string tokens) and production-grade security practices.

---

## License & Patent Notice

**Copyright © 2026 `Sreeram Palani`. All Rights Reserved. Patent Pending.**

This repository is **proprietary and source-available for review and evaluation only**. It is **not** open-source software. Copying, modifying, distributing, sublicensing, creating derivative works, or using this software or any claimed invention commercially without prior express written permission from the copyright holder is strictly prohibited.

No express or implied patent or copyright license is granted. See [LICENSE](LICENSE) for full terms.

---

## Author & Contact

- **Author**: `Sreeram Palani`
- **GitHub**: `https://github.com/Sreeram2611`
- **LinkedIn**: `https://www.linkedin.com/in/sreeramsp/`
- **Portfolio**: `https://sreerampalani.vercel.app/`

*For licensing, collaboration, or permission inquiries, please contact the author directly.*
