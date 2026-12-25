# Contributing to SkillPath AI

> **Proprietary / Patent Pending Notice:** This repository is **All Rights Reserved** and not open-source software. It is provided for viewing and evaluation purposes only. Unauthorized copying, modification, or redistribution is prohibited—see [LICENSE](LICENSE).

External contributions are accepted **only** with prior written approval from the copyright holder (and, where applicable, written IP assignment / contributor agreement). If you would like to propose a fix or improvement, please contact the owner before opening a pull request or sharing modified copies.

## Getting Started

1. Fork the repository and clone your fork locally.
2. Install dependencies from the repository root:
   ```bash
   npm install
   ```
3. Copy the environment variable templates and configure local values:
   - `backend/.env.example` → `backend/.env`
   - `frontend/.env.example` → `frontend/.env.local`
4. Start both workspaces in development mode:
   ```bash
   npm run dev
   ```

## Branch & Pull Request Workflow

1. Create a descriptive branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   # or: fix/short-bug-description
   # or: docs/update-readme
   ```
2. Keep changes focused and minimal. Avoid modifying unrelated modules.
3. Verify your changes before opening a pull request:
   ```bash
   # Backend TypeScript check & tests
   cd backend
   npx tsc --noEmit
   npx ts-node src/tests/assessmentScoring.test.ts
   npx ts-node src/tests/assessmentIntegration.test.ts

   # Frontend production build
   cd ../frontend
   npm run build
   ```
4. Never commit `.env` files, API keys, credentials, or personal student data.
5. Open a Pull Request describing:
   - What changed and why
   - How you tested it
   - Any screenshots (for UI changes)

## Contribution Guidelines

- **TypeScript**: Maintain strict type safety (`strict: true` in both workspaces).
- **Assessment Integrity**: Any new questions added to `backend/src/data/questionBank.ts` must include a clear explanation, accurate competency mapping, and unambiguous single correct answer. Never expose answer keys to frontend API responses.
- **LLM & Fallback Parity**: Changes to `AICareerRecommendation` or prompt schemas in `backend/src/services/aiService.ts` should remain compatible with the deterministic local fallback engine.
- **Security**: Please review [SECURITY.md](SECURITY.md) before reporting vulnerabilities—do not disclose security issues in public GitHub issues.
