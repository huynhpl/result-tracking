import { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { name, logout } = useAuth()

  const navStyle = (isActive: boolean) => ({
    padding: '8px 16px', textDecoration: 'none', borderRadius: 6,
    background: isActive ? '#2563eb' : 'transparent',
    color: isActive ? '#fff' : '#374151',
    fontWeight: 500, fontSize: 14,
  })

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0 24px', display: 'flex', alignItems: 'center', gap: 8, height: 56 }}>
        <span style={{ fontWeight: 700, fontSize: 16, marginRight: 16 }}>Quản lý điểm</span>
        <NavLink to="/admin/dashboard" style={({ isActive }) => navStyle(isActive)}>Kết quả thi</NavLink>
        <NavLink to="/admin/stats" style={({ isActive }) => navStyle(isActive)}>Thống kê</NavLink>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 14, color: '#6b7280', marginRight: 12 }}>{name}</span>
        <button onClick={logout} style={{ padding: '6px 14px', cursor: 'pointer', borderRadius: 6, border: '1px solid #d1d5db' }}>
          Đăng xuất
        </button>
      </nav>
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 16px' }}>
        {children}
      </main>
    </div>
  )
}
