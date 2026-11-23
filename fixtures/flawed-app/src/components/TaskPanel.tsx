import { useState } from 'react'
import { addTask, removeTask } from '../api'

interface RowProps {
  task: any
  index: number
  tasks: any[]
  setTasks: (t: any[]) => void
  notify: (msg: string, type?: string) => void
  projectId: number
}

function TaskRow({ task, index, tasks, setTasks, notify }: RowProps) {
  const toggle = () => {
    setTasks(tasks.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))
  }

  const remove = async () => {
    await removeTask(task.id)
    setTasks(tasks.filter((t) => t.id !== task.id))
    notify('Task deleted!')
  }

  return (
    <li className="task-row" data-index={index}>
      <div className={'check' + (task.done ? ' checked' : '')} onClick={toggle} />
      <span className={'task-title' + (task.done ? ' task-done' : '')}>{task.title}</span>
      <span className="task-due">{task.due}</span>
      <button className="task-remove" onClick={remove}>
        ×
      </button>
    </li>
  )
}

function TaskList({ tasks, setTasks, notify, projectId }: Omit<RowProps, 'task' | 'index'>) {
  return (
    <ul className="task-list">
      {tasks.map((t, i) => (
        <TaskRow
          key={i}
          task={t}
          index={i}
          tasks={tasks}
          setTasks={setTasks}
          notify={notify}
          projectId={projectId}
        />
      ))}
    </ul>
  )
}

export default function TaskPanel({ tasks, setTasks, notify, projectId }: Omit<RowProps, 'task' | 'index'>) {
  const [title, setTitle] = useState('')

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const task = await addTask(projectId, title.trim())
    setTasks([...tasks, task])
    setTitle('')
  }

  return (
    <div>
      <form className="task-add" onSubmit={add}>
        <input
          className="input"
          placeholder="Add a task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="btn btn-outline" type="submit">
          Add
        </button>
      </form>
      <TaskList tasks={tasks} setTasks={setTasks} notify={notify} projectId={projectId} />
    </div>
  )
}
