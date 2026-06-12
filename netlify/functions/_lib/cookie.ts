export function parseCookie(header: string | undefined): Record<string, string> {
  if (!header) return {}
  return Object.fromEntries(
    header.split(';').map((part) => {
      const [k, ...v] = part.trim().split('=')
      return [k, v.join('=')]
    })
  )
}

export function makeSessionCookie(token: string): string {
  return `rt_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=1800`
}

export function clearSessionCookie(): string {
  return `rt_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`
}
