import { useState, useEffect, useCallback } from 'react'
import { apiFetch } from '../services/api'

export interface AuthState {
  role: 'student' | 'admin' | null
  studentCode: string | null
  name: string | null
  loading: boolean
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>({ role: null, studentCode: null, name: null, loading: true })

  useEffect(() => {
    apiFetch<{ role: 'student' | 'admin'; studentCode: string | null; name: string | null }>('/api/auth-me')
      .then((data) => setAuth({ ...data, loading: false }))
      .catch(() => setAuth({ role: null, studentCode: null, name: null, loading: false }))
  }, [])

  const logout = useCallback(async () => {
    await apiFetch('/api/auth-logout', { method: 'POST' }).catch(() => {})
    setAuth({ role: null, studentCode: null, name: null, loading: false })
    window.location.href = '/login'
  }, [])

  return { ...auth, logout }
}
