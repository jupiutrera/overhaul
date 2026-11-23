import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { deleteProject, fetchProjects } from '../api'
import { PrimaryButton } from '../components/Button'
import Modal from '../components/Modal'

function formatDate(ts: number) {
  const h = Math.round((Date.now() - ts) / 3600000)
  if (h < 24) return h + ' hours ago'
  return Math.round(h / 24) + ' days ago'
}

function FakeButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="fake-btn" onClick={onClick}>
      {label}
    </div>
  )
}

const PAGE_SIZE = 6

export default function Projects({ notify }: { notify: (msg: string, type?: string) => void }) {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<any>(null)

  useEffect(() => {
    setLoading(true)
    fetchProjects(query)
      .then((data: any) => {
        setProjects(data)
        setLoading(false)
      })
      .catch(() => {
        setProjects([])
        setLoading(false)
      })
  }, [query])

  const filtered = projects.filter((p: any) => status === 'all' || p.status === status)
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const confirmDelete = async () => {
    await deleteProject(toDelete.id)
    setProjects(projects.filter((p: any) => p.id !== toDelete.id))
    setToDelete(null)
    notify('Project deleted!')
  }

  return (
    <div>
      <div className="page-head">
        <h1 className="page-title">Projects</h1>
        <div className="page-actions">
          <FakeButton label="Export" onClick={() => notify('Export started!')} />
          <PrimaryButton onClick={() => navigate('/projects/new')}>New Project</PrimaryButton>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="input search-input"
          placeholder="Search projects..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(1)
          }}
        />
        <select
          className="select"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="at-risk">At risk</option>
          <option value="on-hold">On hold</option>
          <option value="done">Done</option>
        </select>
        <span className="muted">{filtered.length} results</span>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : visible.length === 0 ? (
        <div className="empty">
          <img src="/empty.svg" width="160" height="107" />
          <p>No data</p>
        </div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Client</th>
              <th>Status</th>
              <th>Budget</th>
              <th>Tasks</th>
              <th>Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map((p: any, i: number) => (
              <tr key={i}>
                <td>
                  <Link to={'/projects/' + p.id} className="truncate">
                    {p.name}
                  </Link>
                </td>
                <td>{p.client}</td>
                <td>
                  <span className={'badge badge-' + p.status}>{p.status.replace('-', ' ')}</span>
                </td>
                <td>${p.budget.toLocaleString('en-US')}</td>
                <td>{p.tasks}</td>
                <td>{formatDate(p.updatedAt)}</td>
                <td>
                  <span className="row-actions">
                    <button className="icon-btn" onClick={() => navigate('/projects/' + p.id)}>
                      ✏️
                    </button>
                    <button className="icon-btn" onClick={() => setToDelete(p)}>
                      🗑️
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="pagination">
        <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button className="btn btn-outline" disabled={page >= pages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>

      {toDelete && (
        <Modal
          title="Remove project?"
          message={'Remove ' + toDelete.name + ' from your workspace?'}
          onYes={confirmDelete}
          onNo={() => setToDelete(null)}
        />
      )}
    </div>
  )
}
