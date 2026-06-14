import { useState } from 'react'
import api from '../api/client'

export default function Coding() {
  const [language, setLanguage] = useState('python')
  const [difficulty, setDifficulty] = useState('medium')
  const [challenge, setChallenge] = useState(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const start = async () => {
    setResult(null)
    setLoading(true)
    try {
      const { data } = await api.post('/coding/start-challenge', { language, difficulty, use_ai: true })
      setChallenge(data)
      setCode(data.starter_code || '')
    } finally {
      setLoading(false)
    }
  }

  const submit = async () => {
    if (!challenge) return
    setLoading(true)
    try {
      const { data } = await api.post('/coding/submit', {
        challenge_id: challenge.id || null,
        title: challenge.title,
        code,
        language_id: challenge.language_id,
        language: challenge.language,
      })
      setResult(data)
    } catch (err) {
      setResult({ passed: false, message: err.response?.data?.detail || 'Submission failed' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Coding Lab</h1>
      <p className="page-subtitle">AI-generated challenges in Python, JavaScript, Java, C++, and C</p>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="grid-2">
          <div className="form-group">
            <label>Language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="c">C</option>
            </select>
          </div>
          <div className="form-group">
            <label>Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>
        <button className="btn btn-primary" onClick={start} disabled={loading}>
          {loading ? 'Loading...' : 'Start New Challenge'}
        </button>
      </div>

      {challenge && (
        <>
          <div className="card" style={{ marginBottom: '16px' }}>
            <h3>{challenge.title} <span className="badge">{challenge.language}</span></h3>
            <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>{challenge.description}</p>
          </div>
          <div className="card">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={16}
              style={{
                width: '100%', background: '#0d1117', border: '1px solid var(--border)',
                borderRadius: '8px', color: '#e6edf3', padding: '16px', fontFamily: 'monospace',
              }}
            />
            <button className="btn btn-primary" onClick={submit} disabled={loading} style={{ marginTop: '12px' }}>
              Submit Solution
            </button>
          </div>
          {result && (
            <div className="card" style={{ marginTop: '16px', borderColor: result.passed ? 'var(--success)' : 'var(--danger)' }}>
              <p style={{ color: result.passed ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                {result.passed ? '✓ Passed' : '✗ Failed'} — {result.message}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
