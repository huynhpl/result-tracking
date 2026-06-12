import { ExamResult } from '../services/results'

interface Props {
  results: ExamResult[]
  loading: boolean
  error: string | null
  showActions?: boolean
  onEdit?: (r: ExamResult) => void
  onDelete?: (id: string) => void
}

const th = { padding: '8px 12px', background: '#f3f4f6', borderBottom: '2px solid #e5e7eb', whiteSpace: 'nowrap' as const, fontSize: 13 }
const td = (banned: boolean) => ({ padding: '7px 12px', fontSize: 13, background: banned ? '#fef2f2' : undefined })

export default function ResultsTable({ results, loading, error, showActions, onEdit, onDelete }: Props) {
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải dữ liệu...</div>
  if (error) return <div style={{ padding: 20, color: '#dc2626' }}>Lỗi: {error}</div>
  if (results.length === 0) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>
      Không có kết quả nào.
    </div>
  )

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr>
            <th style={th}>Mã SV</th>
            <th style={th}>Họ tên</th>
            <th style={th}>Ngày sinh</th>
            <th style={th}>Lớp HC</th>
            <th style={th}>Trạng thái</th>
            <th style={th}>TB KT</th>
            <th style={th}>Giữa kỳ</th>
            <th style={th}>CLO2</th>
            <th style={th}>CLO3</th>
            <th style={th}>CLO4</th>
            <th style={th}>Điểm</th>
            <th style={th}>GPA</th>
            {showActions && <th style={th}>Thao tác</th>}
          </tr>
        </thead>
        <tbody>
          {results
            .slice()
            .sort((a, b) => a.studentName.localeCompare(b.studentName, 'vi'))
            .map((r) => {
              const banned = r.examStatus === 'Cấm thi'
              return (
                <tr key={r.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={td(banned)}>{r.studentCode}</td>
                  <td style={td(banned)}>{r.studentName}</td>
                  <td style={td(banned)}>{r.dateOfBirth}</td>
                  <td style={td(banned)}>{r.adminClass}</td>
                  <td style={{ ...td(banned), color: banned ? '#dc2626' : '#16a34a', fontWeight: 600 }}>{r.examStatus}</td>
                  <td style={td(banned)}>{r.scoreProcessAvg ?? '—'}</td>
                  <td style={td(banned)}>{r.scoreMidterm ?? '—'}</td>
                  <td style={td(banned)}>{r.scoreClo2 ?? '—'}</td>
                  <td style={td(banned)}>{r.scoreClo3 ?? '—'}</td>
                  <td style={td(banned)}>{r.scoreClo4 ?? '—'}</td>
                  <td style={td(banned)}>{r.scoreFinal ?? '—'}</td>
                  <td style={{ ...td(banned), fontWeight: 600 }}>{r.gpa ?? '—'}</td>
                  {showActions && (
                    <td style={td(banned)}>
                      <button onClick={() => onEdit?.(r)} style={{ marginRight: 6, padding: '3px 10px', cursor: 'pointer' }}>Sửa</button>
                      <button onClick={() => onDelete?.(r.id)} style={{ padding: '3px 10px', cursor: 'pointer', color: '#dc2626' }}>Xóa</button>
                    </td>
                  )}
                </tr>
              )
            })}
        </tbody>
      </table>
    </div>
  )
}
