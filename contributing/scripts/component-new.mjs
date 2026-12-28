#!/usr/bin/env node

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { baseBranch } from '../../packages/ui/scripts/lib/base-ref.mjs'
import { isDerived } from '../../packages/ui/scripts/lib/derived-paths.mjs'
import { replay, ROOT } from './hooks-on-diff.mjs'

export const STEPS = ['read', 'branch', 'agent', 'hooks', 'gates', 'push', 'usage', 'pr']

const BUILD_STEPS = ['read', 'branch', 'agent', 'hooks', 'gates']
const PUBLISH_STEPS = ['read', 'branch', 'push', 'usage', 'pr']

export const AGENTS = {
  claude: (prompt) => ['claude', '-p', prompt, '--permission-mode', 'acceptEdits'],
  codex: (prompt) => ['codex', 'exec', '--full-auto', prompt],
  gemini: (prompt) => ['gemini', '--yolo', '-p', prompt],
  cursor: (prompt) => ['cursor-agent', '-p', '--force', prompt],
  copilot: (prompt) => ['copilot', '-p', prompt, '--allow-all-tools'],
  print: null
}

export const GATES = [
  ['pnpm', '--filter', '@aziontech/ui', 'run', 'gates', '--', '--profile', 'branch']
]

export const DERIVED_RULE =
  'Never commit derived files: catalog.json, catalog/, llms/, demo block copies, azion-ui.sources.css, ratchet baselines, api-snapshot.json, size budgets of other entries, the MAX_ASSERTIONS count, DECISIONS.md or ROADMAP.md. They are settled once on the base branch by `pnpm sync:base` after the merge.'

export const PRE_EXISTING_RULE =
  'Before you fix a failing gate, check whether it also fails on the base branch (run the same command in a separate checkout of origin/<base>, made with `git worktree add`; never stash). If it does, do not fix it: list it under "Pre-existing failures (not fixed here)" in the run log. Keep every fix inside the component this run changes.'

const FIELDS = {
  'Proposed name': 'name',
  'Figma URL': 'figma',
  Intent: 'intent',
  'Benchmark links': 'benchmarks',
  'Where it is used': 'usage',
  Surface: 'surface',
  'Acceptance criteria': 'acceptance',
  Notes: 'notes'
}
const REQUIRED = ['name', 'intent', 'benchmarks', 'usage', 'surface', 'acceptance']

export function parseIssue(issue) {
  const fields = {}
  const sections = `\n${issue.body ?? ''}`.split(/\n###\s+/).slice(1)
  for (const section of sections) {
    const [label, ...rest] = section.split('\n')
    const key = FIELDS[label.trim()]
    const value = rest.join('\n').trim()
    if (key && value && value !== '_No response_') fields[key] = value
  }
  const missing = REQUIRED.filter((key) => !fields[key])
  const errors = missing.map((key) => `missing field: ${key}`)
  if (fields.name && !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(fields.name)) {
    errors.push(`name "${fields.name}" is not kebab-case (contributing/rules/naming.md)`)
  }
  return { number: issue.number, url: issue.url, fields, errors }
}

export function agentPrompt(request, runId) {
  const lines = Object.entries(request.fields).map(([key, value]) => `- ${key}: ${value}`)
  return [
    `Run contributing/commands/component-new.md for issue #${request.number} (${request.url ?? 'local file'}), with no human in the loop.`,
    'Read AGENTS.md and contributing/AGENTS.md first; they apply to every agent.',
    'Do steps 2, 3, 4, 5 and 7 of the command. Spawn the spec-reviewer as a separate agent or session when your tool can; otherwise review the spec in a fresh context with only the spec, the issue and the research notes.',
    'Skip step 1 (the runner read the issue and made the branch), step 6 (the runner runs the gates after you), step 8 (write only the intent-only usage prompt, one line, to',
    `contributing/logs/${runId}.usage-prompt.txt) and step 9 (the runner commits, pushes and opens the pull request).`,
    'Do not commit, push, change branch or open a pull request. Do not weaken a gate, baseline, budget or test.',
    DERIVED_RULE,
    PRE_EXISTING_RULE,
    `Log one JSON line per step to contributing/logs/${runId}.jsonl. On a failure you cannot fix, print "STOPPED at step <n>: <reason>" and end.`,
    '',
    'Issue fields:',
    ...lines
  ].join('\n')
}

export function fixPrompt(runId, failures) {
  return [
    `You are continuing run ${runId} of contributing/commands/component-new.md. The runner's checks failed:`,
    '',
    ...failures.map((failure) => `$ ${failure.command}\n${failure.output.slice(-4000)}`),
    '',
    'Fix the defect at the step that owns it (spec → step 3, code → step 5), keeping every rule of the command. Do not commit, push or weaken a gate.',
    DERIVED_RULE,
    PRE_EXISTING_RULE
  ].join('\n')
}

export function prBody(request, gates, usage, read = '') {
  return [
    `Closes #${request.number}`,
    '',
    `Spec: \`.specs/${request.fields.name}.md\`. Opened by \`contributing/scripts/component-new.mjs\` (hands-off run).`,
    '',
    '## Gates',
    '',
    '| Command | Result |',
    '| --- | --- |',
    ...gates.map((gate) => `| \`${gate.command}\` | ${gate.ok ? 'pass' : 'fail'} |`),
    '',
    ...(read ? ['## `ui-craft` review', '', read, ''] : []),
    '## Usage check',
    '',
    usage,
    '',
    'Draft until the usage check passes (component-new.md step 8). The spec-review verdict, the ui-craft report and the screenshots are in the run log and follow from the agent run.'
  ].join('\n')
}

export function addablePaths(porcelain) {
  const entries = porcelain.split('\0').filter(Boolean)
  const paths = []
  for (let index = 0; index < entries.length; index++) {
    const status = entries[index].slice(0, 2)
    const path = entries[index].slice(3)
    if (status.includes('R') || status.includes('C')) index++
    if (!isDerived(path)) paths.push(path)
  }
  return paths
}

export function plan(request, options) {
  const name = request.fields.name ?? '<name>'
  const branch = `feat/${request.number}-${name}`
  const base = options.base ?? baseBranch()
  const runId = options.runId
  const prompt = agentPrompt(request, runId)
  const agent = AGENTS[options.agent]
  return {
    runId,
    branch,
    base,
    steps: [
      {
        id: 'read',
        commands: [`gh issue view ${request.number} --json number,title,body,labels,url`]
      },
      {
        id: 'branch',
        commands: [`git fetch origin ${base}`, `git switch -c ${branch} origin/${base}`]
      },
      {
        id: 'agent',
        prompt,
        commands: [
          agent
            ? `${agent('<prompt>').join(' ')}`
            : `(print) hand contributing/logs/${runId}.prompt.md to your agent, then run again with --from hooks`
        ]
      },
      { id: 'hooks', commands: ['node contributing/scripts/hooks-on-diff.mjs --pipeline'] },
      { id: 'gates', commands: GATES.map((gate) => gate.join(' ')) },
      {
        id: 'push',
        commands: [
          'git add -- <changed paths that are not derived (derived-paths.mjs)>',
          `git commit -m "feat(ui): ${name}"`,
          `git push -u origin ${branch}`
        ]
      },
      {
        id: 'usage',
        commands: [
          `gh workflow run usage-check.yml --ref ${branch} -f target=${name} -f prompt=<contributing/logs/${runId}.usage-prompt.txt>`
        ]
      },
      {
        id: 'pr',
        commands: [
          `gh pr create --draft --base ${base} --title "feat(ui): ${name}" --body-file contributing/logs/${runId}.pr.md`
        ]
      }
    ].filter(
      (step) =>
        STEPS.indexOf(step.id) >= STEPS.indexOf(options.from) &&
        (!options.handOff || BUILD_STEPS.includes(step.id)) &&
        (!options.publish || PUBLISH_STEPS.includes(step.id))
    )
  }
}

const TOKENS = ['GH_TOKEN', 'GITHUB_TOKEN']
const SECRETS = [...TOKENS, 'ANTHROPIC_API_KEY']

const without = (names, env) =>
  Object.fromEntries(Object.entries(env).filter(([name]) => !names.includes(name)))

export const agentEnv = (env = process.env) => without(TOKENS, env)

export const checkEnv = (env = process.env) => without(SECRETS, env)

export const publishEnv = (env = process.env) => without(['ANTHROPIC_API_KEY'], env)

function run(command, args, opts = {}) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    ...opts
  })
  return { ok: result.status === 0, output: `${result.stdout ?? ''}${result.stderr ?? ''}` }
}

const HANDOFF_FILE = 'handoff.json'
const PATCH_FILE = 'change.patch'
const PUBLISHABLE = ['.specs/', 'packages/ui/', 'apps/visual/baselines/', 'release-notes/']
const NOT_PUBLISHABLE = ['packages/ui/scripts/', 'packages/ui/vitest', 'packages/ui/eslint']

function writeHandOff(dir, record, patch) {
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, HANDOFF_FILE), JSON.stringify(record, null, 2))
  if (patch !== undefined) writeFileSync(join(dir, PATCH_FILE), patch)
}

const plainText = (value, limit) =>
  String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/[`@<>[\]]/g, '')
    .trim()
    .slice(0, limit)

export function parseHandOff(raw) {
  const record = JSON.parse(raw)
  if (record.stopped) return { stopped: plainText(record.stopped, 500) }
  if (!/^[0-9a-f]{40}$/.test(record.baseSha ?? '')) throw new Error('hand-off: no base commit')
  return {
    baseSha: record.baseSha,
    gates: (Array.isArray(record.gates) ? record.gates : []).slice(0, 20).map((gate) => ({
      command: plainText(gate?.command, 200),
      ok: gate?.ok === true
    })),
    usagePrompt: plainText(record.usagePrompt, 500)
  }
}

export function refusedChanges(raw) {
  const entries = raw.split('\0').filter(Boolean)
  const refused = []
  for (let index = 0; index < entries.length; index++) {
    const [, mode, , , status] = entries[index].slice(1).split(' ')
    const paths = [entries[++index]]
    if (/^[RC]/.test(status)) paths.push(entries[++index])
    for (const path of paths) {
      const allowed =
        PUBLISHABLE.some((prefix) => path.startsWith(prefix)) &&
        !NOT_PUBLISHABLE.some((prefix) => path.startsWith(prefix))
      if (!allowed || isDerived(path) || !['100644', '000000'].includes(mode)) refused.push(path)
    }
  }
  return refused
}

function readIssue(options) {
  if (options.issueFile) return JSON.parse(readFileSync(options.issueFile, 'utf8'))
  const out = execFileSync(
    'gh',
    ['issue', 'view', options.issue, '--json', 'number,title,body,labels,url'],
    {
      cwd: ROOT,
      encoding: 'utf8'
    }
  )
  return JSON.parse(out)
}

function stop(request, options, step, reason) {
  const text = `STOPPED at step ${step}: ${reason}`
  console.error(text)
  if (options.handOff) {
    writeHandOff(options.handOff, { stopped: text })
    return 1
  }
  if (!options.dryRun && !options.issueFile)
    run('gh', ['issue', 'comment', String(request.number), '--body', text])
  return 1
}

function runGates() {
  const env = checkEnv()
  return GATES.map((gate) => ({
    command: gate.join(' '),
    ...run(gate[0], gate.slice(1), { env })
  }))
}

function execute(request, options, steps, logs) {
  const ids = steps.steps.map((step) => step.id)
  const agent = AGENTS[options.agent]
  if (ids.includes('branch')) {
    if (!run('git', ['fetch', 'origin', steps.base]).ok) {
      return stop(request, options, 'branch', `could not fetch origin/${steps.base}`)
    }
    if (!run('git', ['switch', '-c', steps.branch, `origin/${steps.base}`]).ok) {
      return stop(request, options, 'branch', `could not create ${steps.branch}`)
    }
  }
  if (ids.includes('agent')) {
    if (!agent) {
      console.log(
        `Prompt written to ${join(logs, `${options.runId}.prompt.md`)}. Run your agent on it, then: --from hooks --run-id ${options.runId}`
      )
      return 0
    }
    const [bin, ...args] = agent(agentPrompt(request, options.runId))
    const result = run(bin, args, { stdio: 'inherit', env: agentEnv() })
    if (!result.ok) return stop(request, options, 'agent', `${bin} exited with an error`)
  }
  let gates = []
  for (let attempt = 0; attempt <= options.retries; attempt++) {
    const hooks = ids.includes('hooks')
      ? replay({ pipeline: true, env: checkEnv() })
      : { blocks: [] }
    gates = ids.includes('gates') ? runGates() : []
    const failures = [
      ...hooks.blocks.map((block) => ({
        command: `${block.command} (${block.file})`,
        output: block.output
      })),
      ...gates.filter((gate) => !gate.ok)
    ]
    if (!failures.length) break
    if (attempt === options.retries || !agent)
      return stop(request, options, 'gates', failures.map((f) => f.command).join('; '))
    const [bin, ...args] = agent(fixPrompt(options.runId, failures))
    run(bin, args, { stdio: 'inherit', env: agentEnv() })
  }
  const usageFile = join(logs, `${options.runId}.usage-prompt.txt`)
  const usagePrompt = existsSync(usageFile) ? readFileSync(usageFile, 'utf8').trim() : ''
  if (options.handOff) return handOff(request, options, gates, usagePrompt)
  if (ids.includes('push')) {
    const paths = changedPaths()
    if (!paths.length) return stop(request, options, 'push', 'no hand-written change to commit')
    if (!run('git', ['add', '--', ...paths], { env: checkEnv() }).ok) {
      return stop(request, options, 'push', 'git add failed')
    }
  }
  return publish(request, options, steps, logs, { gates, usagePrompt })
}

function changedPaths() {
  const status = spawnSync('git', ['status', '--porcelain', '-z', '--untracked-files=all'], {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024
  })
  return status.status === 0 ? addablePaths(status.stdout) : []
}

function handOff(request, options, gates, usagePrompt) {
  const env = checkEnv()
  const git = (args) => execFileSync('git', args, { cwd: ROOT, env, maxBuffer: 256 * 1024 * 1024 })
  const paths = changedPaths()
  if (!paths.length) return stop(request, options, 'gates', 'no hand-written change to hand over')
  git(['add', '--', ...paths])
  writeHandOff(
    options.handOff,
    {
      baseSha: git(['rev-parse', 'HEAD']).toString().trim(),
      gates: gates.map(({ command, ok }) => ({ command, ok })),
      usagePrompt
    },
    git(['diff', '--cached', '--binary', '--full-index'])
  )
  console.log(`Change handed over in ${options.handOff}`)
  return 0
}

function publish(request, options, steps, logs, { gates, usagePrompt }) {
  const ids = steps.steps.map((step) => step.id)
  const title = `feat(ui): ${request.fields.name}`
  if (ids.includes('push')) {
    const commit = ['commit', '-m', title, '-m', `Closes #${request.number}`]
    if (!run('git', commit, { env: checkEnv() }).ok) {
      return stop(request, options, 'push', 'git commit failed')
    }
    if (!run('git', ['push', '-u', 'origin', steps.branch], { env: publishEnv() }).ok) {
      return stop(request, options, 'push', 'git push failed')
    }
  }
  let usage = 'Not dispatched.'
  if (ids.includes('usage') && usagePrompt) {
    const args = ['workflow', 'run', 'usage-check.yml', '--ref', steps.branch]
    const inputs = ['-f', `target=${request.fields.name}`, '-f', `prompt=${usagePrompt}`]
    usage = run('gh', [...args, ...inputs], { env: publishEnv() }).ok
      ? `Dispatched \`usage-check.yml\` with the prompt: "${usagePrompt}".`
      : 'Dispatch failed; run it by hand.'
  }
  if (ids.includes('pr')) {
    const body = join(logs, `${options.runId}.pr.md`)
    const list = ['packages/ui/scripts/check-reading-list.mjs', '--changed', '--pr']
    const read = run('node', list, { env: checkEnv() })
    writeFileSync(body, prBody(request, gates, usage, read.ok ? read.output.trim() : ''))
    const args = ['pr', 'create', '--draft', '--base', steps.base, '--title', title]
    if (!run('gh', [...args, '--body-file', body], { env: publishEnv() }).ok) {
      return stop(request, options, 'pr', 'gh pr failed')
    }
  }
  return 0
}

function publishHandOff(request, options, steps, logs) {
  let record
  try {
    record = parseHandOff(readFileSync(join(options.publish, HANDOFF_FILE), 'utf8'))
  } catch {
    return stop(request, options, 'push', 'the build job handed over nothing that can be read')
  }
  if (record.stopped) return stop(request, options, 'build', record.stopped)
  const env = checkEnv()
  const onBase = ['merge-base', '--is-ancestor', record.baseSha, `origin/${steps.base}`]
  if (!run('git', onBase, { env }).ok) {
    return stop(request, options, 'push', `the change was not built on origin/${steps.base}`)
  }
  if (!run('git', ['switch', '-c', steps.branch, record.baseSha], { env }).ok) {
    return stop(request, options, 'push', `could not create ${steps.branch}`)
  }
  const patch = resolve(options.publish, PATCH_FILE)
  if (!run('git', ['apply', '--index', '--binary', patch], { env }).ok) {
    return stop(request, options, 'push', 'the patch does not apply')
  }
  const staged = run('git', ['diff', '--cached', '--raw', '-z', '--no-abbrev'], { env })
  const refused = staged.ok ? refusedChanges(staged.output) : ['(unreadable)']
  if (refused.length || !staged.output) {
    const names = plainText(refused.slice(0, 10).join(', '), 400)
    return stop(request, options, 'push', `the patch changes files a run may not: ${names}`)
  }
  return publish(request, options, steps, logs, record)
}

export function parseArgs(argv) {
  const value = (flag, fallback) => {
    const index = argv.indexOf(flag)
    return index >= 0 ? argv[index + 1] : fallback
  }
  const issue = argv.find(
    (arg, index) => /^\d+$|^https?:/.test(arg) && !argv[index - 1]?.startsWith('--')
  )
  return {
    issue: issue?.replace(/.*\/issues\//, ''),
    issueFile: value('--issue-file'),
    agent: value('--agent', 'claude'),
    from: value('--from', 'read'),
    base: value('--base'),
    handOff: value('--hand-off'),
    publish: value('--publish'),
    retries: Number(value('--retries', 2)),
    runId: value('--run-id', `component-new-${new Date().toISOString().replace(/[:.]/g, '-')}`),
    dryRun: argv.includes('--dry-run'),
    json: argv.includes('--json')
  }
}

export function main(argv) {
  const options = parseArgs(argv)
  if (!options.issue && !options.issueFile) {
    console.error(
      'Usage: node contributing/scripts/component-new.mjs <issue> [--agent claude|codex|gemini|cursor|copilot|print] [--dry-run] [--from <step>] [--base <branch>] [--issue-file f.json] [--hand-off <dir> | --publish <dir>]'
    )
    return 1
  }
  if (!(options.agent in AGENTS)) return (console.error(`Unknown agent "${options.agent}"`), 1)
  if (!STEPS.includes(options.from)) return (console.error(`Unknown step "${options.from}"`), 1)
  const request = parseIssue(readIssue(options))
  if (request.errors.length) return stop(request, options, 1, request.errors.join('; '))
  const steps = plan(request, options)
  const logs = join(ROOT, 'contributing/logs')
  mkdirSync(logs, { recursive: true })
  writeFileSync(join(logs, `${options.runId}.prompt.md`), agentPrompt(request, options.runId))
  if (options.dryRun) {
    if (options.json) console.log(JSON.stringify(steps, null, 2))
    else
      for (const step of steps.steps) console.log(`[${step.id}]\n  ${step.commands.join('\n  ')}`)
    return 0
  }
  if (options.publish) return publishHandOff(request, options, steps, logs)
  return execute(request, options, steps, logs)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)))
