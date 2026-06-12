import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LabelList, ResponsiveContainer } from 'recharts'
import { GradeBand } from '../services/stats'

interface Props {
  bands: GradeBand[]
  total: number
  loading: boolean
  error: string | null
}

export default function GradeDistributionChart({ bands, total, loading, error }: Props) {
  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Đang tải biểu đồ...</div>
  if (error) return <div style={{ padding: 20, color: '#dc2626' }}>Lỗi: {error}</div>
  if (total === 0) return (
    <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>Không có dữ liệu để hiển thị.</div>
  )

  const chartData = bands.map((b) => ({ name: b.label, 'Số SV': b.count, percent: b.percent }))

  return (
    <div>
      <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 8 }}>Tổng số sinh viên: {total}</p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 60, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-20} textAnchor="end" tick={{ fontSize: 12 }} interval={0} />
          <YAxis allowDecimals={false} />
          <Tooltip formatter={(v, n) => [v, n]} />
          <Bar dataKey="Số SV" fill="#2563eb" radius={[4, 4, 0, 0]}>
            <LabelList dataKey="percent" position="top" formatter={(v: number) => `${v}%`} style={{ fontSize: 12 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
