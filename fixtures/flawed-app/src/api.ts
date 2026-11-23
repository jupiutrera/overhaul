import type { ActivityItem, NewProjectInput, Project, Task } from './types'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const hoursAgo = (n: number) => Date.now() - n * 3600 * 1000

let projects: Project[] = [
  { id: 1, name: 'Website Redesign', client: 'Northwind Traders', owner: 'Alex Morgan', status: 'active', budget: 24000, tasks: 8, updatedAt: hoursAgo(3), description: 'Full redesign of the marketing site, including a new CMS and migration of 140 legacy pages. Read the brief at https://example.com/brief and the style guide.' },
  { id: 2, name: 'Mobile App v2', client: 'Contoso Ltd', owner: 'Priya Nair', status: 'at-risk', budget: 86500, tasks: 7, updatedAt: hoursAgo(20), description: 'Second major version of the iOS and Android apps with offline sync and a new onboarding flow.' },
  { id: 3, name: 'Q3 Enterprise Customer Onboarding Portal Redesign and Data Migration', client: 'Fabrikam International Holdings', owner: 'Sam Okafor', status: 'active', budget: 132000, tasks: 6, updatedAt: hoursAgo(27), description: 'Self-service portal for enterprise onboarding plus migration of customer records from the old CRM.' },
  { id: 4, name: 'Brand Guidelines', client: 'Acme Corp', owner: 'Alex Morgan', status: 'done', budget: 9800, tasks: 5, updatedAt: hoursAgo(120), description: 'Consolidated logo, color and typography guidelines for all regional offices.' },
  { id: 5, name: 'Data Warehouse Migration', client: 'Globex', owner: 'Lena Fischer', status: 'on-hold', budget: 210000, tasks: 7, updatedAt: hoursAgo(300), description: 'Move reporting workloads from the on-premise database to the cloud warehouse.' },
  { id: 6, name: 'Customer Support Portal', client: 'Initech', owner: 'Priya Nair', status: 'active', budget: 41250, tasks: 6, updatedAt: hoursAgo(8), description: 'Ticketing portal with knowledge base search and SLA reporting.' },
  { id: 7, name: 'Analytics Dashboard', client: 'Umbrella Group', owner: 'Sam Okafor', status: 'at-risk', budget: 57000, tasks: 5, updatedAt: hoursAgo(52), description: 'Internal dashboard for the sales team, fed by the warehouse.' },
  { id: 8, name: 'Payment Gateway Integration', client: 'Stark Retail', owner: 'Lena Fischer', status: 'active', budget: 38400, tasks: 6, updatedAt: hoursAgo(5), description: 'Integrate two payment providers and add reconciliation exports.' },
  { id: 9, name: 'Security Audit 2024', client: 'Wayne Logistics', owner: 'Alex Morgan', status: 'done', budget: 15200, tasks: 5, updatedAt: hoursAgo(700), description: 'External penetration test and remediation of findings.' },
  { id: 10, name: 'Internal Wiki', client: 'Hooli', owner: 'Priya Nair', status: 'on-hold', budget: 6400, tasks: 5, updatedAt: hoursAgo(900), description: 'Replace the shared drive with a searchable wiki.' },
  { id: 11, name: 'Partner API', client: 'Soylent', owner: 'Sam Okafor', status: 'active', budget: 72300, tasks: 7, updatedAt: hoursAgo(14), description: 'Public REST API with keys, quotas and developer documentation.' },
  { id: 12, name: 'Warehouse Scanner App', client: 'Vandelay Industries', owner: 'Lena Fischer', status: 'active', budget: 28900, tasks: 5, updatedAt: hoursAgo(36), description: 'Handheld scanner app for stock counts with barcode support.' },
]

const taskPool = [
  'Kick-off meeting with stakeholders',
  'Write technical specification',
  'Design review',
  'Set up staging environment',
  'Implement authentication',
  'Migrate legacy data',
  'QA pass on critical flows',
  'Prepare handover documentation',
]

let nextTaskId = 1000
let tasks: Task[] = projects.flatMap((p) =>
  Array.from({ length: p.tasks }, (_, i) => ({
    id: p.id * 100 + i,
    projectId: p.id,
    title:
      p.id === 1 && i === 2
        ? 'Review and consolidate every comment left by the regional marketing teams on the homepage wireframes before the design freeze'
        : taskPool[(i + p.id) % taskPool.length],
    done: i % 3 === 0,
    due: `2025-0${(i % 9) + 1}-1${i % 9}`,
  }))
)

const activity: ActivityItem[] = [
  { id: 1, who: 'Priya Nair', what: 'updated Mobile App v2', when: hoursAgo(2) },
  { id: 2, who: 'Sam Okafor', what: 'commented on Partner API', when: hoursAgo(5) },
  { id: 3, who: 'Alex Morgan', what: 'completed 3 tasks in Website Redesign', when: hoursAgo(9) },
  { id: 4, who: 'Lena Fischer', what: 'created Warehouse Scanner App', when: hoursAgo(30) },
]

export async function fetchStats() {
  await wait(900)
  return {
    active: projects.filter((p) => p.status === 'active').length,
    openTasks: tasks.filter((t) => !t.done).length,
    overdue: 7,
    budget: projects.reduce((sum, p) => sum + p.budget, 0),
  }
}

export async function fetchActivity(): Promise<ActivityItem[]> {
  await wait(900)
  return activity
}

export async function fetchProjects(query = ''): Promise<Project[]> {
  await wait(500)
  const q = query.trim().toLowerCase()
  return projects.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.client.toLowerCase().includes(q)
  )
}

export async function fetchProject(id: number): Promise<Project | undefined> {
  await wait(500)
  return projects.find((p) => p.id === id)
}

export async function fetchTasks(projectId: number): Promise<Task[]> {
  await wait(600)
  return tasks.filter((t) => t.projectId === projectId)
}

export async function addTask(projectId: number, title: string): Promise<Task> {
  await wait(200)
  const task = { id: nextTaskId++, projectId, title, done: false, due: '2025-09-30' }
  tasks = [...tasks, task]
  return task
}

export async function removeTask(id: number) {
  await wait(200)
  tasks = tasks.filter((t) => t.id !== id)
}

export async function createProject(input: NewProjectInput): Promise<Project> {
  if (projects.some((p) => p.name.toLowerCase() === input.name.trim().toLowerCase())) {
    throw new Error('A project with this name already exists')
  }
  await wait(900)
  const project: Project = {
    id: Math.max(...projects.map((p) => p.id)) + 1,
    name: input.name.trim(),
    client: input.client.trim(),
    owner: input.owner,
    status: 'active',
    budget: Number(input.budget) || 0,
    tasks: 0,
    updatedAt: Date.now(),
    description: input.description,
  }
  projects = [project, ...projects]
  return project
}

export async function deleteProject(id: number) {
  await wait(400)
  projects = projects.filter((p) => p.id !== id)
  tasks = tasks.filter((t) => t.projectId !== id)
}
