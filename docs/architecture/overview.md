# SkillPath AI — Architecture Deep Dive

This document complements the root [README.md](../../README.md) with detailed diagrams and implementation notes based directly on the current codebase.

## 1. End-to-End Request & Proxy Architecture

All browser API calls target relative `/api/*` paths. During local development, `frontend/next.config.js` rewrites `/api/:path*` to `http://localhost:5000/api/:path*`.

```mermaid
flowchart LR
    Browser["Browser Client (Desktop / Mobile)"]
    Next["Next.js 15 App Router (:3000)"]
    Express["Express.js API Server (:5000)"]
    Auth["authMiddleware + requireRole"]
    Assess["Assessment Engine (questionBank.ts)"]
    AISvc["AI Service (aiService.ts)"]
    Gemini["Google Gemini 1.5 Flash API"]
    Fallback["Deterministic Rule Engine"]
    PDF["PDFKit Service (pdfService.ts)"]
    DB["Prisma ORM / MySQL"]
    Mock["In-Memory MockDB Fallback"]

    Browser --> Next
    Next -->|"/api/* rewrite proxy"| Express
    Express --> Auth
    Auth --> Assess
    Auth --> AISvc
    Auth --> PDF
    AISvc -->|"GEMINI_API_KEY configured"| Gemini
    AISvc -->|"Key missing or API/JSON error"| Fallback
    Assess --> DB
    Assess -.->|"MySQL unreachable"| Mock
```

## 2. LLM Integration & Fallback Sequence

Both AI features live in `backend/src/services/aiService.ts` using `@google/generative-ai` (`gemini-1.5-flash`).

```mermaid
sequenceDiagram
    participant S as Student Client
    participant API as Express Controller
    participant QB as questionBank.ts
    participant AI as aiService.ts
    participant LLM as Gemini 1.5 Flash
    participant FB as Local Rule Engine
    participant DB as MySQL / MockDB

    S->>API: POST /api/assessments/submit
    API->>QB: evaluateStudentSubmission(studentAnswers, activeQuestionIds)
    QB-->>API: Marks, Grade, 6 Competency Scores (0-100)
    API->>AI: generateCareerRecommendations(profileContext, skillScores)
    alt GEMINI_API_KEY configured & reachable
        AI->>LLM: Structured JSON prompt (scores + interests + style)
        LLM-->>AI: JSON array of 3 AICareerRecommendation objects
        AI->>AI: Strip markdown code fences & validate Array.isArray
    else Key absent, timeout, or invalid JSON
        AI->>FB: getLocalRecommendations(answers, skillScores)
        FB-->>AI: Deterministic career recommendations
    end
    AI-->>API: AICareerRecommendation[]
    API->>AI: generateRoadmapForCareer(topCareer)
    AI-->>API: 4-phase milestone roadmap
    API->>DB: Persist assessment, skills, careers, roadmap, XP
    API-->>S: Evaluation scorecard + recommendations + XP
```

## 3. Relational Data Model (`backend/prisma/schema.prisma`)

```mermaid
erDiagram
    User ||--o| StudentProfile : has
    User ||--o| TeacherProfile : has
    User ||--o| ParentProfile : has
    User ||--o{ StudentProfile : "parents (ParentToStudent)"
    User ||--o{ StudentProfile : "teaches (TeacherToStudent)"
    User ||--o{ Assessment : completes
    User ||--o{ Skill : holds
    User ||--o{ CareerRecommendation : receives
    User ||--o{ Roadmap : tracks
    User ||--o{ UserAchievement : earns
    User ||--o| Streak : maintains
    Achievement ||--o{ UserAchievement : awarded_as

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        string role "STUDENT, TEACHER, PARENT, ADMIN"
        int xp
        int level
    }
    StudentProfile {
        string id PK
        string userId FK
        string parentId FK
        string teacherId FK
        string classId
    }
    Assessment {
        string id PK
        string userId FK
        string status "IN_PROGRESS or COMPLETED"
        json answers
    }
    Skill {
        string id PK
        string userId FK
        string name
        int score "0-100"
    }
    CareerRecommendation {
        string id PK
        string userId FK
        string careerName
        int matchPercentage
        text reason
        json requiredSkills
        string futureDemand
        string salaryRange
        text educationPath
    }
    Roadmap {
        string id PK
        string userId FK
        string title
        json milestones
    }
```

## 4. Assessment Evaluation Pipeline

1. **Question Serving (`GET /api/assessments/questions`)**:
   - Checks for an existing `IN_PROGRESS` assessment draft to keep the same question set across reloads.
   - Otherwise calls `getBalancedAssessmentQuestions(userId)` to select **24 balanced questions** (4 per competency across Steps 1–4) from the **72-question bank** (12 per competency).
   - Calls `sanitizeQuestionsForClient()` to strip `correctAnswer` and `explanation` before returning JSON.
2. **Draft Persistence (`POST /api/assessments/save`)**:
   - Stores `studentAnswers`, `activeQuestionIds`, `interests`, and `learningStyle` in the `IN_PROGRESS` assessment record.
3. **Deterministic Grading (`POST /api/assessments/submit`)**:
   - Client-submitted scores are never accepted or trusted.
   - `evaluateStudentSubmission()` grades each answer strictly against `QUESTION_BANK` answer keys (1 mark correct, 0 incorrect/unanswered, no negative marking).
   - Computes per-competency percentages (`0–100`), overall percentage, educational grade (`A+` through `F`), topic-level feedback, and recommended next steps.
   - Writes canonical competency names (`Analytical`, `Technical`, `Creative`, `Communication`, `Leadership`, `Research`) alongside backward-compatible aliases (`Coding`, `Mathematics`, `Problem Solving`, `Design Thinking`, `Critical Thinking`).
   - Awards **+300 XP** for the first completed assessment and **+30 XP** for retakes to prevent XP farming.

## 5. Design Boundary: AI vs. Deterministic Logic

| Responsibility | Execution Path | Rationale |
| :--- | :--- | :--- |
| MCQ grading & marks | Deterministic (`questionBank.ts`) | Objective answers must never rely on probabilistic LLM output |
| Grade boundaries & competency % | Deterministic (`questionBank.ts`) | Reproducible, auditable calculations |
| Skill-gap delta (`max(0, 85 - score)`) | Deterministic (`aiController.ts`) | Consistent target comparison across students |
| Career explanations & path suggestions | Gemini 1.5 Flash (`aiService.ts`) with rule-based fallback | Rich natural-language personalization with guaranteed availability |
| Career mentor Q&A | Gemini 1.5 Flash (`aiService.ts`) with keyword fallback | Conversational guidance grounded in student profile context |
| Roadmap milestone generation | Deterministic (`generateRoadmapForCareer`) | Reliable structured checklist templates |
| PDF report generation | Deterministic (`pdfService.ts` via PDFKit) | Consistent printable output |
