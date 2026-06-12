# Feature Specification: Student Result Lookup System

**Feature Branch**: `001-student-result-lookup`

**Created**: 2026-06-12

**Status**: Draft

**Input**: User description: "Xây dựng hệ thống cho phép sinh viên tra cứu kết quả, điểm thi. Các tính năng cơ bản: Sinh viên đăng nhập bằng mã sinh viên và ngày sinh; xem kết quả thi. Giảng viên đăng nhập bằng tài khoản admin/admin để quản lý (tải, thay đổi, xóa) kết quả thi. Nhập điểm thủ công hoặc upload file Excel. Quản lý điểm theo kỳ học, môn học, lớp tín chỉ. Biểu đồ thống kê điểm theo môn học và theo lớp."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Student Views Exam Results (Priority: P1)

A student authenticates using their student ID and date of birth, then browses
their exam results filtered by semester, subject, or credit class.

**Why this priority**: This is the core value of the system. Without the ability
for students to look up their own results, the system has no purpose. All other
features support or extend this capability.

**Independent Test**: A student can log in and see a list of their exam results
with all score components (process score, midterm, CLO scores, final score, GPA)
without any instructor involvement.

**Acceptance Scenarios**:

1. **Given** a student with a valid student ID and matching date of birth,
   **When** they submit the login form,
   **Then** the system grants access and displays their result list for the
   current or most recent semester.

2. **Given** a logged-in student,
   **When** they select a semester from the filter,
   **Then** the system shows only the results belonging to that semester.

3. **Given** a logged-in student,
   **When** they view a result record,
   **Then** the system displays: student ID, full name, date of birth,
   administrative class, exam status (Đủ điều kiện / Cấm thi), process score
   average, midterm score, CLO component scores (CLO2, CLO3, CLO4), final exam
   score, GPA, subject name, semester, and credit class.

4. **Given** a student ID that does not exist or a mismatched date of birth,
   **When** they submit the login form,
   **Then** the system displays a clear error message and does not grant access.

---

### User Story 2 - Instructor Manages Results (Priority: P2)

An instructor logs in with admin credentials and can create, update, or delete
student result records, organized by semester, subject, and credit class.

**Why this priority**: Instructors are the data producers. Without their ability
to enter and maintain results, there is no data for students to view.

**Independent Test**: An instructor can log in, navigate to a credit class, add
a new result record manually, edit an existing one, and delete one — then verify
the changes are reflected immediately.

**Acceptance Scenarios**:

1. **Given** the admin account credentials,
   **When** an instructor submits the login form,
   **Then** the system grants access to the management interface.

2. **Given** a logged-in instructor,
   **When** they navigate to a credit class and add a new student result manually,
   **Then** the system saves the record and displays it in the class result list.

3. **Given** a logged-in instructor,
   **When** they edit an existing result field and save,
   **Then** the system updates the record and records an audit log entry
   (who changed what and when).

4. **Given** a logged-in instructor,
   **When** they delete a result record,
   **Then** the system removes it and it no longer appears in the student's view.

---

### User Story 3 - Instructor Imports Results via Excel Upload (Priority: P2)

An instructor uploads an Excel file in the institutional grade-entry template
format to batch-import results for a credit class.

**Why this priority**: Manual entry of results for large classes is impractical.
Bulk import from the official Excel template is the primary data entry path.

**Independent Test**: An instructor can upload the standard Excel file
(matching the `Biểu mẫu nhập điểm` column layout), and the system correctly
parses and persists all rows, producing a summary report of accepted/rejected rows.

**Acceptance Scenarios**:

1. **Given** a valid Excel file conforming to the grade-entry template,
   **When** an instructor uploads it for a specific subject/semester/credit class,
   **Then** the system parses all data rows, validates each one, and inserts
   accepted rows into the result store.

2. **Given** an uploaded Excel file containing one or more invalid rows
   (e.g., missing student ID, score out of range),
   **When** the import completes,
   **Then** the system displays an import summary: total rows, accepted count,
   rejected count, and a per-row error description for each rejected row.

3. **Given** an Excel file whose column order does not match the expected template,
   **When** the instructor tries to upload it,
   **Then** the system rejects the file with a clear error before any rows are saved.

---

### User Story 4 - Grade Statistics Charts (Priority: P3)

An instructor (or administrator) views statistical charts of grade distributions
for a selected subject or credit class.

**Why this priority**: Useful for quality assurance and reporting, but the system
delivers its primary value (US1–US3) without this feature.

**Independent Test**: An instructor selects a subject or credit class and sees a
chart showing the distribution of GPA scores across grade bands (e.g., A, B, C,
D, F or equivalent Vietnamese scale).

**Acceptance Scenarios**:

1. **Given** result data exists for a subject,
   **When** an instructor views the statistics page for that subject,
   **Then** the system displays a bar or pie chart showing the count and
   percentage of students in each grade band.

2. **Given** result data exists for a credit class,
   **When** an instructor selects a credit class filter,
   **Then** the chart updates to show the grade distribution for that class only.

---

### Edge Cases

- Student attempts to log in with a valid student ID but incorrect date of birth.
- Student has no results recorded for any semester (empty state).
- Instructor uploads an Excel file with duplicate student IDs within the same
  credit class (system must flag or merge consistently).
- Instructor uploads a completely empty Excel file (zero data rows).
- Uploaded Excel file exceeds maximum allowed file size.
- A student record's exam status is "Cấm thi" — the result row must still be
  importable and visible but clearly marked as prohibited from sitting the exam.
- Score values outside the valid range (e.g., negative or above 10) must be
  rejected at import and at manual entry.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow a student to authenticate using their student ID
  (Mã người học) and date of birth (Ngày sinh).
- **FR-002**: System MUST display a student's full result record including: student
  ID, full name (Họ đệm + Tên), date of birth, administrative class (Lớp hành
  chính), exam status (Trạng thái thi), process score average (Trung bình kiểm
  tra), midterm score (Ktra giữa kỳ), CLO component scores (CLO2, CLO3, CLO4),
  final exam score (Điểm), and GPA.
- **FR-003**: System MUST allow results to be filtered and organized by semester
  (kỳ học), subject (môn học), and credit class (lớp tín chỉ).
- **FR-004**: System MUST allow an instructor to authenticate with a designated
  admin account.
- **FR-005**: System MUST allow an instructor to manually create a new student
  result record, specifying all score fields.
- **FR-006**: System MUST allow an instructor to edit any field of an existing
  result record.
- **FR-007**: System MUST allow an instructor to delete a result record.
- **FR-008**: System MUST allow an instructor to upload an Excel file conforming
  to the institutional grade-entry template (columns: Mã người học, Họ đệm, Tên,
  Ngày sinh, Lớp hành chính, Trạng thái thi, Trung bình kiểm tra, Ktra giữa kỳ,
  CLO2, CLO3, CLO4, Điểm, GPA) and batch-import the records for a given
  subject/semester/credit class.
- **FR-009**: System MUST validate each imported row and produce a per-row import
  summary report (accepted / rejected with reason).
- **FR-010**: System MUST reject an Excel upload that does not match the expected
  column layout before any rows are persisted.
- **FR-011**: System MUST record an audit trail entry for every create, update,
  and delete operation on result data (actor, timestamp, changed fields).
- **FR-012**: System MUST display a grade distribution chart (by score band) for
  a selected subject or credit class.
- **FR-013**: Score fields MUST be validated to be numeric and within the range
  0–10 (inclusive) at both manual entry and import time.
- **FR-014**: Exam status MUST only accept the values "Đủ điều kiện" or "Cấm thi".

### Key Entities

- **Student** (Người học): Identified by student ID; has full name (first + last),
  date of birth, and administrative class. Used as the authentication subject.
- **Subject** (Môn học): Identified by subject code and name; belongs to a semester.
- **Semester** (Kỳ học): Time period grouping subjects and credit classes.
- **CreditClass** (Lớp tín chỉ): A teaching section of a subject in a semester;
  groups a set of enrolled students.
- **ExamResult** (Kết quả thi): Core data record linking a Student to a CreditClass
  with score fields: Trung bình kiểm tra, Ktra giữa kỳ, CLO2, CLO3, CLO4, Điểm
  (final exam), GPA, Trạng thái thi.
- **AuditLog**: Immutable record of every change to ExamResult (actor, timestamp,
  operation type, before/after values).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A student can log in and view their results in under 10 seconds on
  a standard connection.
- **SC-002**: An instructor can complete a full Excel import of a 100-row class
  in under 30 seconds.
- **SC-003**: 100% of score values outside 0–10 are caught and rejected before
  being saved, both at manual entry and during import.
- **SC-004**: The import summary report accounts for every row in the uploaded
  file (no silently dropped rows).
- **SC-005**: Grade distribution charts update to reflect newly imported or
  manually entered data within one page refresh.
- **SC-006**: All result data is traceable — every record can be linked back to
  the import event or manual entry that created it.
- **SC-007**: Student sessions automatically expire after 30 minutes of inactivity;
  the user is redirected to the login page and no data remains accessible.

## Clarifications

### Session 2026-06-12

- Q: What kind of application should this be (platform/deployment target)? → A: Web application (runs in browser, deployed on a server)
- Q: How should student sessions be managed? → A: Session expires after 30 minutes of inactivity
- Q: Should GPA be calculated automatically from component scores, or stored as provided? → A: GPA is stored and displayed exactly as provided — no server-side recalculation

## Assumptions

- The system is a **web application** deployed on a server and accessed via
  a standard web browser — no client-side installation is required.
- The system is an internal academic tool; it does not need to support public
  internet registration or self-service password reset.
- There is a single admin account (username: `admin`, password: `admin`) for all
  instructors in this initial version; role-based per-instructor accounts are
  out of scope for v1.
- The Excel import format is fixed to the institutional template with columns in
  the order observed in `Biểu mẫu nhập điểm CHUNG lớp RIPT1320-20252-01.xlsx`.
- Score scale is 0–10 (Vietnamese university scale); letter-grade mapping or
  4.0-scale GPA conversion is out of scope for v1.
- GPA is stored and displayed exactly as provided (imported from Excel or entered
  manually); the system does NOT recalculate GPA from component scores.
- Mobile/responsive design is desirable but not a hard requirement for v1.
- The system manages one institution's data; multi-tenancy is out of scope.
- Vietnamese language is the only required display language.
