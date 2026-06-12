import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET!
const EXPIRY_SECONDS = 1800

export interface JwtPayload {
  role: 'student' | 'admin'
  studentCode?: string
  name?: string
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: EXPIRY_SECONDS })
}

export function verifyToken(cookieHeader: string | undefined): JwtPayload | null {
  if (!cookieHeader) return null
  const match = cookieHeader.match(/(?:^|;\s*)rt_session=([^;]+)/)
  if (!match) return null
  try {
    return jwt.verify(match[1], JWT_SECRET) as JwtPayload
  } catch {
    return null
  }
}
