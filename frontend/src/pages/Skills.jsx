import { useEffect, useState } from 'react'
import { skillsAPI } from '../api/client'

export default function Skills() {
  const [skills, setSkills] = useState([])
  const [selected, setSelected] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    skillsAPI.list().then((res) => setSkills(res.data))
    skillsAPI.my().then((res) => setSelected(res.data.map((s) => s.id)))
  }, [])

  const toggle = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const save = async () => {
    try {
      await skillsAPI.select(selected)
      setMessage('Skills saved successfully!')
    } catch {
      setMessage('Failed to save skills')
    }
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Select Your Skills</h1>
      <p className="page-subtitle">Choose skills you want to prepare for interviews</p>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {skills.map((skill) => (
            <button
              key={skill.id}
              onClick={() => toggle(skill.id)}
              className="btn"
              style={{
                background: selected.includes(skill.id) ? 'var(--primary)' : 'var(--bg)',
                color: selected.includes(skill.id) ? 'white' : 'var(--text)',
                border: '1px solid var(--border)',
              }}
            >
              {selected.includes(skill.id) ? '✓ ' : ''}{skill.skill_name}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={save} style={{ marginTop: '24px' }}>
          Save Skills
        </button>
        {message && <p className="success-msg">{message}</p>}
      </div>
    </div>
  )
}
