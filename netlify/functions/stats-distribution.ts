import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'

const BANDS = [
  { label: 'Xuất sắc (9.0–10)', min: 9.0, max: 10.0 },
  { label: 'Giỏi (8.0–8.9)', min: 8.0, max: 8.99 },
  { label: 'Khá (7.0–7.9)', min: 7.0, max: 7.99 },
  { label: 'Trung bình (5.0–6.9)', min: 5.0, max: 6.99 },
  { label: 'Yếu/Kém (<5.0)', min: 0, max: 4.99 },
]

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return error(405, 'method_not_allowed', 'Method not allowed')
  try { requireAuth(event, ['admin']) } catch (e) { return e as ReturnType<typeof error> }

  const { subjectId, creditClassId } = event.queryStringParameters ?? {}
  if (!subjectId && !creditClassId) {
    return error(400, 'validation_error', 'subjectId or creditClassId is required')
  }

  let creditClassIds: string[] = []
  if (creditClassId) {
    creditClassIds = [creditClassId]
  } else {
    const { data } = await supabase.from('credit_classes').select('id').eq('subject_id', subjectId!)
    creditClassIds = (data ?? []).map((c) => c.id)
  }

  if (creditClassIds.length === 0) {
    const empty = BANDS.map((b) => ({ ...b, count: 0, percent: 0 }))
    return json(200, { bands: empty, total: 0, field: 'gpa' })
  }

  const { data, error: dbErr } = await supabase
    .from('exam_results')
    .select('gpa')
    .in('credit_class_id', creditClassIds)
    .not('gpa', 'is', null)

  if (dbErr) {
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), function: 'stats-distribution', error: dbErr.message }))
    return error(500, 'internal_error', dbErr.message)
  }

  const gpas = (data ?? []).map((r) => Number(r.gpa))
  const total = gpas.length

  const bands = BANDS.map((b) => {
    const count = gpas.filter((g) => g >= b.min && g <= b.max).length
    return { ...b, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 }
  })

  return json(200, { bands, total, field: 'gpa' })
}
