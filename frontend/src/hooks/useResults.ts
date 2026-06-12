import { useState, useEffect } from 'react'
import { getResults, ExamResult, ResultFilters } from '../services/results'

export function useResults(initialFilters: ResultFilters = {}) {
  const [results, setResults] = useState<ExamResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<ResultFilters>(initialFilters)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getResults(filters)
      .then(setResults)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [filters.semesterId, filters.subjectId, filters.creditClassId])

  const setFilter = (patch: Partial<ResultFilters>) => setFilters((f) => ({ ...f, ...patch }))

  return { results, loading, error, filters, setFilter }
}
