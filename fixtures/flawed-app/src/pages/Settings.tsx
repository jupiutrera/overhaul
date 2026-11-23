import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from '../components/Modal'

const defaults = {
  email: true,
  push: true,
  digest: false,
  usage: true,
  publicProfile: true,
}

export default function Settings({ notify }: { notify: (msg: string, type?: string) => void }) {
  const navigate = useNavigate()
  const [name, setName] = useState('Alex Morgan')
  const [email, setEmail] = useState('alex.morgan@projecthub.dev')
  const [prefs, setPrefs] = useState<any>(defaults)
  const [saving, setSaving] = useState(false)
  const [step, setStep] = useState(0)

  const toggle = (key: string) => setPrefs({ ...prefs, [key]: !prefs[key] })

  const save = async () => {
    setSaving(true)
    await new Promise((r) => setTimeout(r, 700))
    setSaving(false)
    notify('Settings saved!')
  }

  const rows = [
    { key: 'email', label: 'Email notifications' },
    { key: 'push', label: 'Push notifications' },
    { key: 'digest', label: 'Weekly digest' },
    { key: 'usage', label: 'Share usage data with ProjectHub' },
    { key: 'publicProfile', label: 'Public profile' },
  ]

  return (
    <div>
      <h1 className="page-title">Account Settings</h1>
      <p style={{ textAlign: 'center' }}>
        <a href="#billing">Jump to billing</a>
      </p>

      <div className="card settings-card">
        <h2>Profile</h2>
        <div className="field">
          <label>Full name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label>Email</label>
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-actions">
          <button
            style={{
              background: '#6366f1',
              color: '#fff',
              padding: '10px 20px',
              border: 'none',
              borderRadius: 8,
              cursor: 'pointer',
            }}
            onClick={() => notify('Profile updated!')}
          >
            Save Changes
          </button>
          <button className="btn btn-danger" onClick={() => setStep(1)}>
            Delete Account
          </button>
        </div>
      </div>

      <div className="card settings-card">
        <h2>Notifications</h2>
        {rows.map((r) => (
          <div className="switch-row" key={r.key}>
            <span>{r.label}</span>
            <div className={'switch' + (prefs[r.key] ? ' on' : '')} onClick={() => toggle(r.key)}>
              <div className="knob" />
            </div>
          </div>
        ))}
        <div className="form-actions">
          <button className="btn btn-primary" onClick={save}>
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>

      <div className="card settings-card" id="billing">
        <h2>Billing</h2>
        <p>
          You are on the <strong>Team</strong> plan: $12 per seat per month, 4 seats. Next invoice on the 1st.
        </p>
        <table className="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>INV-0042</td>
              <td>Aug 1</td>
              <td>$48.00</td>
            </tr>
            <tr>
              <td>INV-0041</td>
              <td>Jul 1</td>
              <td>$48.00</td>
            </tr>
            <tr>
              <td>INV-0040</td>
              <td>Jun 1</td>
              <td>$36.00</td>
            </tr>
          </tbody>
        </table>
      </div>

      {step >= 1 && (
        <Modal
          title="Delete account?"
          message="Your account and all your data will be deleted."
          onYes={() => setStep(2)}
          onNo={() => setStep(0)}
        />
      )}
      {step >= 2 && (
        <Modal
          title="Are you sure?"
          message="This is permanent. Delete your account?"
          onYes={() => {
            setStep(0)
            notify('Account deleted!')
            navigate('/')
          }}
          onNo={() => setStep(0)}
        />
      )}
    </div>
  )
}
