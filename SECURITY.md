# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **SkillPath AI**, please **do not** open a public GitHub issue.

Instead, report it privately via one of the following:
- GitHub Security Advisories ("Report a vulnerability" in the repository's **Security** tab)
- Email: `sreeramsp06@gmail.com`

Please include:
1. A clear description of the vulnerability and potential impact.
2. Steps to reproduce or a proof-of-concept.
3. Affected files, endpoints, or versions.

## Security Architecture Summary

- **Secrets Management**: API keys (`GEMINI_API_KEY`), database connection strings (`DATABASE_URL`), and signing keys (`JWT_SECRET`) are loaded from server-side environment variables and excluded from version control via `.gitignore`.
- **Password Hashing**: Passwords are hashed using `bcryptjs` with 10 salt rounds.
- **Assessment Integrity**: Question answer keys and explanations remain exclusively on the backend (`backend/src/data/questionBank.ts`). The `/api/assessments/questions` endpoint sanitizes responses before sending them to clients, and final scores/grades are computed strictly server-side.
- **Role-Based Access Control**: Protected routes verify JWT signatures (`authMiddleware`) and enforce role checks (`requireRole`) across `STUDENT`, `TEACHER`, `PARENT`, and `ADMIN`.

## Known Development-Mode Caveats (Harden Before Production)

This repository includes development/demo conveniences that **must** be hardened before any public or production deployment:

1. **Remove Demo Password Bypass**: `backend/src/controllers/authController.ts` currently accepts literal `'password'` during login alongside `bcrypt.compare`. Remove that bypass before deploying.
2. **Require `JWT_SECRET`**: Both `authController.ts` and `authMiddleware.ts` include a hardcoded fallback secret when `JWT_SECRET` is unset. Require a strong environment-provided secret and fail startup if missing.
3. **Replace Simulated Password Reset OTP**: `forgotPassword` and `verifyOtp` use a hardcoded `'123456'` test code. Replace with cryptographically random, expiring, hashed OTPs delivered over an email provider.
4. **Restrict Self-Registration Roles**: `POST /api/auth/register` accepts the `role` field from the request body. Enforce an explicit allowlist on the server (e.g., disallow self-registering as `ADMIN`).
5. **Avoid Query-String Tokens in Production**: `authMiddleware` accepts `?token=<jwt>` to enable direct browser PDF downloads. In production, prefer `Authorization` headers with `fetch` + Blob downloads or short-lived signed download tokens to prevent JWT exposure in access logs and browser history.
6. **Configure Explicit CORS Origins**: Restrict `cors()` in `backend/src/index.ts` to trusted frontend origin(s) rather than wildcard access.
7. **Verify Resource Ownership**: Enforce parent/teacher-to-student relationship checks on report download endpoints accepting a `studentId` parameter.
8. **Rotate Seeded Accounts**: Remove or disable seeded demo accounts (`student@skillpath.ai`, `teacher@skillpath.ai`, `parent@skillpath.ai`, `admin@skillpath.ai`) in production environments.
