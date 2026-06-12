import { Handler } from '@netlify/functions'
import { clearSessionCookie } from './_lib/cookie'
import { json } from './_lib/response'

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: '' }
  }
  return json(200, { ok: true }, { 'Set-Cookie': clearSessionCookie() })
}
