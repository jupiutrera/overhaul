import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function UserMenu({ notify }: { notify: (msg: string, type?: string) => void }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const go = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <div className="user-menu">
      <button className="user-btn" onClick={() => setOpen(!open)}>
        <img src="/avatar-1.svg" className="user-avatar" />
        Alex Morgan ▾
      </button>
      {open && (
        <>
          <div className="menu-backdrop" onClick={() => setOpen(false)} />
          <div className="menu">
            <div className="menu-item" onClick={() => go('/settings')}>
              👤 Profile
            </div>
            <div className="menu-item" onClick={() => go('/settings')}>
              🗑️ Delete account
            </div>
            <div className="menu-item" onClick={() => go('/settings#billing')}>
              💳 Billing
            </div>
            <div
              className="menu-item"
              onClick={() => {
                setOpen(false)
                notify('You have been signed out!')
              }}
            >
              🚪 Sign out
            </div>
          </div>
        </>
      )}
    </div>
  )
}
