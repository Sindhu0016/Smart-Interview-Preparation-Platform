import { Link } from 'react-router-dom'

const features = [
  { title: 'AI Question Generator', desc: 'Generate skill-based interview questions at any difficulty level.' },
  { title: 'Mock Interviews', desc: 'Practice with AI interviewer and get instant detailed feedback.' },
  { title: 'Coding Challenges', desc: 'Solve problems with an online editor and test your solutions.' },
  { title: 'Progress Tracking', desc: 'Monitor accuracy, readiness score, and improvement over time.' },
  { title: 'Resume Analysis', desc: 'Upload your resume for ATS scoring and personalized questions.' },
  { title: 'Company Prep', desc: 'Prepare for Google, Amazon, Microsoft with targeted questions.' },
]

export default function Landing() {
  return (
    <div>
      <section style={{
        padding: '80px 24px',
        textAlign: 'center',
        background: 'linear-gradient(180deg, #1a2332 0%, var(--bg) 100%)',
      }}>
        <div className="container">
          <h1 style={{ fontSize: '48px', fontWeight: 800, lineHeight: 1.2, marginBottom: '16px' }}>
            Start Your Interview with <span style={{ color: 'var(--primary)' }}>AI</span>
          </h1>
          <p style={{ fontSize: '18px', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 32px' }}>
            Personalized interview preparation platform for students. Practice questions, coding challenges,
            mock interviews, and track your readiness score.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px' }}>Get Started Free</Link>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 28px' }}>Login</Link>
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: '60px 24px' }}>
        <h2 style={{ textAlign: 'center', fontSize: '32px', marginBottom: '40px' }}>Platform Features</h2>
        <div className="grid-3">
          {features.map((f) => (
            <div key={f.title} className="card">
              <h3 style={{ marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '60px 24px', background: 'var(--surface)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '28px', marginBottom: '16px' }}>Ready to prepare smarter?</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Join thousands of students preparing for their dream jobs.
          </p>
          <Link to="/register" className="btn btn-primary">Create Account</Link>
        </div>
      </section>
    </div>
  )
}
