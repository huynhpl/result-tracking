import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return error(405, 'method_not_allowed', 'Method not allowed')
  try { requireAuth(event) } catch (e) { return e as ReturnType<typeof error> }

  const subjectId = event.queryStringParameters?.subjectId
  if (!subjectId) return error(400, 'validation_error', 'subjectId is required')

  const { data, error: dbErr } = await supabase
    .from('credit_classes')
    .select('id, class_code')
    .eq('subject_id', subjectId)
    .order('class_code')

  if (dbErr) {
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), function: 'credit-classes', error: dbErr.message }))
    return error(500, 'internal_error', 'Failed to fetch credit classes')
  }
  return json(200, { creditClasses: data })
}
