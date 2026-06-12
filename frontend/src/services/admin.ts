import { apiFetch } from './api'
import { ExamResult, ResultFilters } from './results'

export async function getAdminResults(filters: ResultFilters = {}): Promise<ExamResult[]> {
  const params = new URLSearchParams()
  if (filters.semesterId) params.set('semesterId', filters.semesterId)
  if (filters.subjectId) params.set('subjectId', filters.subjectId)
  if (filters.creditClassId) params.set('creditClassId', filters.creditClassId)
  const qs = params.toString() ? `?${params}` : ''
  const data = await apiFetch<{ results: ExamResult[] }>(`/api/admin-results${qs}`)
  return data.results
}

export interface ResultFormData {
  creditClassId: string
  studentCode: string
  examStatus: string
  scoreProcessAvg: number | null
  scoreMidterm: number | null
  scoreClo2: number | null
  scoreClo3: number | null
  scoreClo4: number | null
  scoreFinal: number | null
  gpa: number | null
  groupName: string | null
}

function toSnake(d: ResultFormData) {
  return {
    creditClassId: d.creditClassId,
    studentCode: d.studentCode,
    exam_status: d.examStatus,
    score_process_avg: d.scoreProcessAvg,
    score_midterm: d.scoreMidterm,
    score_clo2: d.scoreClo2,
    score_clo3: d.scoreClo3,
    score_clo4: d.scoreClo4,
    score_final: d.scoreFinal,
    gpa: d.gpa,
    group_name: d.groupName,
  }
}

export async function createResult(data: ResultFormData): Promise<{ id: string }> {
  const res = await apiFetch<{ ok: boolean; id: string }>('/api/admin-results', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toSnake(data)),
  })
  return { id: res.id }
}

export async function updateResult(id: string, data: Partial<ResultFormData>): Promise<void> {
  await apiFetch(`/api/admin-results/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toSnake(data as ResultFormData)),
  })
}

export async function deleteResult(id: string): Promise<void> {
  await apiFetch(`/api/admin-results/${id}`, { method: 'DELETE' })
}
