import { Handler } from '@netlify/functions'
import { verifyToken } from './_lib/jwt'
import { json, error } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'GET') return error(405, 'method_not_allowed', 'Method not allowed')

  const payload = verifyToken(event.headers['cookie'] ?? event.headers['Cookie'])
  if (!payload) return error(401, 'unauthorized', 'Not authenticated')

  return json(200, { role: payload.role, studentCode: payload.studentCode ?? null, name: payload.name ?? null })
}
