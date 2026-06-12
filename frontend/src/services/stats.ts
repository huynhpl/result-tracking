import { apiFetch } from './api'

export interface GradeBand {
  label: string
  min: number
  max: number
  count: number
  percent: number
}

export interface DistributionResult {
  bands: GradeBand[]
  total: number
  field: string
}

export interface DistributionParams {
  subjectId?: string
  creditClassId?: string
}

export async function getDistribution(params: DistributionParams): Promise<DistributionResult> {
  const qs = new URLSearchParams()
  if (params.subjectId) qs.set('subjectId', params.subjectId)
  if (params.creditClassId) qs.set('creditClassId', params.creditClassId)
  return apiFetch<DistributionResult>(`/api/stats-distribution?${qs}`)
}
