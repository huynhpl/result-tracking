import { useState, useEffect } from 'react'
import { getSemesters, getSubjects, getCreditClasses, Semester, Subject, CreditClass } from '../services/results'
import { ResultFilters } from '../services/results'

interface Props {
  filters: ResultFilters
  onFilterChange: (patch: Partial<ResultFilters>) => void
}

export default function ResultsFilter({ filters, onFilterChange }: Props) {
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [creditClasses, setCreditClasses] = useState<CreditClass[]>([])

  useEffect(() => { getSemesters().then(setSemesters).catch(() => {}) }, [])

  useEffect(() => {
    setSubjects([])
    setCreditClasses([])
    if (filters.semesterId) getSubjects(filters.semesterId).then(setSubjects).catch(() => {})
  }, [filters.semesterId])

  useEffect(() => {
    setCreditClasses([])
    if (filters.subjectId) getCreditClasses(filters.subjectId).then(setCreditClasses).catch(() => {})
  }, [filters.subjectId])

  const selectStyle = { padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, marginRight: 8, minWidth: 180 }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
      <select
        value={filters.semesterId ?? ''}
        onChange={(e) => onFilterChange({ semesterId: e.target.value || undefined, subjectId: undefined, creditClassId: undefined })}
        style={selectStyle}
      >
        <option value="">-- Tất cả kỳ học --</option>
        {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      <select
        value={filters.subjectId ?? ''}
        onChange={(e) => onFilterChange({ subjectId: e.target.value || undefined, creditClassId: undefined })}
        disabled={!filters.semesterId}
        style={selectStyle}
      >
        <option value="">-- Tất cả môn học --</option>
        {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
      </select>

      <select
        value={filters.creditClassId ?? ''}
        onChange={(e) => onFilterChange({ creditClassId: e.target.value || undefined })}
        disabled={!filters.subjectId}
        style={selectStyle}
      >
        <option value="">-- Tất cả lớp tín chỉ --</option>
        {creditClasses.map((c) => <option key={c.id} value={c.id}>{c.classCode}</option>)}
      </select>
    </div>
  )
}
