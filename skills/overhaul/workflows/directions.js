export const meta = {
  name: 'overhaul-directions',
  description: 'Design three art directions on the key screen, critique each one, and revise once',
  whenToUse: 'Phase 3 of the overhaul skill. Args are described in reference/phases/03-direction.md.',
  phases: [
    { title: 'Design', detail: 'one designer per lens' },
    { title: 'Critique', detail: 'each sample checked against the rulebook and its lens' },
    { title: 'Revise', detail: 'the designer fixes what the critique found' },
  ],
}

// Control flow only. What each agent does is in its brief under .overhaul/kit/reference/briefs/.

const A = args || {}
// The app directory, when it is not the session's working directory (a monorepo package, for example).
const appDir = A.appDir || '.'
if (!Array.isArray(A.directions) || A.directions.length === 0) throw new Error('args.directions must be a non-empty array')
const models = A.models || {}

// agent() resolves to null when the subagent dies, most often from a network error. One more attempt
// costs little and saves a second run of the whole workflow.
const reliable = async (prompt, opts) =>
  (await agent(prompt, opts)) || (await agent(prompt, { ...opts, label: `${opts.label} (retry)` }))
// Reasoning effort is set only where the args name one. An agent without it is launched with no level,
// which leaves it at the session's level on the session's model and at its model's default on another.
const effort = (level) => (level ? { effort: level } : {})
const efforts = A.effort || {}
const agentType = (role) => (A.agentTypes && A.agentTypes[role] ? { agentType: A.agentTypes[role] } : {})
// Said in the prompt, not only in the agent definitions, so agents of any type get it.
const GROUP =
  'Make tool calls together whenever one does not depend on the result of another: every file the brief lists under "Read first" in one message, the screenshots of a screen in one message, the edits of one pass in one message. Each message you send reads the whole conversation again, so the number of messages is most of what this job costs.'
const briefPrompt = (brief, params) =>
  `Work in the directory "${appDir}": every path in the brief and in the parameters is relative to it, and commands run from there.\n\nRead .overhaul/kit/reference/briefs/${brief}.md and carry it out exactly. It tells you what to read, how to work and what to write.\n\n${GROUP}\n\nParameters:\n${JSON.stringify(params, null, 2)}`

const dirOf = (direction) => `.overhaul/directions/${direction.id}`
// How far the designs may move from the product: reference/imagination.md. The middle level when none was chosen.
const imagination = A.imagination || 'balanced'
const references = Array.isArray(A.references) ? A.references : []
const designParams = (direction) => ({
  id: direction.id,
  lens: direction.lens,
  imagination,
  // The other lenses, so each designer knows what its sample must not be taken for.
  siblings: A.directions.filter((other) => other.id !== direction.id).map((other) => ({ id: other.id, lens: other.lens })),
  context: A.context,
  keyScreen: A.keyScreen,
  // On a landing, the pages the user admires. Designers take their devices; critics compare against them.
  references,
  findingsSummary: A.findingsSummary,
  keep: A.keep || '',
  darkTheme: Boolean(A.darkTheme),
  language: A.language || 'en',
  output: dirOf(direction),
})

const DESIGN_RESULT = {
  type: 'object',
  properties: { dir: { type: 'string' }, name: { type: 'string' }, thesis: { type: 'string' } },
  required: ['dir', 'name'],
}

const CRITIQUE_RESULT = {
  type: 'object',
  properties: {
    pass: { type: 'boolean' },
    high: { type: 'integer' },
    medium: { type: 'integer' },
    low: { type: 'integer' },
    firstImpression: { type: 'string' },
  },
  required: ['pass'],
}

const results = await pipeline(
  A.directions,
  (direction) =>
    reliable(briefPrompt('design-direction', designParams(direction)), {
      label: `design:${direction.id}`, phase: 'Design', model: models.design, schema: DESIGN_RESULT, ...effort(efforts.design), ...agentType('designer'),
    }),
  async (design, direction) => {
    if (!design) return { id: direction.id, status: 'design-failed' }
    const critique = await reliable(
      briefPrompt('critique-direction', { id: direction.id, lens: direction.lens, imagination, context: A.context, references, language: A.language || 'en', dir: dirOf(direction) }),
      { label: `critique:${direction.id}`, phase: 'Critique', model: models.critique, schema: CRITIQUE_RESULT, ...effort(efforts.critique), ...agentType('verifier') },
    )
    return { id: direction.id, name: design.name, thesis: design.thesis || '', critique }
  },
  async (state, direction) => {
    if (state.status) return state
    const { critique } = state
    const summary = { id: state.id, name: state.name, thesis: state.thesis, dir: dirOf(direction) }
    if (!critique) return { ...summary, status: 'not-critiqued' }
    if (critique.pass) return { ...summary, status: 'ready', firstImpression: critique.firstImpression || '' }
    const revised = await reliable(
      briefPrompt('design-direction', { ...designParams(direction), revise: `${dirOf(direction)}/critique.json` }),
      { label: `revise:${direction.id}`, phase: 'Revise', model: models.design, schema: DESIGN_RESULT, ...effort(efforts.design), ...agentType('designer') },
    )
    return {
      ...summary,
      status: revised ? 'revised' : 'revision-failed',
      issues: { high: critique.high || 0, medium: critique.medium || 0, low: critique.low || 0 },
      firstImpression: critique.firstImpression || '',
    }
  },
)

const done = results.map((result, index) => result || { id: A.directions[index].id, status: 'design-failed' })
const unfinished = done.filter((d) => d.status !== 'ready' && d.status !== 'revised')
if (unfinished.length) log(`Needs the integrator: ${unfinished.map((d) => `${d.id} (${d.status})`).join(', ')}`)

return { directions: done, unfinished: unfinished.map((d) => d.id) }
