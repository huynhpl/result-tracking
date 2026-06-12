import { useState, FormEvent, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const isAdmin = identifier === 'huynhpl'

  useEffect(() => { setErrorMsg('') }, [identifier])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)
    try {
      const body = isAdmin
        ? { identifier, password }
        : { identifier, dateOfBirth }
      const res = await apiFetch<{ role: string }>('/api/auth-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      navigate(res.role === 'admin' ? '/admin/dashboard' : '/student/results')
    } catch (err: unknown) {
      setErrorMsg((err as Error).message ?? 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', boxSizing: 'border-box',
    border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14,
    outline: 'none', background: '#fafafa',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', marginBottom: 6, fontSize: 13,
    fontWeight: 600, color: '#374151',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '40px 36px',
        width: '100%', maxWidth: 400,
        boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
        border: '1px solid #e5e7eb',
      }}>
        {/* Logo / title */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, background: '#2563eb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px', fontSize: 24,
          }}>🎓</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: '#111827', fontFamily: 'Georgia, serif' }}>
            Tra cứu kết quả thi
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b7280' }}>
            Nhập mã sinh viên hoặc tài khoản quản trị
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Identifier */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Tài khoản</label>
            <input
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              placeholder="Mã sinh viên hoặc tên đăng nhập"
              autoComplete="username"
              style={inputStyle}
            />
          </div>

          {/* Second field — dynamic */}
          <div style={{ marginBottom: 20 }}>
            {isAdmin ? (
              <>
                <label style={labelStyle}>Mật khẩu</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••"
                  autoComplete="current-password"
                  style={inputStyle}
                />
              </>
            ) : (
              <>
                <label style={labelStyle}>Ngày sinh</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  required
                  style={inputStyle}
                />
              </>
            )}
          </div>

          {errorMsg && (
            <div style={{
              color: '#dc2626', marginBottom: 16, padding: '10px 14px',
              background: '#fef2f2', borderRadius: 8, fontSize: 13,
              border: '1px solid #fecaca',
            }}>
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '11px', fontWeight: 700, fontSize: 15,
              background: loading ? '#93c5fd' : '#2563eb', color: '#fff',
              border: 'none', borderRadius: 8, cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {loading ? 'Đang xử lý...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  )
}
