export const meta = {
  name: 'overhaul-implement',
  description: 'Implement one task per route, verify each with a second agent, and retry failures once',
  whenToUse: 'Phases 4 to 6 of the overhaul skill. Args are described in reference/phases/05-implement.md.',
  phases: [
    { title: 'Implement', detail: 'one implementer per task, on the files the task owns' },
    { title: 'Verify', detail: 'a second agent checks each task against screenshots and the design contract' },
    { title: 'Fix', detail: 'one more attempt for tasks that failed verification' },
  ],
}

// Control flow only. What each agent does is in its brief under .overhaul/kit/reference/briefs/.

const A = args || {}
// The app directory, when it is not the session's working directory (a monorepo package, for example).
const appDir = A.appDir || '.'
if (!Array.isArray(A.tasks) || A.tasks.length === 0) throw new Error('args.tasks must be a non-empty array')

// Two agents editing one file would overwrite each other, so refuse a plan that allows it.
const owners = new Map()
for (const task of A.tasks) {
  for (const file of task.owns || []) {
    if (owners.has(file)) throw new Error(`"${file}" is owned by both ${owners.get(file)} and ${task.id}; give it to one task`)
    owners.set(file, task.id)
  }
}

// agent() resolves to null when the subagent dies, most often from a network error. One more attempt
// costs little and saves a second run of the whole workflow.
const reliable = async (prompt, opts) =>
  (await agent(prompt, opts)) || (await agent(prompt, { ...opts, label: `${opts.label} (retry)` }))
// Reasoning effort is set only where the args name one. An agent without it is launched with no level,
// which leaves it at the session's level on the session's model and at its model's default on another.
const effort = (level) => (level ? { effort: level } : {})
const agentType = (role) => (A.agentTypes && A.agentTypes[role] ? { agentType: A.agentTypes[role] } : {})
// Said in the prompt, not only in the agent definitions, so agents of any type get it.
const GROUP =
  'Make tool calls together whenever one does not depend on the result of another: every file the brief lists under "Read first" in one message, the screenshots of a screen in one message, the edits of one pass in one message. Each message you send reads the whole conversation again, so the number of messages is most of what this job costs.'
const briefPrompt = (brief, params) =>
  `Work in the directory "${appDir}": every path in the brief and in the parameters is relative to it, and commands run from there.\n\nRead .overhaul/kit/reference/briefs/${brief}.md and carry it out exactly. It tells you what to read, how to work and what to write.\n\n${GROUP}\n\nParameters:\n${JSON.stringify(params, null, 2)}`

const paramsFor = (task) => ({
  task: { id: task.id, title: task.title, kind: task.kind, routes: task.routes, owns: task.owns, findings: task.findings, notes: task.notes || '' },
  baseUrl: A.baseUrl,
  auth: A.auth || null,
  design: A.design,
  context: A.context,
  manifest: A.manifest,
  mutations: A.mutations || 'forbidden',
})

const IMPLEMENT_RESULT = {
  type: 'object',
  properties: {
    task: { type: 'string' },
    changed: { type: 'integer' },
    resolved: { type: 'integer' },
    sharedRequests: { type: 'integer' },
  },
  required: ['task'],
}

const VERDICT = {
  type: 'object',
  properties: {
    task: { type: 'string' },
    pass: { type: 'boolean' },
    open: { type: 'integer' },
    defects: { type: 'integer' },
  },
  required: ['task', 'pass'],
}

const implement = (task, phase, extra) =>
  reliable(briefPrompt('implement-task', { ...paramsFor(task), ...extra }), {
    label: `${phase.toLowerCase()}:${task.id}`, phase, model: task.model, schema: IMPLEMENT_RESULT, ...effort(task.effort), ...agentType('implementer'),
  })

// The verifier runs on the same tier as the task: judging a hard task takes the same judgment as doing it.
const verify = (task, attempt) =>
  reliable(briefPrompt('verify-task', paramsFor(task)), {
    label: `verify:${task.id}${attempt > 1 ? ' (retry)' : ''}`, phase: 'Verify', model: task.model, schema: VERDICT, ...effort(task.effort), ...agentType('verifier'),
  })

const results = await pipeline(
  A.tasks,
  (task) => implement(task, 'Implement', {}),
  async (result, task) => (result ? { result, verdict: await verify(task, 1) } : null),
  async (state, task) => {
    if (!state) return { id: task.id, status: 'needs-integrator', reason: 'the implementer did not finish' }
    const shared = state.result.sharedRequests || 0
    if (!state.verdict) return { id: task.id, status: 'needs-integrator', reason: 'the verifier did not finish', sharedRequests: shared }
    if (state.verdict.pass) return { id: task.id, status: 'done', attempts: 1, sharedRequests: shared }
    const retry = await implement(task, 'Fix', { retry: `.overhaul/tasks/${task.id}.verdict.json` })
    if (!retry) return { id: task.id, status: 'needs-integrator', reason: 'the retry did not finish', sharedRequests: shared }
    const second = await verify(task, 2)
    const passed = Boolean(second && second.pass)
    return {
      id: task.id,
      status: passed ? 'done' : 'needs-integrator',
      attempts: 2,
      reason: passed ? undefined : second ? 'failed verification twice; see the verdict file' : 'the second verification did not finish; verify the retry yourself',
      sharedRequests: retry.sharedRequests || shared,
    }
  },
)

const done = results.map((result, index) => result || { id: A.tasks[index].id, status: 'needs-integrator', reason: 'the task did not run' })
const pending = done.filter((t) => t.status !== 'done')
if (pending.length) log(`${pending.length} task(s) need the integrator: ${pending.map((t) => t.id).join(', ')}`)

return {
  done: done.filter((t) => t.status === 'done').map((t) => t.id),
  needsIntegrator: pending,
  sharedRequests: done.reduce((sum, t) => sum + (t.sharedRequests || 0), 0),
  results: '.overhaul/tasks/',
}
