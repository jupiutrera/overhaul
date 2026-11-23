import { NavLink, useNavigate } from 'react-router-dom'

export default function Sidebar() {
  const navigate = useNavigate()

  return (
    <aside className="sidebar">
      <div className="brand">ProjectHub</div>
      <nav>
        <NavLink to="/" end className="nav-link">
          <span className="nav-emoji">🏠</span> Dashboard
        </NavLink>
        <NavLink to="/projects" end className="nav-link">
          <span className="nav-emoji">📁</span> Projects
        </NavLink>
        <NavLink to="/settings" end className="nav-link">
          <span className="nav-emoji">⚙️</span> Settings
        </NavLink>
      </nav>
      <button className="btn btn-primary sidebar-cta" onClick={() => navigate('/projects/new')}>
        New project
      </button>
    </aside>
  )
}
