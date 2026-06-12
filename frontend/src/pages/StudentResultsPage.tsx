import { useAuth } from '../hooks/useAuth'
import { useResults } from '../hooks/useResults'
import { ExamResult } from '../services/results'

const GRADE_SCALE = [
  { range: '9.0 – 10',  letter: 'A+', credit: 4.0, label: 'Xuất sắc',   color: '#fff', textColor: '#065f46', bg: 'linear-gradient(135deg,#10b981,#059669)', border: '#059669' },
  { range: '8.5 – 8.9', letter: 'A',  credit: 3.7, label: 'Giỏi',       color: '#fff', textColor: '#065f46', bg: 'linear-gradient(135deg,#34d399,#10b981)', border: '#10b981' },
  { range: '8.0 – 8.4', letter: 'B+', credit: 3.5, label: 'Giỏi',       color: '#fff', textColor: '#1e40af', bg: 'linear-gradient(135deg,#60a5fa,#3b82f6)', border: '#3b82f6' },
  { range: '7.0 – 7.9', letter: 'B',  credit: 3.0, label: 'Khá',        color: '#fff', textColor: '#1e40af', bg: 'linear-gradient(135deg,#93c5fd,#60a5fa)', border: '#60a5fa' },
  { range: '6.5 – 6.9', letter: 'C+', credit: 2.5, label: 'Khá',        color: '#fff', textColor: '#92400e', bg: 'linear-gradient(135deg,#fbbf24,#f59e0b)', border: '#f59e0b' },
  { range: '5.5 – 6.4', letter: 'C',  credit: 2.0, label: 'Trung bình', color: '#fff', textColor: '#92400e', bg: 'linear-gradient(135deg,#fcd34d,#fbbf24)', border: '#fbbf24' },
  { range: '5.0 – 5.4', letter: 'D+', credit: 1.5, label: 'Trung bình', color: '#fff', textColor: '#9a3412', bg: 'linear-gradient(135deg,#fb923c,#f97316)', border: '#f97316' },
  { range: '4.0 – 4.9', letter: 'D',  credit: 1.0, label: 'Trung bình', color: '#fff', textColor: '#9a3412', bg: 'linear-gradient(135deg,#fca5a5,#f87171)', border: '#f87171' },
  { range: '< 4.0',     letter: 'F',  credit: 0,   label: 'Không đạt',  color: '#fff', textColor: '#991b1b', bg: 'linear-gradient(135deg,#f87171,#ef4444)', border: '#ef4444' },
]

function getGradeRow(gpa: number | null) {
  if (gpa === null) return null
  if (gpa >= 9.0) return GRADE_SCALE[0]
  if (gpa >= 8.5) return GRADE_SCALE[1]
  if (gpa >= 8.0) return GRADE_SCALE[2]
  if (gpa >= 7.0) return GRADE_SCALE[3]
  if (gpa >= 6.5) return GRADE_SCALE[4]
  if (gpa >= 5.5) return GRADE_SCALE[5]
  if (gpa >= 5.0) return GRADE_SCALE[6]
  if (gpa >= 4.0) return GRADE_SCALE[7]
  return GRADE_SCALE[8]
}

function GradeScaleTable({ currentGpa }: { currentGpa: number | null }) {
  const activeRow = getGradeRow(currentGpa)

  return (
    <div style={{
      background: '#fff', borderRadius: 20, padding: '24px 28px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)', border: '1px solid #f0f0f0',
    }}>
      <div style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 18 }}>
        📊 Thang điểm quy đổi tín chỉ
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
        {GRADE_SCALE.map((row) => {
          const isActive = activeRow?.letter === row.letter
          return (
            <div key={row.letter} style={{
              borderRadius: 14, padding: '14px 12px', textAlign: 'center',
              background: isActive ? row.bg : '#f8fafc',
              border: isActive ? `2px solid ${row.border}` : '1px solid #e5e7eb',
              boxShadow: isActive ? `0 4px 16px ${row.border}55` : 'none',
              transform: isActive ? 'scale(1.04)' : 'scale(1)',
              transition: 'all 0.2s',
              position: 'relative' as const,
            }}>
              {isActive && (
                <div style={{
                  position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)',
                  background: row.border, color: '#fff', fontSize: 10, fontWeight: 700,
                  padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap' as const,
                }}>★ Của bạn</div>
              )}
              <div style={{
                fontSize: 24, fontWeight: 800,
                color: isActive ? '#fff' : '#374151',
              }}>{row.letter}</div>
              <div style={{
                fontSize: 12, fontWeight: 600, marginTop: 2,
                color: isActive ? 'rgba(255,255,255,0.9)' : '#6b7280',
              }}>{row.range}</div>
              <div style={{
                fontSize: 11, marginTop: 6, padding: '3px 0',
                borderTop: `1px solid ${isActive ? 'rgba(255,255,255,0.3)' : '#e5e7eb'}`,
                color: isActive ? 'rgba(255,255,255,0.85)' : '#9ca3af',
              }}>
                {row.credit.toFixed(1)} TC · {row.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ResultCard({ r }: { r: ExamResult }) {
  const grade = getGradeRow(r.gpa)
  const banned = r.examStatus === 'Cấm thi'

  return (
    <div style={{
      background: '#fff', borderRadius: 20, overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginBottom: 20,
      border: '1px solid #f0f0f0',
    }}>
      {/* Colored top bar */}
      <div style={{
        height: 6,
        background: banned
          ? 'linear-gradient(90deg,#f87171,#ef4444)'
          : (grade?.bg ?? 'linear-gradient(90deg,#60a5fa,#3b82f6)'),
      }} />

      <div style={{ padding: '22px 26px' }}>
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
              {r.subjectName}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', display: 'flex', gap: 12, flexWrap: 'wrap' as const }}>
              <span>🏫 {r.subjectCode}</span>
              <span>📅 {r.semesterName}</span>
              <span>👥 Lớp HC: {r.adminClass}</span>
              {r.groupName && <span>🔖 Nhóm: <b style={{ color: '#374151' }}>{r.groupName}</b></span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{
              padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 600,
              color: banned ? '#dc2626' : '#16a34a',
              background: banned ? '#fef2f2' : '#f0fdf4',
              border: `1px solid ${banned ? '#fecaca' : '#bbf7d0'}`,
            }}>{r.examStatus}</span>
            {!banned && grade && (
              <span style={{
                padding: '5px 14px', borderRadius: 20, fontSize: 13, fontWeight: 700,
                color: '#fff', background: grade.bg, boxShadow: `0 2px 8px ${grade.border}66`,
              }}>{grade.label}</span>
            )}
          </div>
        </div>

        {/* Score blocks */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'stretch' }}>
          {/* Process avg */}
          <ScoreBlock label="TB Kiểm tra" value={r.scoreProcessAvg} accent="#8b5cf6" />
          {/* Midterm */}
          <ScoreBlock label="Giữa kỳ" value={r.scoreMidterm} accent="#06b6d4" />

          <div style={{ width: 1, background: '#f0f0f0', margin: '0 4px' }} />

          {/* KTHP — highlighted */}
          <ScoreBlock label="Điểm KTHP" value={r.scoreFinal} accent="#f59e0b" big />

          {/* GPA */}
          <div style={{
            flex: 1, minWidth: 100, borderRadius: 16, padding: '16px 20px',
            background: grade ? grade.bg : '#f8fafc',
            boxShadow: grade ? `0 4px 16px ${grade.border}44` : 'none',
            display: 'flex', flexDirection: 'column' as const, alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.8)', marginBottom: 4, letterSpacing: 1 }}>
              GPA
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#fff', lineHeight: 1 }}>
              {r.gpa ?? '—'}
            </div>
            {grade && (
              <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.9)', marginTop: 6 }}>
                {grade.letter}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ScoreBlock({ label, value, accent, big }: { label: string; value: number | null; accent: string; big?: boolean }) {
  return (
    <div style={{
      borderRadius: 16, padding: big ? '16px 24px' : '14px 18px',
      background: value === null ? '#f8fafc' : `${accent}12`,
      border: `1.5px solid ${value === null ? '#e5e7eb' : `${accent}40`}`,
      display: 'flex', flexDirection: 'column' as const, alignItems: 'center',
      minWidth: big ? 110 : 88,
      position: 'relative' as const,
    }}>
      {big && (
        <div style={{
          position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)',
          background: accent, color: '#fff', fontSize: 10, fontWeight: 700,
          padding: '2px 10px', borderRadius: 10, whiteSpace: 'nowrap' as const,
          boxShadow: `0 2px 8px ${accent}66`,
        }}>KTHP</div>
      )}
      <div style={{
        fontSize: big ? 32 : 26, fontWeight: 800,
        color: value === null ? '#d1d5db' : accent,
        lineHeight: 1,
      }}>
        {value ?? '—'}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: value === null ? '#9ca3af' : '#6b7280', marginTop: 6 }}>
        {label}
      </div>
    </div>
  )
}

export default function StudentResultsPage() {
  const { name, studentCode, logout } = useAuth()
  const { results, loading, error } = useResults()

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#eff6ff 0%,#f0fdf4 100%)' }}>
      {/* Navbar */}
      <div style={{
        background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid #e5e7eb', padding: '0 24px', height: 60,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky' as const, top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 15,
            boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
          }}>
            {name?.[0] ?? 'S'}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{name}</div>
            <div style={{ fontSize: 12, color: '#6b7280' }}>{studentCode}</div>
          </div>
        </div>
        <button onClick={logout} style={{
          padding: '7px 18px', cursor: 'pointer', borderRadius: 10,
          border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151',
          fontSize: 13, fontWeight: 600, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        }}>
          Đăng xuất
        </button>
      </div>

      <div style={{ maxWidth: 820, margin: '0 auto', padding: '32px 16px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: '#111827' }}>
            Kết quả thi 🎓
          </h1>
          <div style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>Tra cứu điểm thi các môn học</div>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: 80, color: '#6b7280' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>⏳</div>
            Đang tải dữ liệu...
          </div>
        )}
        {error && (
          <div style={{ padding: 20, borderRadius: 14, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
            Lỗi: {error}
          </div>
        )}
        {!loading && !error && results.length === 0 && (
          <div style={{ textAlign: 'center', padding: 80, color: '#6b7280', background: '#fff', borderRadius: 20, border: '1px solid #f0f0f0' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            Chưa có kết quả thi nào.
          </div>
        )}

        {results.map((r) => <ResultCard key={r.id} r={r} />)}

        {results.length > 0 && (
          <GradeScaleTable currentGpa={results[0].gpa} />
        )}
      </div>
    </div>
  )
}
