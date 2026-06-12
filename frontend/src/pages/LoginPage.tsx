import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../services/api'

type Tab = 'student' | 'admin'

export default function LoginPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('student')
  const [studentCode, setStudentCode] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)
    try {
      if (tab === 'student') {
        await apiFetch<{ role: string }>('/api/auth-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'student', studentCode, dateOfBirth }),
        })
        navigate('/student/results')
      } else {
        await apiFetch<{ role: string }>('/api/auth-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'admin', username, password }),
        })
        navigate('/admin/dashboard')
      }
    } catch (err: unknown) {
      setErrorMsg((err as Error).message ?? 'Đăng nhập thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: '0 16px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: 24 }}>Tra cứu kết quả thi</h1>

      <div style={{ display: 'flex', borderBottom: '2px solid #e5e7eb', marginBottom: 24 }}>
        {(['student', 'admin'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setErrorMsg('') }}
            style={{
              flex: 1, padding: '10px 0', border: 'none', background: 'none', cursor: 'pointer',
              fontWeight: tab === t ? 700 : 400,
              borderBottom: tab === t ? '2px solid #2563eb' : '2px solid transparent',
              marginBottom: -2,
            }}
          >
            {t === 'student' ? 'Sinh viên' : 'Giảng viên'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {tab === 'student' ? (
          <>
            <label style={{ display: 'block', marginBottom: 4 }}>Mã sinh viên</label>
            <input
              value={studentCode} onChange={(e) => setStudentCode(e.target.value)}
              required placeholder="VD: B25DCTV015"
              style={{ width: '100%', padding: '8px 12px', marginBottom: 16, boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: 6 }}
            />
            <label style={{ display: 'block', marginBottom: 4 }}>Ngày sinh (YYYY-MM-DD)</label>
            <input
              type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)}
              required
              style={{ width: '100%', padding: '8px 12px', marginBottom: 16, boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: 6 }}
            />
          </>
        ) : (
          <>
            <label style={{ display: 'block', marginBottom: 4 }}>Tên đăng nhập</label>
            <input
              value={username} onChange={(e) => setUsername(e.target.value)}
              required placeholder="admin"
              style={{ width: '100%', padding: '8px 12px', marginBottom: 16, boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: 6 }}
            />
            <label style={{ display: 'block', marginBottom: 4 }}>Mật khẩu</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              required placeholder="admin"
              style={{ width: '100%', padding: '8px 12px', marginBottom: 16, boxSizing: 'border-box', border: '1px solid #d1d5db', borderRadius: 6 }}
            />
          </>
        )}

        {errorMsg && (
          <div style={{ color: '#dc2626', marginBottom: 12, padding: '8px 12px', background: '#fef2f2', borderRadius: 6 }}>
            {errorMsg}
          </div>
        )}

        <button
          type="submit" disabled={loading}
          style={{ width: '100%', padding: '10px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}
        >
          {loading ? 'Đang xử lý...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  )
}
