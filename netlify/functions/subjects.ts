import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return error(405, 'method_not_allowed', 'Method not allowed')
  try { requireAuth(event) } catch (e) { return e as ReturnType<typeof error> }

  const semesterId = event.queryStringParameters?.semesterId
  if (!semesterId) return error(400, 'validation_error', 'semesterId is required')

  const { data, error: dbErr } = await supabase
    .from('subjects')
    .select('id, code, name')
    .eq('semester_id', semesterId)
    .order('code')

  if (dbErr) {
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), function: 'subjects', error: dbErr.message }))
    return error(500, 'internal_error', 'Failed to fetch subjects')
  }
  return json(200, { subjects: data })
}
