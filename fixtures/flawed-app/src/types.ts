export type Status = 'active' | 'on-hold' | 'at-risk' | 'done'

export interface Project {
  id: number
  name: string
  client: string
  owner: string
  status: Status
  budget: number
  tasks: number
  updatedAt: number
  description: string
}

export interface Task {
  id: number
  projectId: number
  title: string
  done: boolean
  due: string
}

export interface ActivityItem {
  id: number
  who: string
  what: string
  when: number
}

export interface NewProjectInput {
  name: string
  client: string
  email: string
  owner: string
  start: string
  due: string
  budget: string
  priority: string
  description: string
  isPublic: boolean
}
