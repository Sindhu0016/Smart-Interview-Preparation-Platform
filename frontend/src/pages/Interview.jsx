import { useEffect, useState } from 'react'
import { skillsAPI, questionsAPI } from '../api/client'

export default function Interview() {
  const [skills, setSkills] = useState([])
  const [skillId, setSkillId] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    skillsAPI.my().then((res) => {
      setSkills(res.data)
      if (res.data.length) setSkillId(res.data[0].id)
    })
  }, [])

  const generate = async () => {
    if (!skillId) return
    setLoading(true)
    try {
      const { data } = await questionsAPI.generate(skillId, difficulty)
      setQuestions(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">AI Question Generator</h1>
      <p className="page-subtitle">Generate interview questions based on your skills</p>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="grid-2">
          <div className="form-group">
            <label>Skill</label>
            <select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
              {skills.map((s) => (
                <option key={s.id} value={s.id}>{s.skill_name}</option>
              ))}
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
        <button className="btn btn-primary" onClick={generate} disabled={loading}>
          {loading ? 'Generating...' : 'Generate Questions'}
        </button>
      </div>

      {questions.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Generated Questions ({questions.length})</h3>
          {questions.map((q, i) => (
            <div key={q.id || i} style={{
              padding: '16px 0',
              borderBottom: i < questions.length - 1 ? '1px solid var(--border)' : 'none',
            }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>
                Q{i + 1} · {q.difficulty}
              </div>
              <div>{q.question}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
