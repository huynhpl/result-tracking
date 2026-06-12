import { useState } from 'react'
import AdminLayout from '../components/AdminLayout'
import StatsFilter from '../components/StatsFilter'
import GradeDistributionChart from '../components/GradeDistributionChart'
import { useStats } from '../hooks/useStats'

export default function StatsPage() {
  const [params, setParams] = useState<{ subjectId?: string; creditClassId?: string }>({})
  const { data, loading, error } = useStats(params)

  return (
    <AdminLayout>
      <h2 style={{ marginBottom: 16 }}>Thống kê kết quả thi</h2>
      <StatsFilter onParamsChange={setParams} />
      {!params.subjectId && !params.creditClassId ? (
        <div style={{ padding: 40, textAlign: 'center', color: '#6b7280' }}>
          Chọn môn học để xem biểu đồ phân bố điểm.
        </div>
      ) : (
        <GradeDistributionChart
          bands={data?.bands ?? []}
          total={data?.total ?? 0}
          loading={loading}
          error={error}
        />
      )}
    </AdminLayout>
  )
}
