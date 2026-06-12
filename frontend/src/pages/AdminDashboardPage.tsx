import { useState, useCallback } from 'react'
import { useResults } from '../hooks/useResults'
import ResultsFilter from '../components/ResultsFilter'
import ResultsTable from '../components/ResultsTable'
import ResultForm from '../components/ResultForm'
import ImportButton from '../components/ImportButton'
import ImportSummaryModal from '../components/ImportSummaryModal'
import AdminLayout from '../components/AdminLayout'
import { ExamResult } from '../services/results'
import { createResult, updateResult, deleteResult, ResultFormData } from '../services/admin'
import { ImportResult } from '../services/import'

export default function AdminDashboardPage() {
  const { results, loading, error, filters, setFilter } = useResults()
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState<ExamResult | undefined>()
  const [importSummary, setImportSummary] = useState<ImportResult | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1)
    setFilter({})
  }, [])

  const handleCreate = async (data: ResultFormData) => {
    await createResult(data)
    setShowForm(false)
    refresh()
  }

  const handleEdit = async (data: ResultFormData) => {
    if (editTarget) await updateResult(editTarget.id, data)
    setEditTarget(undefined)
    refresh()
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Xác nhận xóa kết quả này?')) return
    await deleteResult(id)
    refresh()
  }

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Quản lý kết quả thi</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <ImportButton
            creditClassId={filters.creditClassId}
            onComplete={(summary) => { setImportSummary(summary); refresh() }}
          />
          <button
            onClick={() => setShowForm(true)}
            style={{ padding: '7px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}
          >
            + Thêm kết quả
          </button>
        </div>
      </div>

      <ResultsFilter filters={filters} onFilterChange={setFilter} />
      <ResultsTable
        key={refreshKey}
        results={results}
        loading={loading}
        error={error}
        showActions
        onEdit={(r) => setEditTarget(r)}
        onDelete={handleDelete}
      />

      {showForm && (
        <ResultForm
          creditClassId={filters.creditClassId ?? ''}
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editTarget && (
        <ResultForm
          creditClassId={editTarget.creditClassCode}
          initial={editTarget}
          onSubmit={handleEdit}
          onCancel={() => setEditTarget(undefined)}
        />
      )}

      {importSummary && (
        <ImportSummaryModal
          summary={importSummary}
          onClose={() => setImportSummary(null)}
        />
      )}
    </AdminLayout>
  )
}
