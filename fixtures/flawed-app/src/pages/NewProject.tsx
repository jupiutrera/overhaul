import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createProject } from '../api'
import { PrimaryButton } from '../components/Button'

const initial = {
  name: '',
  client: '',
  email: '',
  owner: 'Alex Morgan',
  start: '',
  due: '',
  budget: '',
  priority: 'high',
  description: '',
  isPublic: true,
}

function validate(field: string, value: string, form: any): string {
  if (field === 'name' && value.trim().length < 3) return 'Invalid value.'
  if (field === 'client' && value.trim().length < 2) return 'Invalid value.'
  if (field === 'email' && !/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email.'
  if (field === 'budget' && !/^\d+$/.test(value)) return 'Invalid number.'
  if (field === 'due' && form.start && value < form.start) return ' '
  return ''
}

export default function NewProject({ notify }: { notify: (msg: string, type?: string) => void }) {
  const navigate = useNavigate()
  const [form, setForm] = useState<any>(initial)
  const [errors, setErrors] = useState<any>({})
  const [submitting, setSubmitting] = useState(false)

  const update = (field: string, value: any) => {
    const next = { ...form, [field]: value }
    setForm(next)
    if (typeof value === 'string') {
      setErrors({ ...errors, [field]: validate(field, value, next) })
    }
  }

  const isValid =
    form.name && form.client && form.email && form.budget && Object.values(errors).every((e) => !e)

  const submit = async (goToProject: boolean) => {
    setSubmitting(true)
    try {
      const project = await createProject(form)
      notify('Project created successfully!')
      navigate(goToProject ? '/projects/' + project.id : '/projects')
    } catch (err) {
      setForm(initial)
      setErrors({})
      setSubmitting(false)
      notify('Oops! Something went wrong!', 'error')
    }
  }

  return (
    <div className="form-page">
      <h1 className="page-title">Create New Project</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit(false)
        }}
      >
        <div className="field">
          <input
            className={'input' + (errors.name ? ' invalid' : '')}
            placeholder="Project name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
          <div className="help">Name: enter the name of the project</div>
        </div>

        <div className="field">
          <input
            className={'input' + (errors.client ? ' invalid' : '')}
            placeholder="Client"
            value={form.client}
            onChange={(e) => update('client', e.target.value)}
          />
          {errors.client && <span className="error-text">{errors.client}</span>}
        </div>

        <div className="field">
          <label>Client email</label>
          <input
            className={'input' + (errors.email ? ' invalid' : '')}
            type="text"
            value={form.email}
            onPaste={(e) => e.preventDefault()}
            onChange={(e) => update('email', e.target.value)}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="field">
          <label>Owner</label>
          <select className="select" value={form.owner} onChange={(e) => update('owner', e.target.value)}>
            <option>Alex Morgan</option>
            <option>Priya Nair</option>
            <option>Sam Okafor</option>
            <option>Lena Fischer</option>
          </select>
        </div>

        <div className="form-grid">
          <div className="field">
            <label>Start date</label>
            <input
              className="input"
              type="date"
              value={form.start}
              onChange={(e) => update('start', e.target.value)}
            />
          </div>
          <div className="field">
            <label>Due date</label>
            <input
              className={'input' + (errors.due ? ' invalid' : '')}
              type="date"
              value={form.due}
              onChange={(e) => update('due', e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <input
            className={'input' + (errors.budget ? ' invalid' : '')}
            type="text"
            placeholder="Budget (USD)"
            value={form.budget}
            onChange={(e) => update('budget', e.target.value)}
          />
          {errors.budget && <span className="error-text">{errors.budget}</span>}
        </div>

        <div className="field">
          <label>Priority</label>
          <div className="radio-row">
            <label>
              <input
                type="radio"
                name="priority"
                checked={form.priority === 'low'}
                onChange={() => update('priority', 'low')}
              />{' '}
              Low
            </label>
            <label>
              <input
                type="radio"
                name="priority"
                checked={form.priority === 'medium'}
                onChange={() => update('priority', 'medium')}
              />{' '}
              Medium
            </label>
            <label>
              <input
                type="radio"
                name="priority"
                checked={form.priority === 'high'}
                onChange={() => update('priority', 'high')}
              />{' '}
              High
            </label>
          </div>
        </div>

        <div className="field">
          <label>Description</label>
          <textarea
            className="textarea"
            rows={4}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
          />
        </div>

        <div className="check-row">
          <input
            type="checkbox"
            checked={form.isPublic}
            onChange={(e) => update('isPublic', e.target.checked)}
          />
          <span>Make project public</span>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-outline btn-red" onClick={() => navigate('/projects')}>
            Cancel
          </button>
          <PrimaryButton type="submit" disabled={!isValid}>
            {submitting ? 'Saving...' : 'Create Project'}
          </PrimaryButton>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!isValid}
            onClick={() => submit(true)}
          >
            Create &amp; Add Tasks
          </button>
        </div>
      </form>
    </div>
  )
}
