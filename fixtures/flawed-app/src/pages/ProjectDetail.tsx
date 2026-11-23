import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { deleteProject, fetchProject, fetchTasks } from '../api'
import Modal from '../components/Modal'
import Tooltip from '../components/Tooltip'
import TaskPanel from '../components/TaskPanel'

function formatDate(ts: number) {
  const h = Math.round((Date.now() - ts) / 3600000)
  if (h < 24) return h + ' hours ago'
  return Math.round(h / 24) + ' days ago'
}

function formatMoney(n: number) {
  return '$' + n.toLocaleString('en-US')
}

export default function ProjectDetail({ notify }: { notify: (msg: string, type?: string) => void }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState<any>(null)
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [tab, setTab] = useState<string>('overview')
  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [notes, setNotes] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetchProject(Number(id)).then((p: any) => {
      setProject(p)
      setLoading(false)
    })
  }, [id])

  useEffect(() => {
    setLoadingTasks(true)
    fetchTasks(Number(id)).then((t: any) => {
      setTasks(t)
      setLoadingTasks(false)
    })
  }, [id])

  const handleDelete = async () => {
    setDeleting(true)
    await deleteProject(Number(id))
    setShowDelete(false)
    notify('Project deleted!')
    navigate('/projects')
  }

  const saveNotes = async () => {
    setSavingNotes(true)
    await new Promise((r) => setTimeout(r, 600))
    setSavingNotes(false)
    notify('Notes saved!')
  }

  const doneCount = tasks.filter((t) => t.done).length
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0

  if (loading) {
    return (
      <div>
        <div className="spinner" />
      </div>
    )
  }

  if (!project) {
    return (
      <div>
        <h1 className="page-title">Project not found</h1>
        <p>The project you are looking for does not exist or was deleted.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="detail-head">
        <div>
          <h1 style={{ marginBottom: 4 }}>{project.name}</h1>
          <div style={{ color: '#666', fontSize: 13 }}>
            {project.client} · Owner: {project.owner}
          </div>
        </div>
        <div className="detail-actions">
          <button className="btn btn-outline" onClick={() => notify('Editing is not available yet')}>
            Modify
          </button>
          <Tooltip text="Also deletes all tasks and files. This cannot be undone.">
            <button className="btn btn-danger" onClick={() => setShowDelete(true)}>
              Trash Project
            </button>
          </Tooltip>
        </div>
      </div>

      <div className="tabs">
        <button
          className={'tab' + (tab === 'overview' ? ' active' : '')}
          onClick={() => setTab('overview')}
        >
          Overview
        </button>
        <button className={'tab' + (tab === 'tasks' ? ' active' : '')} onClick={() => setTab('tasks')}>
          Tasks
        </button>
        <button
          className={'tab' + (tab === 'activity' ? ' active' : '')}
          onClick={() => setTab('activity')}
        >
          Activity
        </button>
        <button className={'tab' + (tab === 'files' ? ' active' : '')} onClick={() => setTab('files')}>
          Files
        </button>
        <button className={'tab' + (tab === 'notes' ? ' active' : '')} onClick={() => setTab('notes')}>
          Notes
        </button>
      </div>

      {tab === 'overview' && (
        <div>
          <div className="stat-grid">
            <div className="stat">
              <div className="stat-label">Client</div>
              <div className="stat-value">{project.client}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Owner</div>
              <div className="stat-value">{project.owner}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Status</div>
              <div className="stat-value">
                <span className={'badge badge-' + project.status}>{project.status.replace('-', ' ')}</span>
              </div>
            </div>
            <div className="stat">
              <div className="stat-label">Budget</div>
              <div className="stat-value">{formatMoney(project.budget)}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Tasks</div>
              <div className="stat-value">{tasks.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Last update</div>
              <div className="stat-value">{formatDate(project.updatedAt)}</div>
            </div>
          </div>

          <h2>Progress</h2>
          <div className="progress">
            <div className="progress-bar" style={{ width: progress + '%' }} />
          </div>
          <p className="muted">
            {doneCount} of {tasks.length} tasks completed ({progress}%)
          </p>

          <h2>Description</h2>
          <p className="description">
            {project.description} See the <a href="/settings">project guidelines</a> and the{' '}
            <a href="/projects">other projects</a> of the same client to align on scope, naming and delivery
            dates. Questions about the budget should go to the project owner before any new work is started on
            the account, and every change to the scope has to be reflected here so the whole team works from the
            same information.
          </p>

          <h2>Milestones</h2>
          <div className="milestones">
            <div className="milestone">
              <div className="milestone-date">Mar 4</div>
              <div className="milestone-name">Kick-off</div>
              <div className="milestone-note">Scope and budget agreed with {project.client}</div>
            </div>
            <div className="milestone">
              <div className="milestone-date">Apr 18</div>
              <div className="milestone-name">Design freeze</div>
              <div className="milestone-note">All wireframes approved by the owner</div>
            </div>
            <div className="milestone">
              <div className="milestone-date">Jun 2</div>
              <div className="milestone-name">Beta release</div>
              <div className="milestone-note">First version available to a small group of users</div>
            </div>
            <div className="milestone">
              <div className="milestone-date">Jul 21</div>
              <div className="milestone-name">Launch</div>
              <div className="milestone-note">Public release and handover documentation</div>
            </div>
          </div>

          <h2>Team</h2>
          <div className="team-row">
            <img src="/avatar-1.svg" className="avatar-overlap" />
            <img src="/avatar-2.svg" className="avatar-overlap" />
            <img src="/avatar-3.svg" className="avatar-overlap" />
          </div>
        </div>
      )}

      {tab === 'tasks' && (
        <div>
          {loadingTasks ? (
            <p>Loading tasks...</p>
          ) : (
            <TaskPanel tasks={tasks} setTasks={setTasks} notify={notify} projectId={project.id} />
          )}
        </div>
      )}

      {tab === 'activity' && (
        <div>
          <ul className="activity-list">
            <li className="activity-row">
              <strong>{project.owner}</strong> changed the status to {project.status.replace('-', ' ')}
              <div className="muted">2 hours ago</div>
            </li>
            <li className="activity-row">
              <strong>Priya Nair</strong> added 3 tasks
              <div className="muted">5 hours ago</div>
            </li>
            <li className="activity-row">
              <strong>Sam Okafor</strong> uploaded design-v3.fig
              <div className="muted">yesterday</div>
            </li>
            <li className="activity-row">
              <strong>Lena Fischer</strong> commented on the specification
              <div className="muted">2 days ago</div>
            </li>
            <li className="activity-row">
              <strong>{project.owner}</strong> created the project
              <div className="muted">3 weeks ago</div>
            </li>
          </ul>
        </div>
      )}

      {tab === 'files' && (
        <div>
          <ul className="file-list">
            <li className="file-row">
              <span className="file-name">brief-v2.pdf</span>
              <span className="file-meta">1.2 MB</span>
              <span className="file-meta">{project.owner}</span>
              <span className="file-meta">3 weeks ago</span>
            </li>
            <li className="file-row">
              <span className="file-name">wireframes.fig</span>
              <span className="file-meta">18.4 MB</span>
              <span className="file-meta">Priya Nair</span>
              <span className="file-meta">2 weeks ago</span>
            </li>
            <li className="file-row">
              <span className="file-name">budget-estimate.xlsx</span>
              <span className="file-meta">96 KB</span>
              <span className="file-meta">{project.owner}</span>
              <span className="file-meta">9 days ago</span>
            </li>
            <li className="file-row">
              <span className="file-name">meeting-notes-march.docx</span>
              <span className="file-meta">44 KB</span>
              <span className="file-meta">Sam Okafor</span>
              <span className="file-meta">yesterday</span>
            </li>
          </ul>
        </div>
      )}

      {tab === 'notes' && (
        <div>
          <textarea
            className="textarea"
            rows={8}
            placeholder="Write notes about this project"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-outline" onClick={saveNotes} disabled={savingNotes}>
              {savingNotes ? 'Saving...' : 'Save notes'}
            </button>
          </div>
        </div>
      )}

      {showDelete && (
        <Modal
          title="Remove project?"
          message={'Remove ' + project.name + ' from your workspace?'}
          onYes={deleting ? () => {} : handleDelete}
          onNo={() => setShowDelete(false)}
        />
      )}
    </div>
  )
}
