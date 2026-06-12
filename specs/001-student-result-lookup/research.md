# Research: Student Result Lookup System

**Feature**: 001-student-result-lookup
**Date**: 2026-06-12
**Constraint**: Full deployment on Netlify (static hosting + serverless functions)

---

## Decision 1: Frontend Framework

**Decision**: React + Vite

**Rationale**: Produces a purely static build artefact (`dist/`) that deploys to
Netlify with zero configuration. All API calls route to Netlify Functions under
`/api/*`. Vite's dev server proxies to local function emulation via `netlify dev`.
The xlsx library and Recharts both have first-class React support. Satisfies
Constitution Principle IV (Simplicity & YAGNI) — no SSR, no extra adapters.

**Alternatives considered**:
- Next.js: Requires the Netlify Next.js runtime adapter; SSR/RSC adds complexity
  for an internal lookup tool with no SEO requirements. Violates YAGNI.
- Plain HTML: Rules itself out for reactive semester/subject filtering, dynamic
  charts, and multi-step Excel import flow. Maintenance cost exceeds React.

---

## Decision 2: Database

**Decision**: Supabase (PostgreSQL, free tier)

**Rationale**: Persistent relational PostgreSQL accessible over HTTPS — matches
the normalised data model (Semester → Subject → CreditClass → Student →
ExamResult → AuditLog) with full foreign-key integrity (Constitution Principle I).
Supabase REST and JS client work directly from Netlify Functions without connection
pooling concerns. Row Level Security (RLS) policies enforce that a student JWT
only reads their own rows. Free tier is sufficient for a single institution's data.

**Alternatives considered**:
- PlanetScale: Removed free tier in 2024 — not viable.
- Netlify Blobs: Key-value store, not relational. Cross-field queries (student ID
  + semester + credit class) would require full blob scans — violates traceability.
- SQLite in Function: Netlify Functions are stateless; filesystem is read-only in
  production. No write capability → unusable for CRUD and Excel import.

---

## Decision 3: Authentication

**Decision**: JWT in httpOnly cookie issued by a Netlify Function

**Rationale**: The system has exactly two fixed credential patterns — student
(ID + date of birth verified against DB) and one hardcoded admin (admin/admin).
A single `/api/auth/login` Function verifies credentials, issues a signed JWT
with a `role` claim (`student` or `admin`), and sets it as an httpOnly,
SameSite=Strict cookie. All subsequent Functions verify the JWT server-side.
Satisfies Constitution Principle II (every operation traces who acted) and
SC-007 (30-minute expiry via JWT `exp` + sliding refresh). No third-party
auth dependency needed.

**Alternatives considered**:
- Supabase Auth: Designed for email-based registration flows. Adding it for
  a numeric-ID + birthday credential model would require hacks. YAGNI violation.
- Netlify Identity: Same — built for email invites, password resets, OAuth.
  Cannot map naturally to student ID authentication without workarounds.

---

## Decision 4: Excel Parsing Location

**Decision**: Server-side in a Netlify Function (SheetJS / `xlsx` library)

**Rationale**: Constitution Principle I requires validation before persistence
and no silent data loss. Parsing in a Function keeps validation logic in one
authoritative place, shares the same validation rules used by manual-entry
endpoints, runs inside a database transaction (all-or-nothing per import), and
returns a structured per-row summary report (FR-009). Error messages reference
exact row numbers and Vietnamese field names consistently.

**Alternatives considered**:
- Client-side xlsx in browser: Creates a split-validation risk — browser may
  pass rows the server rejects. Inconsistent error format across entry paths.
  A 100-row file is not large enough to justify browser-side parsing complexity.

---

## Decision 5: Chart Library

**Decision**: Recharts

**Rationale**: React-native JSX API — components are props-driven, no imperative
canvas wrappers. `<ResponsiveContainer>` makes charts fluid without extra code.
Covers both required chart types (bar for grade band distribution, pie for class
breakdown). Bundle cost ~40 KB gzipped — smallest among evaluated options.

**Alternatives considered**:
- Chart.js via react-chartjs-2: Imperative canvas API, extra `useRef`/`destroy()`
  lifecycle management, ~60–70 KB gzipped. No advantage for two simple chart types.
- Victory: ~85 KB gzipped for full package. Bundle cost unjustified for bar + pie
  on an internal academic tool.

---

## Summary

| Concern | Decision | Key Driver |
|---|---|---|
| Frontend | React + Vite | Static build, Netlify deploy, YAGNI |
| Database | Supabase PostgreSQL | Relational integrity, free tier, RLS |
| Auth | JWT httpOnly cookie | Two fixed credential types, no 3rd-party |
| Excel parsing | Netlify Function (SheetJS) | Single validation authority, Constitution I |
| Charts | Recharts | React-native, ~40 KB, bar + pie support |
