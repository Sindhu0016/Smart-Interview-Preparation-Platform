import { useEffect, useState } from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { progressAPI } from '../api/client'

ChartJS.register(ArcElement, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    progressAPI.dashboard()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="container" style={{ padding: '40px' }}>Loading...</div>
  if (!data) return <div className="container" style={{ padding: '40px' }}>Failed to load dashboard</div>

  const skillLabels = Object.keys(data.skill_scores)
  const skillValues = Object.values(data.skill_scores)

  const readinessData = {
    labels: ['Readiness', 'Remaining'],
    datasets: [{
      data: [data.interview_readiness, 100 - data.interview_readiness],
      backgroundColor: ['#3b82f6', '#2d3a4f'],
      borderWidth: 0,
    }],
  }

  const skillBarData = {
    labels: skillLabels.length ? skillLabels : ['No skills'],
    datasets: [{
      label: 'Skill Score',
      data: skillValues.length ? skillValues : [0],
      backgroundColor: '#3b82f6',
      borderRadius: 6,
    }],
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">Track your interview preparation progress</p>

      <div className="grid-4" style={{ marginBottom: '32px' }}>
        <div className="card stat-card">
          <div className="value">{data.questions_attempted}</div>
          <div className="label">Questions Attempted</div>
        </div>
        <div className="card stat-card">
          <div className="value">{data.coding_challenges_solved}</div>
          <div className="label">Coding Solved</div>
        </div>
        <div className="card stat-card">
          <div className="value">{data.accuracy}%</div>
          <div className="label">Accuracy</div>
        </div>
        <div className="card stat-card">
          <div className="value">{data.interview_readiness}%</div>
          <div className="label">Interview Readiness</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '32px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Interview Readiness</h3>
          <div style={{ maxWidth: '280px', margin: '0 auto' }}>
            <Doughnut data={readinessData} options={{ cutout: '70%' }} />
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Skill Performance</h3>
          <Bar data={skillBarData} options={{
            scales: { y: { max: 100, grid: { color: '#2d3a4f' } }, x: { grid: { display: false } } },
            plugins: { legend: { display: false } },
          }} />
        </div>
      </div>

      {data.recommendations?.length > 0 && (
        <div className="card" style={{ marginBottom: '32px' }}>
          <h3 style={{ marginBottom: '12px' }}>Learning Recommendations</h3>
          <ul style={{ listStyle: 'none' }}>
            {data.recommendations.map((rec, i) => (
              <li key={i} style={{ padding: '8px 0', color: 'var(--text-muted)', fontSize: '14px' }}>
                → {rec}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Recent Activity</h3>
        {data.recent_activity?.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No activity yet. Start practicing!</p>
        ) : (
          data.recent_activity.map((item, i) => (
            <div key={i} style={{
              padding: '12px 0',
              borderBottom: i < data.recent_activity.length - 1 ? '1px solid var(--border)' : 'none',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div>
                <div style={{ fontSize: '14px' }}>{item.question_attempted}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.activity_type}</div>
              </div>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{item.score}/10</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
