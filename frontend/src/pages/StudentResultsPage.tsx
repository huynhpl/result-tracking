import { useAuth } from '../hooks/useAuth'
import { useResults } from '../hooks/useResults'
import ResultsFilter from '../components/ResultsFilter'
import ResultsTable from '../components/ResultsTable'

export default function StudentResultsPage() {
  const { name, logout } = useAuth()
  const { results, loading, error, filters, setFilter } = useResults()

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 22 }}>Kết quả thi của {name}</h1>
        <button onClick={logout} style={{ padding: '6px 16px', cursor: 'pointer' }}>Đăng xuất</button>
      </div>

      <ResultsFilter filters={filters} onFilterChange={setFilter} />
      <ResultsTable results={results} loading={loading} error={error} />
    </div>
  )
}
