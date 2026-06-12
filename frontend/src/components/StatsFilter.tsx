import { useState, useEffect } from 'react'
import { getSemesters, getSubjects, getCreditClasses, Semester, Subject, CreditClass } from '../services/results'

interface Props {
  onParamsChange: (params: { subjectId?: string; creditClassId?: string }) => void
}

export default function StatsFilter({ onParamsChange }: Props) {
  const [semesters, setSemesters] = useState<Semester[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [creditClasses, setCreditClasses] = useState<CreditClass[]>([])
  const [semesterId, setSemesterId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [creditClassId, setCreditClassId] = useState('')

  useEffect(() => { getSemesters().then(setSemesters).catch(() => {}) }, [])

  useEffect(() => {
    setSubjects([]); setSubjectId(''); setCreditClasses([]); setCreditClassId('')
    if (semesterId) getSubjects(semesterId).then(setSubjects).catch(() => {})
  }, [semesterId])

  useEffect(() => {
    setCreditClasses([]); setCreditClassId('')
    if (subjectId) getCreditClasses(subjectId).then(setCreditClasses).catch(() => {})
    onParamsChange({ subjectId: subjectId || undefined })
  }, [subjectId])

  useEffect(() => {
    onParamsChange({ subjectId: subjectId || undefined, creditClassId: creditClassId || undefined })
  }, [creditClassId])

  const sel = { padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, marginRight: 8, minWidth: 180 }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
      <select value={semesterId} onChange={(e) => setSemesterId(e.target.value)} style={sel}>
        <option value="">-- Chọn kỳ học --</option>
        {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={!semesterId} style={sel}>
        <option value="">-- Chọn môn học --</option>
        {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
      </select>
      <select value={creditClassId} onChange={(e) => setCreditClassId(e.target.value)} disabled={!subjectId} style={sel}>
        <option value="">-- Tất cả lớp tín chỉ --</option>
        {creditClasses.map((c) => <option key={c.id} value={c.id}>{c.classCode}</option>)}
      </select>
    </div>
  )
}
