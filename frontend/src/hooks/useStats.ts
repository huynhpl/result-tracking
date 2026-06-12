import { useState, useEffect } from 'react'
import { getDistribution, DistributionResult, DistributionParams } from '../services/stats'

export function useStats(params: DistributionParams) {
  const [data, setData] = useState<DistributionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!params.subjectId && !params.creditClassId) { setData(null); return }
    setLoading(true)
    setError(null)
    getDistribution(params)
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [params.subjectId, params.creditClassId])

  return { data, loading, error }
}
