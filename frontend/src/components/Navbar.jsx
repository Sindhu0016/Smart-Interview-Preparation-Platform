import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <nav style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px',
      }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: '18px', color: 'var(--text)' }}>
          Smart Interview Preparation
        </Link>

        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          {token ? (
            <>
              <Link to="/dashboard" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Dashboard</Link>
              <Link to="/skills" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Skills</Link>
              <Link to="/mcq" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>MCQ Quiz</Link>
              <Link to="/mock-interview" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Mock Interview</Link>
              <Link to="/coding" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Coding</Link>
              <Link to="/resume" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Resume</Link>
              <Link to="/profile" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Profile</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" style={{ color: 'var(--warning)', fontSize: '14px' }}>Admin</Link>
              )}
              <button className="btn btn-secondary" onClick={logout} style={{ padding: '6px 14px', fontSize: '13px' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '13px' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '6px 14px', fontSize: '13px' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
