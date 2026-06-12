# Data Model: Student Result Lookup System

**Feature**: 001-student-result-lookup
**Date**: 2026-06-12
**Storage**: Supabase PostgreSQL

---

## Entity Relationship Overview

```
Semester (1) ──< Subject (M)
Subject  (1) ──< CreditClass (M)
CreditClass (1) ──< ExamResult (M)
Student  (1) ──< ExamResult (M)
ExamResult (1) ──< AuditLog (M)
```

---

## Entities

### Semester (kỳ học)

Represents an academic term.

| Field | Type | Constraints |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| code | text | UNIQUE NOT NULL — e.g. "20252" |
| name | text | NOT NULL — e.g. "Học kỳ 2 năm 2024-2025" |
| created_at | timestamptz | NOT NULL DEFAULT now() |

**Validation rules**:
- `code` must be non-empty and unique.
- `name` must be non-empty.

---

### Subject (môn học)

Represents an academic subject offered in a semester.

| Field | Type | Constraints |
|---|---|---|
| id | uuid | PK |
| semester_id | uuid | FK → Semester.id NOT NULL |
| code | text | NOT NULL — e.g. "RIPT1320" |
| name | text | NOT NULL — e.g. "Kỹ năng mềm" |
| created_at | timestamptz | NOT NULL DEFAULT now() |

**Validation rules**:
- `(semester_id, code)` pair must be unique — same subject code may appear in
  different semesters.

---

### CreditClass (lớp tín chỉ)

A teaching section of a subject within a semester.

| Field | Type | Constraints |
|---|---|---|
| id | uuid | PK |
| subject_id | uuid | FK → Subject.id NOT NULL |
| class_code | text | NOT NULL — e.g. "RIPT1320-20252-01" |
| created_at | timestamptz | NOT NULL DEFAULT now() |

**Validation rules**:
- `(subject_id, class_code)` must be unique.

---

### Student (người học)

A student record. Used as the authentication subject (ID + DOB).

| Field | Type | Constraints |
|---|---|---|
| id | uuid | PK |
| student_code | text | UNIQUE NOT NULL — Mã người học, e.g. "B25DCTV015" |
| first_name | text | NOT NULL — Tên |
| last_name | text | NOT NULL — Họ đệm |
| date_of_birth | date | NOT NULL — Ngày sinh |
| admin_class | text | NOT NULL — Lớp hành chính, e.g. "D25CQTV01-B" |
| created_at | timestamptz | NOT NULL DEFAULT now() |

**Validation rules**:
- `student_code` must match pattern `[A-Z][0-9]{2}[A-Z]{4}[0-9]{3}` (flexible —
  validated as non-empty unique text; pattern check is advisory).
- `date_of_birth` must be a valid past date.

**Authentication rule**: A student session is granted only when both
`student_code` AND `date_of_birth` match an existing Student row.

---

### ExamResult (kết quả thi)

The core grade record linking a Student to a CreditClass.

| Field | Type | Constraints |
|---|---|---|
| id | uuid | PK |
| student_id | uuid | FK → Student.id NOT NULL |
| credit_class_id | uuid | FK → CreditClass.id NOT NULL |
| exam_status | text | NOT NULL CHECK IN ('Đủ điều kiện','Cấm thi') |
| score_process_avg | numeric(4,2) | NULL allowed — Trung bình kiểm tra, range 0–10 |
| score_midterm | numeric(4,2) | NULL allowed — Ktra giữa kỳ, range 0–10 |
| score_clo2 | numeric(4,2) | NULL allowed — CLO2, range 0–10 |
| score_clo3 | numeric(4,2) | NULL allowed — CLO3, range 0–10 |
| score_clo4 | numeric(4,2) | NULL allowed — CLO4, range 0–10 |
| score_final | numeric(4,2) | NULL allowed — Điểm (final exam), range 0–10 |
| gpa | numeric(4,2) | NULL allowed — GPA as provided, NOT recalculated |
| group_name | text | NULL allowed — Nhóm (team/group label) |
| created_at | timestamptz | NOT NULL DEFAULT now() |
| updated_at | timestamptz | NOT NULL DEFAULT now() |

**Validation rules**:
- `(student_id, credit_class_id)` must be unique — one result row per student
  per credit class.
- All `score_*` and `gpa` fields, when not NULL, MUST satisfy `0 <= value <= 10`.
- `exam_status` MUST be one of the two allowed values (enforced by CHECK constraint).
- `gpa` is stored exactly as provided; the system does NOT recalculate it.

**Score NULL semantics**: A NULL score means "not yet entered" — distinct from
a score of 0. The import and manual-entry forms must preserve this distinction.

---

### AuditLog

Immutable record of every mutation to ExamResult data.

| Field | Type | Constraints |
|---|---|---|
| id | uuid | PK |
| exam_result_id | uuid | FK → ExamResult.id NOT NULL |
| actor | text | NOT NULL — 'admin' or student_code |
| operation | text | NOT NULL CHECK IN ('INSERT','UPDATE','DELETE') |
| changed_fields | jsonb | NULL for INSERT/DELETE; key→{old,new} for UPDATE |
| snapshot_after | jsonb | NOT NULL — full ExamResult state after operation |
| created_at | timestamptz | NOT NULL DEFAULT now() |

**Invariants**:
- Rows in AuditLog are NEVER updated or deleted (append-only).
- Every INSERT/UPDATE/DELETE on ExamResult MUST produce exactly one AuditLog row
  within the same database transaction.

---

## State Transitions

### ExamResult lifecycle

```
[Not exists]
     │  INSERT (manual or import)
     ▼
  [Active]
     │  UPDATE (edit fields)
     ▼
  [Active] ──── DELETE ────► [Removed]
```

Only the `admin` actor may perform INSERT, UPDATE, DELETE.
Student sessions are read-only.

---

## Score Validation Summary

Applied at both manual entry and Excel import, before any database write:

| Field | Rule |
|---|---|
| score_process_avg | If present: numeric, 0 ≤ x ≤ 10, max 2 decimal places |
| score_midterm | Same |
| score_clo2 | Same |
| score_clo3 | Same |
| score_clo4 | Same |
| score_final | Same |
| gpa | Same (stored as-is, not recomputed) |
| exam_status | Must be exactly "Đủ điều kiện" or "Cấm thi" |

Any violation → row rejected; error recorded in import summary or form
validation message. No partial saves.
