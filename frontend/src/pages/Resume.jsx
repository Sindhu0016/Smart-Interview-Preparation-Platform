import { useEffect, useState } from 'react'
import { resumeAPI, skillsAPI } from '../api/client'

const COMPANIES = ['Google', 'Amazon', 'Microsoft', 'Meta', 'Apple']

export default function Resume() {
  const [analysis, setAnalysis] = useState(null)
  const [company, setCompany] = useState('Google')
  const [companyQuestions, setCompanyQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [skillIds, setSkillIds] = useState([])

  useEffect(() => {
    skillsAPI.my().then((res) => setSkillIds(res.data.map((s) => s.id)))
  }, [])

  const uploadResume = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setLoading(true)
    try {
      const { data } = await resumeAPI.analyze(file)
      setAnalysis(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getCompanyPrep = async () => {
    setLoading(true)
    try {
      const { data } = await resumeAPI.companyPrep(company, skillIds)
      setCompanyQuestions(data.questions)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Resume & Advanced Prep</h1>
      <p className="page-subtitle">ATS analysis, resume-based questions, and company-specific preparation</p>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>ATS Resume Analyzer</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>
            Upload your resume (text-based PDF or .txt) for ATS scoring and personalized questions.
          </p>
          <input type="file" accept=".txt,.pdf,.doc,.docx" onChange={uploadResume} />
          {loading && <p style={{ marginTop: '12px', color: 'var(--text-muted)' }}>Analyzing...</p>}

          {analysis && (
            <div style={{ marginTop: '20px' }}>
              <div className="stat-card" style={{ marginBottom: '16px' }}>
                <div className="value">{analysis.ats_score}%</div>
                <div className="label">ATS Score</div>
              </div>
              <p><strong>Skills:</strong> {analysis.extracted_skills?.join(', ')}</p>
              <p style={{ marginTop: '8px' }}><strong>Projects:</strong> {analysis.extracted_projects?.join(', ')}</p>
              <p style={{ marginTop: '8px' }}><strong>Missing Keywords:</strong> {analysis.missing_keywords?.join(', ')}</p>
              <h4 style={{ marginTop: '16px', marginBottom: '8px' }}>Generated Questions</h4>
              <ul style={{ listStyle: 'none' }}>
                {analysis.generated_questions?.map((q, i) => (
                  <li key={i} style={{ padding: '6px 0', fontSize: '14px', color: 'var(--text-muted)' }}>→ {q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Company-Specific Prep</h3>
          <div className="form-group">
            <label>Company</label>
            <select value={company} onChange={(e) => setCompany(e.target.value)}>
              {COMPANIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-primary" onClick={getCompanyPrep} disabled={loading}>
            Generate Questions
          </button>

          {companyQuestions.length > 0 && (
            <ul style={{ listStyle: 'none', marginTop: '20px' }}>
              {companyQuestions.map((q, i) => (
                <li key={i} style={{
                  padding: '10px 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: '14px',
                }}>
                  Q{i + 1}. {q}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
