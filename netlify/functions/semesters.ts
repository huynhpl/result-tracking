import { Handler } from '@netlify/functions'
import { supabase } from './_lib/supabase'
import { requireAuth } from './_lib/auth-guard'
import { json, error } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return error(405, 'method_not_allowed', 'Method not allowed')
  try { requireAuth(event) } catch (e) { return e as ReturnType<typeof error> }

  const { data, error: dbErr } = await supabase
    .from('semesters')
    .select('id, code, name')
    .order('code', { ascending: false })

  if (dbErr) {
    console.error(JSON.stringify({ timestamp: new Date().toISOString(), function: 'semesters', error: dbErr.message }))
    return error(500, 'internal_error', 'Failed to fetch semesters')
  }
  return json(200, { semesters: data })
}
