import { useNavigate } from 'react-router-dom'
import UserMenu from './UserMenu'

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export default function Header({ notify }: { notify: (msg: string, type?: string) => void }) {
  const navigate = useNavigate()

  return (
    <header className="header">
      <button className="icon-btn" onClick={() => notify('Search is coming soon!')}>
        <SearchIcon />
      </button>
      <button className="icon-btn" onClick={() => notify('No new notifications')}>
        <BellIcon />
      </button>
      <button className="btn btn-primary" onClick={() => navigate('/projects/new')}>
        ✏️ New project
      </button>
      <UserMenu notify={notify} />
    </header>
  )
}
