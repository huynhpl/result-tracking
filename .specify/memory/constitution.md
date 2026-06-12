<!--
SYNC IMPACT REPORT
==================
Version change: [TEMPLATE] → 1.0.0
Modified principles: N/A (initial fill from template)
Added sections:
  - Core Principles (5 principles)
  - Technology & Stack Constraints
  - Development Workflow
  - Governance
Removed sections: None (all placeholder comments stripped)
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ Constitution Check gate references principles by name
  - .specify/templates/spec-template.md ✅ No structural changes needed; requirements format aligned
  - .specify/templates/tasks-template.md ✅ Phase structure aligns with TDD and observability principles
Deferred TODOs: None
-->

# Result-Tracing Constitution

## Core Principles

### I. Data Integrity First (NON-NEGOTIABLE)

All operations that read, transform, or persist academic result data MUST produce
verifiably correct output. Every data pipeline step MUST be auditable end-to-end:
raw input → transformation → stored result → displayed output must be traceable.

- Import from external sources (e.g., Excel/CSV) MUST validate schema and flag
  anomalies before persisting.
- No silent data loss or silent coercion is permitted; ambiguous values MUST be
  rejected with a clear error, not silently defaulted.
- Immutable audit records MUST be kept for every grade creation or modification event.

**Rationale**: Academic results directly affect students' futures. Correctness is
non-negotiable; a single wrong grade that goes undetected erodes institutional trust.

### II. Traceability & Observability

Every significant operation MUST emit a structured trace entry (who, what, when,
source, outcome). The system MUST allow any result to be traced back to its origin
data and the actor who submitted it.

- Structured logging (JSON or equivalent) is REQUIRED in all services/modules.
- Batch import operations MUST produce an import summary report (rows processed,
  rows accepted, rows rejected with reasons).
- Query and report generation MUST record the parameters used so results are
  reproducible.

**Rationale**: This is the core value proposition of the system. Without traceability
the "Result-Tracing" name is meaningless.

### III. Test-First Development (NON-NEGOTIABLE)

TDD is mandatory for all business logic and data transformation code:
Tests written → approved by team → tests confirmed failing → implementation begins.
The Red-Green-Refactor cycle MUST be strictly enforced.

- Unit tests MUST cover all grade calculation, validation, and transformation logic.
- Integration tests MUST cover import pipelines and storage round-trips.
- No feature is considered complete until its tests pass and the test coverage
  threshold (≥ 80 % for business logic) is met.

**Rationale**: Data integrity (Principle I) cannot be assured without automated tests
that catch regressions before they reach production.

### IV. Simplicity & YAGNI

The system MUST start simple and grow only in response to demonstrated need.

- Abstractions MUST be justified by at least two concrete, existing use cases.
- Premature generalisation (ORMs with full repository patterns for a single table,
  microservices for a single-user tool, etc.) is prohibited.
- Every dependency added MUST have a documented reason.
- Three similar lines of code are preferred over a premature abstraction.

**Rationale**: Academic result tools are often over-engineered then abandoned.
Keeping the surface area small maximises the chance of long-term maintainability.

### V. Accessibility & Correctness of Output

All reports and exports produced by the system MUST be human-readable and machine
parseable without ambiguity.

- Grade reports exported to Excel/PDF/CSV MUST match the official institutional
  template (e.g., `Biểu mẫu nhập điểm`) exactly — no undocumented column reordering.
- Vietnamese text MUST be stored and rendered in UTF-8; locale-specific sorting and
  collation MUST be applied to student name lists.
- Every output artefact MUST carry a generation timestamp and the filter/query
  parameters used to produce it.

**Rationale**: Outputs from this system are submitted to official academic records.
Formatting errors or encoding issues cause downstream administrative failures.

## Technology & Stack Constraints

- Language and framework choices MUST be documented in each feature's `plan.md`
  before implementation begins.
- The primary data exchange format for imports is Excel (`.xlsx`); the system MUST
  support reading files conforming to the institutional grade-entry template.
- All configuration (database paths, institution identifiers, grade scales) MUST be
  externalised in environment-level config files — no hardcoded values in source code.
- Dependency versions MUST be pinned in a lock file (e.g., `requirements.txt`,
  `package-lock.json`) committed to the repository.

## Development Workflow

- All new work MUST be done on a feature branch created from `main`; direct commits
  to `main` are prohibited.
- Every pull request MUST include:
  1. A reference to the relevant `spec.md` and/or `plan.md`.
  2. A passing test suite (CI gate).
  3. A Constitution Check confirming no principle is violated (or a justified
     exception recorded in `plan.md` Complexity Tracking).
- Code review MUST verify data-integrity logic and any changes to import/export
  pipelines against Principles I and II.
- Releases MUST use semantic versioning (`MAJOR.MINOR.PATCH`):
  - MAJOR: breaking changes to import format or public API.
  - MINOR: new features, new report types, new tracing capabilities.
  - PATCH: bug fixes, documentation, dependency updates.

## Governance

This constitution supersedes all informal conventions. Amendments require:

1. A written proposal (issue or PR description) explaining the motivation.
2. Review by at least one other contributor (or self-review with a 24-hour cooling
   period for solo projects).
3. A version bump according to the rules above and an update to `LAST_AMENDED_DATE`.
4. Propagation of any affected guidance to templates and `CLAUDE.md`.

All PRs and code reviews MUST verify compliance with the five Core Principles.
Complexity violations MUST be justified in the `Complexity Tracking` table of the
relevant `plan.md` before merging.

Use `CLAUDE.md` and `.specify/memory/constitution.md` as the authoritative runtime
guidance for AI-assisted development sessions.

**Version**: 1.0.0 | **Ratified**: 2026-06-12 | **Last Amended**: 2026-06-12
