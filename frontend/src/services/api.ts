export async function apiFetch<T = unknown>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, { credentials: 'include', ...options })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const err = new Error(body?.message ?? `Request failed: ${res.status}`) as Error & { status: number; code: string }
    err.status = res.status
    err.code = body?.error ?? 'unknown_error'
    throw err
  }
  return res.json() as Promise<T>
}
