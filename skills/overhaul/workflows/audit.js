export const meta = {
  name: 'overhaul-audit',
  description: 'Audit every route and rule family of the app, then try to refute each finding',
  whenToUse: 'Phase 2 and the re-audit rounds of the overhaul skill. Args are described in reference/phases/02-audit.md.',
  phases: [
    { title: 'Audit', detail: 'one auditor per route template, rule family and code area' },
    { title: 'Verify', detail: 'one verifier per auditor tries to refute its findings' },
  ],
}

// Control flow only. What each agent does is in its brief under .overhaul/kit/reference/briefs/,
// so the manual fallback and this script give agents identical instructions.

const A = args || {}
// The app directory, when it is not the session's working directory (a monorepo package, for example).
const appDir = A.appDir || '.'
if (!Array.isArray(A.auditors) || A.auditors.length === 0) throw new Error('args.auditors must be a non-empty array')
if (typeof A.round !== 'number') throw new Error('args.round must be a number')

const roundDir = `.overhaul/audit/round-${A.round}`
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

// With paramsFromFiles, args.mjs has written each auditor's parameters to <round dir>/<id>.params.json,
// and the prompt names the file instead of carrying them: the integrator's args stay short.
const fromFile = (brief, file) =>
  `Work in the directory "${appDir}": every path in the brief and in the parameters is relative to it, and commands run from there.\n\nRead .overhaul/kit/reference/briefs/${brief}.md and ${file}, in one message. The brief tells you what to read, how to work and what to write; the second file holds your parameters.\n\n${GROUP}`
const auditPrompt = (auditor) =>
  A.paramsFromFiles
    ? fromFile(auditor.brief, `${roundDir}/${auditor.id}.params.json`)
    : briefPrompt(auditor.brief, { ...auditor.params, ...shared, auditor: auditor.id, output: `${roundDir}/${auditor.id}.raw.json` })

const shared = { round: A.round, language: A.language || 'en', mutations: A.mutations || 'forbidden', baseUrl: A.baseUrl, auth: A.auth || null, context: A.context, shots: A.shots, design: A.design || null }

const AUDIT_RESULT = {
  type: 'object',
  properties: {
    file: { type: 'string', description: 'Path of the raw findings file written' },
    findings: { type: 'integer' },
    updates: { type: 'integer' },
    notes: { type: 'string' },
  },
  required: ['file', 'findings'],
}

const VERIFY_RESULT = {
  type: 'object',
  properties: {
    file: { type: 'string', description: 'Path of the verified findings file written' },
    kept: { type: 'integer' },
    dropped: { type: 'integer' },
    updates: { type: 'integer' },
  },
  required: ['file', 'kept', 'dropped'],
}

const results = await pipeline(
  A.auditors,
  (auditor) =>
    reliable(
      auditPrompt(auditor),
      { label: `audit:${auditor.id}`, phase: 'Audit', model: auditor.model, schema: AUDIT_RESULT, ...effort(auditor.effort), ...agentType('auditor') },
    ),
  async (audit, auditor) => {
    if (!audit) return { id: auditor.id, status: 'audit-failed' }
    if (audit.findings === 0 && !audit.updates) return { id: auditor.id, status: 'clean', notes: audit.notes || '' }
    const verdict = await reliable(
      briefPrompt('verify-findings', {
        auditor: auditor.id,
        input: `${roundDir}/${auditor.id}.raw.json`,
        output: `${roundDir}/${auditor.id}.verified.json`,
        baseUrl: A.baseUrl,
        auth: A.auth || null,
        shots: A.shots,
        design: A.design || null,
        mutations: A.mutations || 'forbidden',
      }),
      { label: `verify:${auditor.id}`, phase: 'Verify', model: A.verifyModel, schema: VERIFY_RESULT, ...effort(A.verifyEffort), ...agentType('verifier') },
    )
    if (!verdict) return { id: auditor.id, status: 'verify-failed', raw: audit.findings }
    return { id: auditor.id, status: 'verified', raw: audit.findings, kept: verdict.kept, dropped: verdict.dropped, notes: audit.notes || '' }
  },
)

const done = results.map((result, index) => result || { id: A.auditors[index].id, status: 'audit-failed' })
const failed = done.filter((r) => r.status === 'audit-failed' || r.status === 'verify-failed')
if (failed.length) log(`${failed.length} auditor(s) did not finish: ${failed.map((r) => `${r.id} (${r.status})`).join(', ')}`)

return {
  round: A.round,
  dir: roundDir,
  kept: done.reduce((sum, r) => sum + (r.kept || 0), 0),
  dropped: done.reduce((sum, r) => sum + (r.dropped || 0), 0),
  auditors: done,
  failed: failed.map((r) => r.id),
  next: `node .overhaul/kit/scripts/merge-findings.mjs --state .overhaul --round ${A.round}`,
}
