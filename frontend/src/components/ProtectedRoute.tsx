import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

interface Props {
  children: ReactNode
  allowedRoles: Array<'student' | 'admin'>
}

export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const { role, loading } = useAuth()

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Đang tải...</div>
  if (!role) return <Navigate to="/login" replace />
  if (!allowedRoles.includes(role)) {
    return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/student/results'} replace />
  }
  return <>{children}</>
}
