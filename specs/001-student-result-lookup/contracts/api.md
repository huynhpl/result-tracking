# API Contracts: Student Result Lookup System

**Feature**: 001-student-result-lookup
**Date**: 2026-06-12
**Transport**: HTTPS — all endpoints served as Netlify Functions under `/api/`
**Auth**: JWT in httpOnly cookie (`rt_session`), verified server-side on every
protected endpoint. Absent or expired token → 401.

---

## Authentication

### POST /api/auth/login

Authenticate a student or admin and issue a session cookie.

**Request body**:
```json
{
  "role": "student",
  "studentCode": "B25DCTV015",
  "dateOfBirth": "2007-07-31"
}
```
```json
{
  "role": "admin",
  "username": "admin",
  "password": "admin"
}
```

**Success 200**:
```json
{ "ok": true, "role": "student", "studentCode": "B25DCTV015", "name": "Nguyễn Anh Dũng" }
```
Sets `rt_session` httpOnly cookie (SameSite=Strict, Secure, Max-Age=1800).

**Error 401**:
```json
{ "ok": false, "error": "invalid_credentials" }
```

---

### POST /api/auth/logout

Clears the session cookie.

**Success 200**: `{ "ok": true }`
Cookie `rt_session` cleared (Max-Age=0).

---

### GET /api/auth/me

Returns current session identity (used on page load to restore UI state).

**Success 200**:
```json
{ "role": "student", "studentCode": "B25DCTV015", "name": "Nguyễn Anh Dũng" }
```
**Error 401**: No/expired cookie.

---

## Results (Student — read-only)

### GET /api/results

Returns exam results for the authenticated student, optionally filtered.

**Auth**: student or admin session required.

**Query params** (all optional):
- `semesterId` — filter by semester UUID
- `subjectId` — filter by subject UUID
- `creditClassId` — filter by credit class UUID

**Success 200**:
```json
{
  "results": [
    {
      "id": "uuid",
      "semesterCode": "20252",
      "semesterName": "Học kỳ 2 năm 2024-2025",
      "subjectCode": "RIPT1320",
      "subjectName": "Kỹ năng mềm",
      "creditClassCode": "RIPT1320-20252-01",
      "studentCode": "B25DCTV015",
      "studentName": "Nguyễn Anh Dũng",
      "adminClass": "D25CQTV01-B",
      "dateOfBirth": "2007-07-31",
      "examStatus": "Đủ điều kiện",
      "scoreProcessAvg": 8,
      "scoreMidterm": 8,
      "scoreClo2": 8,
      "scoreClo3": 8,
      "scoreClo4": 8,
      "scoreFinal": 10,
      "gpa": 9.2,
      "groupName": "Ban tổ chức"
    }
  ]
}
```

**Note**: Student sessions only receive rows where `student_id` matches their
own record. Admin sessions receive all rows (filterable).

---

## Admin — Result Management

All endpoints below require an `admin` role JWT.

### GET /api/admin/results

List all results with optional filters (same params as GET /api/results).

**Success 200**: Same shape as GET /api/results.

---

### POST /api/admin/results

Create a single result record manually.

**Request body**:
```json
{
  "creditClassId": "uuid",
  "studentCode": "B25DCTV015",
  "examStatus": "Đủ điều kiện",
  "scoreProcessAvg": 8,
  "scoreMidterm": 8,
  "scoreClo2": 8,
  "scoreClo3": 8,
  "scoreClo4": 8,
  "scoreFinal": 10,
  "gpa": 9.2,
  "groupName": "Ban tổ chức"
}
```

**Success 201**:
```json
{ "ok": true, "id": "uuid" }
```

**Error 400** (validation failure):
```json
{ "ok": false, "errors": ["scoreFinal must be between 0 and 10"] }
```

**Error 409** (duplicate):
```json
{ "ok": false, "error": "result_exists", "message": "Result for this student in this credit class already exists" }
```

---

### PUT /api/admin/results/:id

Update an existing result record.

**Request body**: Same fields as POST (all optional — send only fields to change).

**Success 200**: `{ "ok": true }`

**Error 400**: Validation errors (same shape).
**Error 404**: Record not found.

---

### DELETE /api/admin/results/:id

Delete a result record.

**Success 200**: `{ "ok": true }`
**Error 404**: Record not found.

---

## Import

### POST /api/admin/import

Upload an Excel file and batch-import results for a credit class.

**Request**: `multipart/form-data`
- `file`: `.xlsx` file (max 5 MB)
- `creditClassId`: UUID of the target credit class

**Success 200** (partial or full success):
```json
{
  "ok": true,
  "summary": {
    "totalRows": 25,
    "accepted": 23,
    "rejected": 2
  },
  "rejections": [
    { "row": 7, "studentCode": "B25DCTV027", "errors": ["scoreFinal: 11 exceeds maximum 10"] },
    { "row": 14, "studentCode": null, "errors": ["studentCode is required"] }
  ]
}
```

**Error 400** (wrong column layout — no rows saved):
```json
{
  "ok": false,
  "error": "invalid_template",
  "message": "Expected columns: Mã người học, Họ đệm, Tên, Ngày sinh, Lớp hành chính, Trạng thái thi, Trung bình kiểm tra, Ktra giữa kỳ, CLO2 (Điểm CLO), CLO3 (Điểm CLO), CLO4 (Điểm CLO), Điểm, GPA"
}
```

**Error 413**: File exceeds 5 MB.

**Atomicity**: Accepted rows are committed in a single transaction.
Rejected rows are never saved — their errors are reported only.

---

## Reference Data (Semesters, Subjects, Credit Classes)

### GET /api/semesters

**Auth**: any session.
**Success 200**: `{ "semesters": [{ "id": "uuid", "code": "20252", "name": "..." }] }`

### GET /api/subjects?semesterId=:id

**Auth**: any session.
**Success 200**: `{ "subjects": [{ "id": "uuid", "code": "RIPT1320", "name": "..." }] }`

### GET /api/credit-classes?subjectId=:id

**Auth**: any session.
**Success 200**: `{ "creditClasses": [{ "id": "uuid", "classCode": "RIPT1320-20252-01" }] }`

---

## Statistics

### GET /api/stats/distribution

Grade band distribution for a subject or credit class.

**Auth**: admin session.

**Query params** (one required):
- `subjectId` — distribution across all credit classes of that subject
- `creditClassId` — distribution for one credit class

**Success 200**:
```json
{
  "bands": [
    { "label": "Xuất sắc (9.0–10)", "min": 9.0, "max": 10, "count": 12, "percent": 48 },
    { "label": "Giỏi (8.0–8.9)", "min": 8.0, "max": 8.9, "count": 9, "percent": 36 },
    { "label": "Khá (7.0–7.9)", "min": 7.0, "max": 7.9, "count": 3, "percent": 12 },
    { "label": "Trung bình (5.0–6.9)", "min": 5.0, "max": 6.9, "count": 1, "percent": 4 },
    { "label": "Yếu/Kém (<5.0)", "min": 0, "max": 4.9, "count": 0, "percent": 0 }
  ],
  "total": 25,
  "field": "gpa"
}
```

---

## Common Error Codes

| HTTP | `error` key | Meaning |
|---|---|---|
| 400 | `validation_error` | Request body failed validation |
| 400 | `invalid_template` | Excel column layout mismatch |
| 401 | `unauthorized` | No valid session |
| 403 | `forbidden` | Session role not allowed for this action |
| 404 | `not_found` | Resource does not exist |
| 409 | `result_exists` | Duplicate (student, credit class) pair |
| 413 | `file_too_large` | Upload exceeds 5 MB |
| 500 | `internal_error` | Unexpected server error |
