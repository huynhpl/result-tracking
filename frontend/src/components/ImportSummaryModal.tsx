import { ImportResult } from '../services/import'

interface Props {
  summary: ImportResult
  onClose: () => void
}

export default function ImportSummaryModal({ summary, onClose }: Props) {
  const { summary: s, rejections } = summary

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: '#fff', borderRadius: 10, padding: 32, width: 560, maxHeight: '80vh', overflowY: 'auto' }}>
        <h2 style={{ margin: '0 0 16px' }}>Kết quả import</h2>

        <div style={{ display: 'flex', gap: 24, marginBottom: 20 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700 }}>{s.totalRows}</div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>Tổng số dòng</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#16a34a' }}>{s.accepted}</div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>Thành công</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: '#dc2626' }}>{s.rejected}</div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>Bị từ chối</div>
          </div>
        </div>

        {rejections.length > 0 && (
          <>
            <h3 style={{ marginBottom: 8 }}>Chi tiết lỗi</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  <th style={{ padding: '6px 10px', background: '#f3f4f6', textAlign: 'left' }}>Dòng</th>
                  <th style={{ padding: '6px 10px', background: '#f3f4f6', textAlign: 'left' }}>Mã SV</th>
                  <th style={{ padding: '6px 10px', background: '#f3f4f6', textAlign: 'left' }}>Lỗi</th>
                </tr>
              </thead>
              <tbody>
                {rejections.map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '6px 10px' }}>{r.row}</td>
                    <td style={{ padding: '6px 10px' }}>{r.studentCode ?? '—'}</td>
                    <td style={{ padding: '6px 10px', color: '#dc2626' }}>{r.errors.join('; ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button onClick={onClose} style={{ padding: '8px 20px', cursor: 'pointer', borderRadius: 6, border: '1px solid #d1d5db' }}>
            Đóng
          </button>
        </div>
      </div>
    </div>
  )
}
