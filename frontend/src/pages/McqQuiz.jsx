import { useEffect, useState } from 'react'
import { skillsAPI } from '../api/client'

const api = (path, options = {}) => {
  const token = localStorage.getItem('token')
  return fetch(`http://localhost:8000${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  }).then(async (res) => {
    const data = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(data.detail || 'Request failed')
    return data
  })
}

export default function McqQuiz() {
  const [skills, setSkills] = useState([])
  const [skillId, setSkillId] = useState('')
  const [category, setCategory] = useState('concept')
  const [difficulty, setDifficulty] = useState('medium')
  const [mcq, setMcq] = useState(null)
  const [selected, setSelected] = useState(null)
  const [result, setResult] = useState(null)

  useEffect(() => {
    skillsAPI.my().then((res) => {
      setSkills(res.data)
      if (res.data.length) setSkillId(res.data[0].id)
    })
  }, [])

  const start = async () => {
    setResult(null)
    setSelected(null)
    const data = await api('/mcq/start', {
      method: 'POST',
      body: JSON.stringify({ skill_id: +skillId, category, difficulty }),
    })
    setMcq(data)
  }

  const submit = async () => {
    if (selected === null) return
    const data = await api('/mcq/submit', {
      method: 'POST',
      body: JSON.stringify({
        question_id: mcq.question_id,
        question: mcq.question,
        selected_index: selected,
        category: mcq.category,
        skill: mcq.skill,
      }),
    })
    setResult(data)
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">MCQ Quiz</h1>
      <p className="page-subtitle">AI generates fresh concept and coding questions each attempt</p>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="grid-2">
          <div className="form-group">
            <label>Skill</label>
            <select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
              {skills.map((s) => <option key={s.id} value={s.id}>{s.skill_name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Type</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="concept">Concepts</option>
              <option value="coding">Coding Concepts</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Difficulty</label>
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={start}>Get New Question</button>
      </div>

      {mcq && (
        <div className="card">
          <p style={{ fontSize: '18px', marginBottom: '16px' }}>{mcq.question}</p>
          {mcq.options.map((opt, i) => (
            <button
              key={i}
              className="btn btn-secondary"
              style={{
                display: 'block', width: '100%', marginBottom: '8px',
                background: selected === i ? 'var(--primary)' : 'var(--bg)',
                color: selected === i ? '#fff' : 'var(--text)',
              }}
              onClick={() => setSelected(i)}
            >
              {String.fromCharCode(65 + i)}. {opt}
            </button>
          ))}
          <button className="btn btn-primary" onClick={submit} style={{ marginTop: '12px' }}>Submit</button>
          {result && (
            <div style={{ marginTop: '16px' }}>
              <p style={{ color: result.correct ? 'var(--success)' : 'var(--danger)' }}>
                {result.correct ? 'Correct!' : 'Incorrect'} — {result.score}/10
              </p>
              <p style={{ color: 'var(--text-muted)' }}>{result.explanation}</p>
              <button className="btn btn-secondary" onClick={start} style={{ marginTop: '8px' }}>Next Question</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
