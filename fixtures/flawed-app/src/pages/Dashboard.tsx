import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchActivity, fetchStats } from '../api'

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0)

  useEffect(() => {
    let i = 0
    const timer = setInterval(() => {
      i++
      setN(Math.round((to * i) / 40))
      if (i >= 40) clearInterval(timer)
    }, 30)
  }, [to])

  return <>{n}</>
}

function timeAgo(ts: number) {
  const h = Math.round((Date.now() - ts) / 3600000)
  if (h < 24) return h + ' hours ago'
  return Math.round(h / 24) + ' days ago'
}

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  const [activity, setActivity] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetchStats().then((s: any) => {
      setStats(s)
      setLoading(false)
    })
    fetchActivity().then((a: any) => setActivity(a))
  }, [])

  const kpis = stats
    ? [
        { label: 'Active projects', value: stats.active, icon: '📊', color: '#6366f1', bg: '#eef2ff' },
        { label: 'Open tasks', value: stats.openTasks, icon: '✅', color: '#10b981', bg: '#ecfdf5' },
        { label: 'Overdue', value: stats.overdue, icon: '⏰', color: '#ef4444', bg: '#fef2f2' },
        { label: 'Teammates', value: 4, icon: '👥', color: '#f59e0b', bg: '#fffbeb' },
      ]
    : []

  return (
    <div>
      <div className="hero-banner">
        <h1 className="hero-title">Welcome back, Alex! 👋</h1>
        <p className="hero-sub">Supercharge your workflow and take your productivity to the next level.</p>
        <div className="hero-chips">
          <div className="glass-chip">Next deadline: Friday</div>
          <div className="glass-chip">3 tasks due today</div>
        </div>
        <Link to="/projects/new" className="hero-link">
          New project
        </Link>
      </div>

      <h2 className="section-title">Overview</h2>
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <div className="spinner" />
          <p style={{ color: '#9ca3af' }}>Loading...</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, marginBottom: 32 }}>
          {kpis.map((k) => (
            <div
              key={k.label}
              className="card kpi-card"
              style={{ background: k.bg, borderLeft: '4px solid ' + k.color }}
            >
              <div className="kpi-icon" style={{ background: k.color }}>
                {k.icon}
              </div>
              <div className="kpi-value" style={{ color: k.color }}>
                <CountUp to={k.value} />
              </div>
              <div style={{ fontSize: 13, color: '#666' }}>{k.label}</div>
            </div>
          ))}
        </div>
      )}

      <h2 className="section-title">Tips to get started</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
        <div className="card tip-card">
          <div className="tip-icon">📁</div>
          <h3>Organize Projects</h3>
          <p>Keep every project in one place so your team always knows where to look.</p>
        </div>
        <div className="card tip-card">
          <div className="tip-icon">✅</div>
          <h3>Track Tasks</h3>
          <p>Break work down into tasks and follow their progress at a glance.</p>
        </div>
        <div className="card tip-card">
          <div className="tip-icon">👥</div>
          <h3>Invite Teammates</h3>
          <p>Collaborate with your team and share updates in real time.</p>
        </div>
      </div>

      <h2 className="section-title">Recent activity</h2>
      <div className="card activity-card">
        {activity.length === 0 && <p style={{ color: '#9ca3af' }}>Loading activity...</p>}
        {activity.map((a, i) => (
          <div className="card activity-item" key={i}>
            <img src="/avatar-2.svg" className="avatar-overlap" />
            <div>
              <strong>{a.who}</strong> {a.what}
              <div className="muted">{timeAgo(a.when)}</div>
            </div>
          </div>
        ))}
      </div>

      <h2 className="section-title">Team</h2>
      <div className="team-row">
        <img src="/avatar-1.svg" className="avatar-overlap" />
        <img src="/avatar-2.svg" className="avatar-overlap" />
        <img src="/avatar-3.svg" className="avatar-overlap" />
        <img src="/avatar-1.svg" className="avatar-overlap" />
      </div>
    </div>
  )
}
