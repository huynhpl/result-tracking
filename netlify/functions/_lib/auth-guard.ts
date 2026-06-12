import { HandlerEvent } from '@netlify/functions'
import { verifyToken, JwtPayload } from './jwt'
import { error } from './response'

export function requireAuth(
  event: HandlerEvent,
  allowedRoles: Array<'student' | 'admin'> = ['student', 'admin']
): JwtPayload {
  const payload = verifyToken(event.headers['cookie'] ?? event.headers['Cookie'])
  if (!payload) throw error(401, 'unauthorized', 'Authentication required')
  if (!allowedRoles.includes(payload.role)) throw error(403, 'forbidden', 'Insufficient permissions')
  return payload
}
