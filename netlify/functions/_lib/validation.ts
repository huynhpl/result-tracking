export function validateScore(v: unknown): string | null {
  if (v === null || v === undefined) return null
  const n = Number(v)
  if (isNaN(n) || n < 0 || n > 10) return `Score must be a number between 0 and 10, got: ${v}`
  return null
}

export function validateExamStatus(v: unknown): string | null {
  if (v !== 'Đủ điều kiện' && v !== 'Cấm thi') {
    return `Exam status must be "Đủ điều kiện" or "Cấm thi", got: ${v}`
  }
  return null
}

export const SCORE_FIELDS = [
  'score_process_avg',
  'score_midterm',
  'score_clo2',
  'score_clo3',
  'score_clo4',
  'score_final',
  'gpa',
] as const

export type ScoreField = (typeof SCORE_FIELDS)[number]

export function validateResultFields(data: Record<string, unknown>): string[] {
  const errors: string[] = []
  for (const field of SCORE_FIELDS) {
    if (field in data) {
      const err = validateScore(data[field])
      if (err) errors.push(`${field}: ${err}`)
    }
  }
  if ('exam_status' in data) {
    const err = validateExamStatus(data['exam_status'])
    if (err) errors.push(err)
  }
  return errors
}
