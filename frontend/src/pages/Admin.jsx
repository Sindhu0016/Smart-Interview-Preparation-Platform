import { useEffect, useState } from 'react'
import { adminAPI } from '../api/client'

export default function Admin() {
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState(null)

  useEffect(() => {
    adminAPI.users().then((res) => setUsers(res.data))
    adminAPI.stats().then((res) => setStats(res.data))
  }, [])

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Admin Panel</h1>
      <p className="page-subtitle">Manage users and monitor platform usage</p>

      {stats && (
        <div className="grid-4" style={{ marginBottom: '32px' }}>
          <div className="card stat-card">
            <div className="value">{stats.total_users}</div>
            <div className="label">Total Users</div>
          </div>
          <div className="card stat-card">
            <div className="value">{stats.total_students}</div>
            <div className="label">Students</div>
          </div>
          <div className="card stat-card">
            <div className="value">{stats.mock_interviews}</div>
            <div className="label">Mock Interviews</div>
          </div>
          <div className="card stat-card">
            <div className="value">{stats.coding_submissions}</div>
            <div className="label">Code Submissions</div>
          </div>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Users</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '10px' }}>ID</th>
              <th style={{ padding: '10px' }}>Name</th>
              <th style={{ padding: '10px' }}>Email</th>
              <th style={{ padding: '10px' }}>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '10px' }}>{u.id}</td>
                <td style={{ padding: '10px' }}>{u.name}</td>
                <td style={{ padding: '10px' }}>{u.email}</td>
                <td style={{ padding: '10px' }}>{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
