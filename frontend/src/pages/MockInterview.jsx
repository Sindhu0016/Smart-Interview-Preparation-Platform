import { useEffect, useState, useRef } from 'react'
import { skillsAPI, mockAPI } from '../api/client'

export default function MockInterview() {
  const [skills, setSkills] = useState([])
  const [skillId, setSkillId] = useState('')
  const [difficulty, setDifficulty] = useState('medium')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)

  useEffect(() => {
    skillsAPI.my().then((res) => {
      setSkills(res.data)
      if (res.data.length) setSkillId(res.data[0].id)
    })

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.onresult = (e) => {
        setAnswer(e.results[0][0].transcript)
        setListening(false)
      }
      recognitionRef.current.onerror = () => setListening(false)
    }
  }, [])

  const startInterview = async () => {
    setLoading(true)
    setFeedback(null)
    setAnswer('')
    try {
      const { data } = await mockAPI.start(skillId || null, difficulty)
      setQuestion(data.question)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const submitAnswer = async () => {
    if (!question || !answer.trim()) return
    setLoading(true)
    try {
      const { data } = await mockAPI.submitAnswer(question, answer, skillId || null)
      setFeedback(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const startVoice = () => {
    if (recognitionRef.current) {
      setListening(true)
      recognitionRef.current.start()
    }
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Mock Interview</h1>
      <p className="page-subtitle">Fresh AI question every attempt — no question bank shown upfront</p>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="grid-2">
          <div className="form-group">
            <label>Skill (optional)</label>
            <select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
              <option value="">General</option>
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
        <button className="btn btn-primary" onClick={startInterview} disabled={loading}>
          Start Interview
        </button>
      </div>

      {question && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '12px', color: 'var(--primary)' }}>Question</h3>
          <p style={{ fontSize: '18px', marginBottom: '24px' }}>{question}</p>

          <div className="form-group">
            <label>Your Answer</label>
            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type or use voice input..."
            />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={submitAnswer} disabled={loading}>
              Submit Answer
            </button>
            <button className="btn btn-secondary" onClick={startVoice} disabled={listening}>
              {listening ? 'Listening...' : '🎤 Voice Input'}
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>AI Feedback</h3>
          <div className="grid-4" style={{ marginBottom: '20px' }}>
            <div className="stat-card">
              <div className="value">{feedback.score}/10</div>
              <div className="label">Overall</div>
            </div>
            <div className="stat-card">
              <div className="value">{feedback.technical_score}/10</div>
              <div className="label">Technical</div>
            </div>
            <div className="stat-card">
              <div className="value">{feedback.communication_score}/10</div>
              <div className="label">Communication</div>
            </div>
            <div className="stat-card">
              <div className="value">{feedback.confidence_score}/10</div>
              <div className="label">Confidence</div>
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}>{feedback.feedback}</p>
          <button className="btn btn-secondary" onClick={startInterview} style={{ marginTop: '20px' }}>
            Next Question (AI)
          </button>
        </div>
      )}
    </div>
  )
}
