import { useEffect, useState } from 'react'
import { skillsAPI, mockAPI } from '../api/client'

export default function Profile() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [skills, setSkills] = useState([])
  const [history, setHistory] = useState([])

  useEffect(() => {
    skillsAPI.my().then((res) => setSkills(res.data))
    mockAPI.history().then((res) => setHistory(res.data))
  }, [])

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Profile</h1>
      <p className="page-subtitle">Your skills and interview performance (questions hidden for authentic practice)</p>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Account</h3>
          <p><strong>Name:</strong> {user.name}</p>
          <p style={{ marginTop: '8px' }}><strong>Email:</strong> {user.email}</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Selected Skills</h3>
          {skills.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No skills selected yet.</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {skills.map((s) => (
                <span key={s.id} className="badge" style={{ background: 'var(--primary)', color: 'white' }}>
                  {s.skill_name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>Mock Interview History</h3>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No mock interviews yet.</p>
        ) : (
          history.map((item) => (
            <div key={item.id} style={{ padding: '16px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <strong style={{ fontSize: '14px' }}>Mock Interview Session</strong>
                <span style={{ color: 'var(--primary)' }}>{item.score}/10</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{item.feedback}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
