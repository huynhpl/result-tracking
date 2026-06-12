import { apiFetch } from './api'

export interface Semester { id: string; code: string; name: string }
export interface Subject { id: string; code: string; name: string }
export interface CreditClass { id: string; classCode: string }

export interface ExamResult {
  id: string
  semesterCode: string
  semesterName: string
  subjectCode: string
  subjectName: string
  creditClassCode: string
  studentCode: string
  studentName: string
  adminClass: string
  dateOfBirth: string
  examStatus: 'Đủ điều kiện' | 'Cấm thi'
  scoreProcessAvg: number | null
  scoreMidterm: number | null
  scoreClo2: number | null
  scoreClo3: number | null
  scoreClo4: number | null
  scoreFinal: number | null
  gpa: number | null
  groupName: string | null
}

export interface ResultFilters {
  semesterId?: string
  subjectId?: string
  creditClassId?: string
}

export async function getResults(filters: ResultFilters = {}): Promise<ExamResult[]> {
  const params = new URLSearchParams()
  if (filters.semesterId) params.set('semesterId', filters.semesterId)
  if (filters.subjectId) params.set('subjectId', filters.subjectId)
  if (filters.creditClassId) params.set('creditClassId', filters.creditClassId)
  const qs = params.toString() ? `?${params}` : ''
  const data = await apiFetch<{ results: ExamResult[] }>(`/api/results${qs}`)
  return data.results
}

export async function getSemesters(): Promise<Semester[]> {
  const data = await apiFetch<{ semesters: Semester[] }>('/api/semesters')
  return data.semesters
}

export async function getSubjects(semesterId: string): Promise<Subject[]> {
  const data = await apiFetch<{ subjects: Subject[] }>(`/api/subjects?semesterId=${semesterId}`)
  return data.subjects
}

export async function getCreditClasses(subjectId: string): Promise<CreditClass[]> {
  const data = await apiFetch<{ creditClasses: CreditClass[] }>(`/api/credit-classes?subjectId=${subjectId}`)
  return data.creditClasses
}
