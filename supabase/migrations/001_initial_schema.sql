-- Migration 001: Initial schema for Result-Tracing
-- Entities: semesters, subjects, credit_classes, students, exam_results, audit_logs

-- Semesters (kỳ học)
CREATE TABLE IF NOT EXISTS semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Subjects (môn học)
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(semester_id, code)
);

-- Credit classes (lớp tín chỉ)
CREATE TABLE IF NOT EXISTS credit_classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  class_code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(subject_id, class_code)
);

-- Students (người học)
CREATE TABLE IF NOT EXISTS students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_code TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  admin_class TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Exam results (kết quả thi)
CREATE TABLE IF NOT EXISTS exam_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  credit_class_id UUID NOT NULL REFERENCES credit_classes(id) ON DELETE RESTRICT,
  exam_status TEXT NOT NULL CHECK (exam_status IN ('Đủ điều kiện', 'Cấm thi')),
  score_process_avg NUMERIC(4,2) CHECK (score_process_avg IS NULL OR (score_process_avg >= 0 AND score_process_avg <= 10)),
  score_midterm NUMERIC(4,2) CHECK (score_midterm IS NULL OR (score_midterm >= 0 AND score_midterm <= 10)),
  score_clo2 NUMERIC(4,2) CHECK (score_clo2 IS NULL OR (score_clo2 >= 0 AND score_clo2 <= 10)),
  score_clo3 NUMERIC(4,2) CHECK (score_clo3 IS NULL OR (score_clo3 >= 0 AND score_clo3 <= 10)),
  score_clo4 NUMERIC(4,2) CHECK (score_clo4 IS NULL OR (score_clo4 >= 0 AND score_clo4 <= 10)),
  score_final NUMERIC(4,2) CHECK (score_final IS NULL OR (score_final >= 0 AND score_final <= 10)),
  gpa NUMERIC(4,2) CHECK (gpa IS NULL OR (gpa >= 0 AND gpa <= 10)),
  group_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(student_id, credit_class_id)
);

-- Audit log (immutable append-only)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_result_id UUID NOT NULL REFERENCES exam_results(id) ON DELETE RESTRICT,
  actor TEXT NOT NULL,
  operation TEXT NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  changed_fields JSONB,
  snapshot_after JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_exam_results_student_id ON exam_results(student_id);
CREATE INDEX IF NOT EXISTS idx_exam_results_credit_class_id ON exam_results(credit_class_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_exam_result_id ON audit_logs(exam_result_id);
CREATE INDEX IF NOT EXISTS idx_subjects_semester_id ON subjects(semester_id);
CREATE INDEX IF NOT EXISTS idx_credit_classes_subject_id ON credit_classes(subject_id);
