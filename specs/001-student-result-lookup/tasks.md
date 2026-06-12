---
description: "Task list for Student Result Lookup System"
---

# Tasks: Student Result Lookup System

**Input**: Design documents from `specs/001-student-result-lookup/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.md, quickstart.md

**Tests**: Not explicitly requested â€” test tasks excluded per template rules.

**Organization**: Tasks are grouped by user story to enable independent
implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1â€“US4)
- Paths assume the project structure from plan.md

## Path Conventions

- Frontend: `frontend/src/`
- Netlify Functions: `netlify/functions/`
- Database migrations: `supabase/migrations/`
- Shared utilities: `netlify/functions/_lib/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Repository and project initialization.

- [X] T001 Initialize root `package.json` with workspaces for `frontend/` and
  scripts: `dev` (netlify dev), `build` (vite build), `deploy` (netlify deploy --prod)
- [X] T002 [P] Create `frontend/` Vite + React 18 project via
  `npm create vite@latest frontend -- --template react-ts`
- [X] T003 [P] Create `netlify/functions/` directory and add shared
  `netlify/functions/_lib/` for JWT helpers and Supabase client
- [X] T004 [P] Create `netlify.toml` with `publish = "frontend/dist"`,
  `functions = "netlify/functions"`, and `[[redirects]]` SPA fallback rule
- [X] T005 [P] Create `.env.example` with required variables:
  `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`
- [X] T006 [P] Add `supabase/migrations/` directory with initial
  `001_initial_schema.sql` creating tables: `semesters`, `subjects`,
  `credit_classes`, `students`, `exam_results`, `audit_logs` with all
  constraints from data-model.md
- [X] T007 [P] Create `supabase/seed.sql` with sample data from the
  institutional Excel file (5â€“10 students, 1 semester, 1 subject, 1 credit class)
- [X] T008 Install frontend dependencies: `recharts`, `@supabase/supabase-js`
  in `frontend/package.json`
- [X] T009 Install function dependencies: `@supabase/supabase-js`, `xlsx`,
  `jsonwebtoken`, `cookie` in root `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Auth infrastructure and shared utilities that EVERY user story
depends on.

**CRITICAL**: No user story work can begin until this phase is complete.

- [X] T010 Create `netlify/functions/_lib/supabase.ts` â€” Supabase client
  initialized from `process.env.SUPABASE_SERVICE_ROLE_KEY` for server-side use
- [X] T011 Create `netlify/functions/_lib/jwt.ts` â€” `signToken(payload)` and
  `verifyToken(cookieHeader): payload | null` using `jsonwebtoken` and `JWT_SECRET`
- [X] T012 Create `netlify/functions/_lib/cookie.ts` â€” `parseCookie(header)`,
  `makeSessionCookie(token)` (httpOnly, SameSite=Strict, Max-Age=1800),
  `clearSessionCookie()`
- [X] T013 Create `netlify/functions/_lib/response.ts` â€” helper `json(status,
  body)` and `error(status, code, message)` to enforce consistent JSON response shape
- [X] T014 Create `netlify/functions/_lib/auth-guard.ts` â€” `requireAuth(event,
  allowedRoles)` that verifies the `rt_session` cookie and returns the JWT payload
  or throws a 401/403 response
- [X] T015 Create `netlify/functions/_lib/validation.ts` â€” `validateScore(v)`:
  numeric 0â€“10 check; `validateExamStatus(v)`: must be "Äá»§ Ä‘iá»u kiá»‡n" or "Cáº¥m thi"
- [X] T016 [P] Create `frontend/src/services/api.ts` â€” base `apiFetch(path,
  options)` wrapper that sets credentials: "include" and throws on non-2xx
- [X] T017 [P] Create `frontend/src/hooks/useAuth.ts` â€” calls `GET /api/auth/me`
  on mount; exposes `{ role, studentCode, name, loading }` and `logout()`
- [X] T018 [P] Create `frontend/src/pages/LoginPage.tsx` â€” two-tab form
  (Sinh viÃªn / Giáº£ng viÃªn); posts to `POST /api/auth/login`; redirects on success
- [X] T019 Create `netlify/functions/auth-login.ts` â€” verifies student
  (studentCode + dateOfBirth against `students` table) or admin (hardcoded
  admin/admin); issues JWT; sets `rt_session` cookie; returns role + name
- [X] T020 Create `netlify/functions/auth-logout.ts` â€” clears `rt_session` cookie
- [X] T021 Create `netlify/functions/auth-me.ts` â€” verifies cookie; returns
  `{ role, studentCode, name }` or 401
- [X] T022 Create `frontend/src/components/ProtectedRoute.tsx` â€” wraps pages;
  redirects unauthenticated users to `/login`; redirects students away from
  admin routes

**Checkpoint**: Auth round-trip works â€” student can log in, `GET /api/auth/me`
returns their identity, session cookie is set with Max-Age=1800, logout clears it.

---

## Phase 3: User Story 1 â€” Student Views Exam Results (Priority: P1) MVP

**Goal**: A student logs in and views their own exam results filtered by semester,
subject, or credit class.

**Independent Test**: Log in as student `B25DCTV015` (DOB 2007-07-31); result
list loads and shows at least one row with all score columns; semester filter
hides rows from other semesters.

### Implementation for User Story 1

- [X] T023 Create `netlify/functions/semesters.ts` â€” `GET /api/semesters`;
  requires auth (any role); returns all semesters ordered by code desc
- [X] T024 Create `netlify/functions/subjects.ts` â€” `GET /api/subjects?semesterId=`;
  requires auth; returns subjects for the given semester
- [X] T025 Create `netlify/functions/credit-classes.ts` â€”
  `GET /api/credit-classes?subjectId=`; requires auth; returns credit classes
  for the given subject
- [X] T026 Create `netlify/functions/results.ts` â€” `GET /api/results` with
  optional query params `semesterId`, `subjectId`, `creditClassId`; student
  sessions scoped to their own `student_id`; admin sessions return all rows;
  returns full joined result shape from contracts/api.md
- [X] T027 [P] Create `frontend/src/services/results.ts` â€” `getResults(filters)`,
  `getSemesters()`, `getSubjects(semesterId)`, `getCreditClasses(subjectId)`
- [X] T028 [P] Create `frontend/src/hooks/useResults.ts` â€” fetches results with
  filter state; exposes `{ results, loading, error, filters, setFilter }`
- [X] T029 [P] Create `frontend/src/components/ResultsFilter.tsx` â€” three
  cascading dropdowns (semester â†’ subject â†’ credit class); clears child
  selections when parent changes
- [X] T030 [P] Create `frontend/src/components/ResultsTable.tsx` â€” renders
  exam result rows; columns: MÃ£ SV, Há» tÃªn, NgÃ y sinh, Lá»›p HC, Tráº¡ng thÃ¡i,
  TB KT, Giá»¯a ká»³, CLO2, CLO3, CLO4, Äiá»ƒm, GPA; "Cáº¥m thi" rows highlighted
- [X] T031 Create `frontend/src/pages/StudentResultsPage.tsx` â€” composes
  `<ResultsFilter>` + `<ResultsTable>` + empty state for no results; only
  accessible to student role via `<ProtectedRoute>`
- [X] T032 Wire `frontend/src/main.tsx` router: `/login` â†’ LoginPage,
  `/student/results` â†’ StudentResultsPage, `/` redirect to role-appropriate
  page after auth check

**Checkpoint**: User Story 1 fully functional â€” student can log in and browse
their own results by semester/subject/credit class. No admin UI needed.

---

## Phase 4: User Story 2 â€” Instructor Manages Results (Priority: P2)

**Goal**: Admin logs in and can create, edit, and delete individual result
records within a credit class.

**Independent Test**: Log in as admin; navigate to a credit class; add a new
result row with valid scores; edit a field; delete the row; verify each
operation reflects immediately in the result list and in the student's view.

### Implementation for User Story 2

- [X] T033 Create `netlify/functions/admin-results.ts` â€” handles:
  - `GET /api/admin/results` (same filter params as results.ts, admin only,
    returns all rows)
  - `POST /api/admin/results` â€” validates all fields via `_lib/validation.ts`;
    inserts into `exam_results`; writes INSERT AuditLog row in same transaction;
    returns 201 `{ ok, id }`
  - `PUT /api/admin/results/:id` â€” validates changed fields; updates row;
    writes UPDATE AuditLog with `changed_fields` before/after; returns 200
  - `DELETE /api/admin/results/:id` â€” deletes row; writes DELETE AuditLog;
    returns 200; 404 if not found
- [X] T034 [P] Create `frontend/src/services/admin.ts` â€” `getAdminResults(filters)`,
  `createResult(data)`, `updateResult(id, data)`, `deleteResult(id)`
- [X] T035 [P] Create `frontend/src/components/ResultForm.tsx` â€” form with
  all score fields; client-side validation (score 0â€“10, examStatus enum);
  used for both create and edit; submits to `createResult` or `updateResult`
- [X] T036 [P] Create `frontend/src/components/AdminResultsTable.tsx` â€” extends
  ResultsTable with Edit and Delete action columns; Edit opens `<ResultForm>`
  in a modal; Delete shows confirmation dialog
- [X] T037 Create `frontend/src/pages/AdminDashboardPage.tsx` â€” composes
  cascading filters (semester/subject/credit class) + `<AdminResultsTable>` +
  "Add result" button that opens `<ResultForm>` in create mode; admin role only

**Checkpoint**: User Story 2 fully functional â€” instructor can CRUD individual
results; changes appear immediately in both admin and student views; AuditLog
rows created for every mutation.

---

## Phase 5: User Story 3 â€” Excel Import (Priority: P2)

**Goal**: Admin uploads an institutional Excel file; valid rows are batch-imported;
a per-row summary report is displayed.

**Independent Test**: Upload `Biá»ƒu máº«u nháº­p Ä‘iá»ƒm CHUNG lá»›p RIPT1320-20252-01.xlsx`
for a credit class; all valid rows appear in the result list; the import summary
shows correct accepted/rejected counts; uploading a file with wrong columns
returns an error before any rows are saved.

### Implementation for User Story 3

- [X] T038 Create `netlify/functions/admin-import.ts` â€”
  `POST /api/admin/import` (multipart/form-data: `file` + `creditClassId`);
  parse `.xlsx` with SheetJS; validate header row matches expected 13 columns
  exactly (FR-010 â€” reject before saving anything if mismatch); iterate data
  rows: validate each with `_lib/validation.ts`; insert accepted rows and write
  AuditLog INSERT entries in a single Supabase transaction; return import summary
  with `rejections` array (row index, studentCode, errors) per contracts/api.md
- [X] T039 [P] Create `frontend/src/services/import.ts` â€” `importExcel(file,
  creditClassId)` that posts multipart form data; returns summary object
- [X] T040 [P] Create `frontend/src/components/ImportButton.tsx` â€” file input
  (accept=".xlsx", max 5 MB client-side check); calls `importExcel`; shows
  loading state during upload
- [X] T041 [P] Create `frontend/src/components/ImportSummaryModal.tsx` â€” displays
  import summary: total/accepted/rejected counts; table of rejected rows with
  row number, student code, and error message(s); "Close" and "View results" actions
- [X] T042 Wire `<ImportButton>` and `<ImportSummaryModal>` into
  `AdminDashboardPage.tsx`; after successful import, refresh the results table

**Checkpoint**: User Story 3 fully functional â€” instructor can import the
institutional Excel file; valid rows persist; rejected rows are reported with
reasons; wrong-column file is rejected atomically before any insert.

---

## Phase 6: User Story 4 â€” Grade Distribution Charts (Priority: P3)

**Goal**: Admin views bar/pie charts of grade band distribution for a selected
subject or credit class.

**Independent Test**: As admin, open the Statistics page; select subject
`RIPT1320`; a bar chart appears showing student counts per grade band; switching
to a specific credit class updates the chart.

### Implementation for User Story 4

- [X] T043 Create `netlify/functions/stats-distribution.ts` â€”
  `GET /api/stats/distribution?subjectId=|creditClassId=`; admin only;
  queries GPA values for the target scope; buckets into Vietnamese grade bands
  (Xuáº¥t sáº¯c 9â€“10, Giá»i 8â€“8.9, KhÃ¡ 7â€“7.9, Trung bÃ¬nh 5â€“6.9, Yáº¿u/KÃ©m <5);
  returns `bands` array with label/min/max/count/percent per contracts/api.md
- [X] T044 [P] Create `frontend/src/services/stats.ts` â€” `getDistribution(params)`
- [X] T045 [P] Create `frontend/src/hooks/useStats.ts` â€” fetches distribution
  when `subjectId` or `creditClassId` changes
- [X] T046 [P] Create `frontend/src/components/GradeDistributionChart.tsx` â€”
  Recharts `<BarChart>` (primary) with grade band on X-axis and student count on
  Y-axis; percentage labels inside each bar; `<ResponsiveContainer>` wrapper
- [X] T047 [P] Create `frontend/src/components/StatsFilter.tsx` â€” subject
  dropdown + optional credit class dropdown; selecting subject resets credit
  class filter
- [X] T048 Create `frontend/src/pages/StatsPage.tsx` â€” composes `<StatsFilter>`
  + `<GradeDistributionChart>`; admin role only; empty state when no data
- [X] T049 Add `/admin/stats` route to `frontend/src/main.tsx` router; add
  navigation link in admin layout

**Checkpoint**: User Story 4 fully functional â€” admin can view grade distribution
charts filtered by subject or credit class; chart updates on filter change.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Quality, observability, and deployment readiness.

- [X] T050 [P] Add structured JSON error logging in all Netlify Functions â€” every
  caught exception logs `{ timestamp, function, error, requestId }` to `console.error`
  (captured by Netlify Function logs)
- [X] T051 [P] Add `frontend/src/components/ErrorBoundary.tsx` â€” catches React
  render errors; displays a user-friendly Vietnamese error message
- [X] T052 [P] Add loading skeletons and empty states in Vietnamese to
  `ResultsTable`, `AdminResultsTable`, and `GradeDistributionChart`
- [X] T053 [P] Add 413 (file too large) and network error handling in
  `<ImportButton>` with a Vietnamese error message
- [X] T054 [P] Create `frontend/src/components/AdminLayout.tsx` â€” nav bar with
  links to Dashboard and Statistics; shows logged-in user label and Logout button
- [X] T055 Add `Logout` action wired to `POST /api/auth/logout` in `useAuth.ts`;
  redirect to `/login` on success
- [X] T056 [P] Verify all Vietnamese strings render correctly in UTF-8 in both
  the UI and import error messages; check student name sorting in `ResultsTable`
  uses locale-aware `localeCompare('vi')`
- [X] T057 [P] Update `README.md` at repo root with: project overview, local
  dev setup steps, environment variables, Netlify deploy instructions
- [X] T058 Run quickstart.md validation steps 1â€“10 against local `netlify dev`
  instance and fix any failures before marking this phase complete
- [X] T059 Run `netlify deploy --prod` and verify all quickstart steps pass
  against the deployed Netlify URL

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies â€” start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion â€” BLOCKS all stories
- **US1 (Phase 3)**: Depends on Foundational â€” no dependency on US2/US3/US4
- **US2 (Phase 4)**: Depends on Foundational â€” independent of US1 at API level;
  shares `<ResultsFilter>` component from US1 (build US1 first or extract filter
  into shared component)
- **US3 (Phase 5)**: Depends on Foundational + US2 `AdminDashboardPage`
  (import button is wired into the admin dashboard)
- **US4 (Phase 6)**: Depends on Foundational â€” fully independent of US1â€“US3
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: After Foundational â€” no story dependency
- **US2 (P2)**: After Foundational â€” reuses ResultsFilter from US1 (build US1
  first or stub the filter)
- **US3 (P2)**: After US2 AdminDashboardPage exists (T037) â€” wires into it
- **US4 (P3)**: After Foundational â€” fully independent

### Within Each User Story

- Reference data endpoints (semesters, subjects, credit classes) before result endpoints
- API functions before frontend services before hooks before components before pages
- Page wiring last

### Parallel Opportunities

- All Phase 1 tasks marked [P] can run in parallel
- All Phase 2 [P] tasks after T010â€“T015 (shared _lib) are complete
- Within each story, all [P] tasks are parallelizable
- US1 and US4 can be built simultaneously after Foundational phase

---

## Parallel Example: User Story 1

```bash
# After T019â€“T022 (auth functions) complete, launch in parallel:
Task T023: semesters.ts function
Task T024: subjects.ts function
Task T025: credit-classes.ts function
Task T027: frontend/src/services/results.ts
Task T028: frontend/src/hooks/useResults.ts
Task T029: frontend/src/components/ResultsFilter.tsx
Task T030: frontend/src/components/ResultsTable.tsx
# Then sequentially:
Task T026: results.ts function (depends on T023â€“T025 for query design)
Task T031: StudentResultsPage.tsx (depends on T027â€“T030)
Task T032: router wiring (depends on T031)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (auth infrastructure)
3. Complete Phase 3: User Story 1 (student views results)
4. **STOP and VALIDATE**: Run quickstart.md steps 2â€“3 (student login + wrong
   credentials) and step 9 (session expiry)
5. Student can log in and view results â€” MVP delivered

### Incremental Delivery

1. Setup + Foundational â†’ auth working
2. US1 â†’ students can look up results â†’ **Demo/deploy**
3. US2 â†’ instructors can manage results â†’ **Demo/deploy**
4. US3 â†’ Excel import â†’ **Demo/deploy**
5. US4 â†’ statistics charts â†’ **Demo/deploy**
6. Polish â†’ production-ready

### Parallel Team Strategy (if applicable)

Once Foundational (Phase 2) is complete:

- Developer A: US1 (student view)
- Developer B: US2 (admin CRUD)
- Developer C: US4 (statistics charts)
- US3 starts after US2's `AdminDashboardPage` exists

---

## Notes

- [P] tasks = different files, no shared-state dependencies
- [Story] label maps each task to its user story for traceability
- Each user story is independently completable and testable
- No tests generated (not requested in spec); add `/speckit-checklist` for
  quality gates before merging
- Commit after each checkpoint (Phase 2, Phase 3, etc.)
- All Vietnamese text uses UTF-8; `localeCompare('vi')` for name sorting
