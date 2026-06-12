import { useState, FormEvent } from 'react'
import { ExamResult } from '../services/results'
import { ResultFormData } from '../services/admin'

interface Props {
  creditClassId: string
  initial?: ExamResult
  onSubmit: (data: ResultFormData) => Promise<void>
  onCancel: () => void
}

function numOrNull(v: string): number | null {
  return v === '' ? null : Number(v)
}

export default function ResultForm({ creditClassId, initial, onSubmit, onCancel }: Props) {
  const [studentCode, setStudentCode] = useState(initial?.studentCode ?? '')
  const [examStatus, setExamStatus] = useState<'Đủ điều kiện' | 'Cấm thi'>(initial?.examStatus ?? 'Đủ điều kiện')
  const [scoreProcessAvg, setScoreProcessAvg] = useState(initial?.scoreProcessAvg?.toString() ?? '')
  const [scoreMidterm, setScoreMidterm] = useState(initial?.scoreMidterm?.toString() ?? '')
  const [scoreClo2, setScoreClo2] = useState(initial?.scoreClo2?.toString() ?? '')
  const [scoreClo3, setScoreClo3] = useState(initial?.scoreClo3?.toString() ?? '')
  const [scoreClo4, setScoreClo4] = useState(initial?.scoreClo4?.toString() ?? '')
  const [scoreFinal, setScoreFinal] = useState(initial?.scoreFinal?.toString() ?? '')
  const [gpa, setGpa] = useState(initial?.gpa?.toString() ?? '')
  const [groupName, setGroupName] = useState(initial?.groupName ?? '')
  const [errors, setErrors] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const validate = (): string[] => {
    const errs: string[] = []
    const scoreFields = [
      ['TB Kiểm tra', scoreProcessAvg], ['Giữa kỳ', scoreMidterm],
      ['CLO2', scoreClo2], ['CLO3', scoreClo3], ['CLO4', scoreClo4],
      ['Điểm', scoreFinal], ['GPA', gpa],
    ]
    for (const [label, val] of scoreFields) {
      if (val !== '') {
        const n = Number(val)
        if (isNaN(n) || n < 0 || n > 10) errs.push(`${label} phải là số từ 0 đến 10`)
      }
    }
    return errs
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (errs.length) { setErrors(errs); return }
    setSaving(true)
    try {
      await onSubmit({
        creditClassId, studentCode, examStatus,
        scoreProcessAvg: numOrNull(scoreProcessAvg),
        scoreMidterm: numOrNull(scoreMidterm),
        scoreClo2: numOrNull(scoreClo2),
        scoreClo3: numOrNull(scoreClo3),
        scoreClo4: numOrNull(scoreClo4),
        scoreFinal: numOrNull(scoreFinal),
        gpa: numOrNull(gpa),
        groupName: groupName || null,
      })
    } catch (err: unknown) {
      setErrors([(err as Error).message])
    } finally {
      setSaving(false)
    }
  }

  const inputStyle = { width: '100%', padding: '6px 10px', border: '1px solid #d1d5db', borderRadius: 6, boxSizing: 'border-box' as const }
  const label = (text: string) => <label style={{ display: 'block', marginBottom: 4, fontWeight: 500, fontSize: 13 }}>{text}</label>

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 32, width: 480, maxHeight: '90vh', overflowY: 'auto' }}>
        <h2 style={{ margin: '0 0 20px' }}>{initial ? 'Sửa kết quả' : 'Thêm kết quả'}</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            {label('Mã sinh viên')}
            <input value={studentCode} onChange={(e) => setStudentCode(e.target.value)} required disabled={!!initial} style={inputStyle} />
          </div>
          <div style={{ marginBottom: 12 }}>
            {label('Trạng thái thi')}
            <select value={examStatus} onChange={(e) => setExamStatus(e.target.value as 'Đủ điều kiện' | 'Cấm thi')} style={inputStyle}>
              <option>Đủ điều kiện</option>
              <option>Cấm thi</option>
            </select>
          </div>
          {[
            ['TB Kiểm tra', scoreProcessAvg, setScoreProcessAvg],
            ['Giữa kỳ', scoreMidterm, setScoreMidterm],
            ['CLO2', scoreClo2, setScoreClo2],
            ['CLO3', scoreClo3, setScoreClo3],
            ['CLO4', scoreClo4, setScoreClo4],
            ['Điểm', scoreFinal, setScoreFinal],
            ['GPA', gpa, setGpa],
          ].map(([l, v, s]) => (
            <div key={l as string} style={{ marginBottom: 12 }}>
              {label(l as string)}
              <input type="number" step="0.01" min="0" max="10" value={v as string}
                onChange={(e) => (s as (v: string) => void)(e.target.value)} style={inputStyle} />
            </div>
          ))}
          <div style={{ marginBottom: 16 }}>
            {label('Nhóm')}
            <input value={groupName} onChange={(e) => setGroupName(e.target.value)} style={inputStyle} />
          </div>

          {errors.length > 0 && (
            <div style={{ color: '#dc2626', marginBottom: 12, padding: '8px 12px', background: '#fef2f2', borderRadius: 6 }}>
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onCancel} style={{ padding: '8px 16px', cursor: 'pointer' }}>Hủy</button>
            <button type="submit" disabled={saving} style={{ padding: '8px 16px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
