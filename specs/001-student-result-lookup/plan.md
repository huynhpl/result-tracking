# Implementation Plan: Student Result Lookup System

**Branch**: `001-student-result-lookup` | **Date**: 2026-06-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-student-result-lookup/spec.md`

**Note**: Architecture constrained to Netlify-deployable stack (static SPA +
serverless Netlify Functions + Supabase PostgreSQL). User instruction: "Lựa chọn
kiến trúc có thể cài đặt và deploy trực tiếp lên netlify".

## Summary

Build a web application that allows students to look up their exam results by
logging in with their student ID and date of birth, and allows instructors to
manage (create, edit, delete, import) those results via an admin interface.
Data is persisted in Supabase PostgreSQL; all server logic runs as Netlify
Functions; the UI is a React + Vite SPA deployed as a Netlify static site.

## Technical Context

**Language/Version**: JavaScript/TypeScript — Node.js 20 (Netlify Functions),
React 18 + Vite 5 (frontend)

**Primary Dependencies**:

- `@supabase/supabase-js` — database client
- `xlsx` (SheetJS) — Excel parsing in Netlify Functions
- `recharts` — grade distribution charts
- `netlify-cli` — local dev + deployment
- `jsonwebtoken` — JWT issuance and verification
- `cookie` — httpOnly cookie parsing in Functions
- `vitest` + `@testing-library/react` — unit and component tests

**Storage**: Supabase PostgreSQL (free tier) — schema in `supabase/migrations/`

**Testing**: Vitest (unit), Playwright (E2E), Supabase local emulator (integration)

**Target Platform**: Netlify (static hosting + serverless Functions); Supabase
cloud (database)

**Project Type**: Web application (SPA + serverless API)

**Performance Goals**:

- Student login + result list load: < 10 seconds (SC-001)
- Excel import of 100-row class: < 30 seconds (SC-002)

**Constraints**:

- No persistent server process (Netlify Functions are stateless)
- All secrets in Netlify environment variables — no hardcoded credentials in source
- Dependency versions pinned in `package-lock.json`
- Vietnamese UTF-8 throughout; no server-side transliteration

**Scale/Scope**: Single institution, ~hundreds of students, ~dozens of credit
classes per semester. Netlify free tier sufficient.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
| --- | --- | --- |
| I. Data Integrity First | PASS | FR-009/010: Excel validation before persist; FR-013: score range 0-10; transaction per import; AuditLog on every mutation |
| II. Traceability & Observability | PASS | AuditLog entity; structured JSON logging in Functions; import summary report per FR-009 |
| III. Test-First Development | PASS | Tasks will follow TDD: tests written first, confirmed failing, then implementation |
| IV. Simplicity & YAGNI | PASS | React+Vite, single serverless API, Supabase — no microservices, no ORM abstraction |
| V. Accessibility & Correctness of Output | PASS | Vietnamese UTF-8; institutional Excel template columns respected exactly |

**Post-design re-check**: No violations introduced in Phase 1 design. Score
validation rules enforced by database CHECK constraints (Principle I). AuditLog
modeled as append-only (Principle II). GPA stored as-is per clarification
(no silent coercion, Principle I).

## Project Structure

### Documentation (this feature)

```text
specs/001-student-result-lookup/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Phase 0 architectural decisions
├── data-model.md        # Phase 1 entity model
├── quickstart.md        # Phase 1 end-to-end validation guide
├── contracts/
│   └── api.md           # Netlify Function API contracts
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── components/      # Shared UI components
│   ├── pages/           # Login, StudentResults, AdminDashboard, Stats
│   ├── services/        # API client wrappers (auth, results, import, stats)
│   └── hooks/           # useAuth, useResults, useStats
├── tests/               # Vitest + Testing Library unit/component tests
├── index.html
├── vite.config.ts
└── package.json

netlify/
└── functions/
    ├── auth-login.ts
    ├── auth-logout.ts
    ├── auth-me.ts
    ├── results.ts
    ├── admin-results.ts
    ├── admin-import.ts
    ├── semesters.ts
    ├── subjects.ts
    ├── credit-classes.ts
    └── stats-distribution.ts

supabase/
├── migrations/
└── seed.sql

tests/
└── e2e/                 # Playwright end-to-end tests

netlify.toml
.env.example
package.json
```

**Structure Decision**: Web application layout — `frontend/` (Vite SPA) and
`netlify/functions/` (serverless API) at repository root. Supabase migrations
in `supabase/`. Playwright E2E at `tests/e2e/`. Single `package.json` at root.

## Complexity Tracking

> No constitution violations — no complexity justification needed.
