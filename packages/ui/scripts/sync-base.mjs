#!/usr/bin/env node

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = resolve(PKG, '../..')
const SCRIPTS = join(PKG, 'scripts')

export const COMMIT_SUBJECT = 'chore(ui): sync the base after merging'
export const DEFAULT_PATCH = 'sync-base.patch'
const ASSERTIONS_FILE = join(SCRIPTS, 'check-assertions.mjs')
const FORMAT_EXTENSIONS = /\.(js|mjs|ts|vue|css|json|md)$/

export const STEPS = [
  {
    id: 'messages',
    label: 'Message modules (build:messages)',
    command: ['node', 'scripts/build-messages.mjs']
  },
  {
    id: 'exports',
    label: 'Typed exports and typesVersions (build:exports)',
    command: ['node', 'scripts/build-exports.mjs']
  },
  {
    id: 'js-dts',
    label: 'Declarations of runtime .js modules (build:js-dts)',
    command: ['node', 'scripts/build-js-dts.mjs']
  },
  {
    id: 'migration-maps',
    label: 'Migration maps page (build:migration-maps)',
    command: ['node', 'scripts/build-migration-maps.mjs']
  },
  { id: 'demos', label: 'Demo block copies and azion-ui.blocks.json (azion-ui add --force)' },
  { id: 'sources-css', label: 'azion-ui.sources.css files (azion-ui css)' },
  {
    id: 'catalog',
    label: 'catalog.json and catalog/ (build:catalog)',
    command: ['node', 'scripts/build-catalog.mjs']
  },
  {
    id: 'llms',
    label: 'llms/ pages (build:llms)',
    command: ['node', 'scripts/build-llms.mjs']
  },
  {
    id: 'state-pictures',
    label: 'State pictures of the block pages (build:docs, generate:state-pictures)'
  },
  {
    id: 'api-snapshot',
    label: 'Public API snapshot (check-migrations --update)',
    command: ['node', 'scripts/check-migrations.mjs', '--update']
  },
  { id: 'assertions', label: 'MAX_ASSERTIONS lowered to the count' },
  { id: 'baselines', label: 'Ratchet baselines pruned (nothing added)' },
  { id: 'size', label: 'Size budgets (reported, never edited)' },
  { id: 'format', label: 'oxfmt on the changed files' }
]

export const NATIVE_PRUNE = [
  'check-authoring.mjs',
  'check-complete.mjs',
  'check-look-alikes.mjs',
  'check-extension.mjs',
  'check-slot-reading.mjs',
  'check-contracts.mjs',
  'check-llms-size.mjs'
]

export const UPDATE_THEN_PRUNE = [
  { script: 'check-spec-coverage.mjs', files: ['spec-coverage-baseline.json'] },
  { script: 'check-blocks.mjs', files: ['blocks-baseline.json', 'blocks-data-baseline.json'] },
  { script: 'check-authoring-docs.mjs', files: ['authoring-docs-baseline.json'] },
  { script: 'check-examples-lint.mjs', files: ['examples-lint-baseline.json'] }
]

export function parseArgs(argv) {
  const opts = { check: false, patch: null, keep: false, commit: false, gates: true }
  const errors = []
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--') continue
    else if (arg === '--check') opts.check = true
    else if (arg === '--keep') opts.keep = true
    else if (arg === '--commit') opts.commit = true
    else if (arg === '--no-gates') opts.gates = false
    else if (arg === '--patch') {
      const next = argv[i + 1]
      if (next && !next.startsWith('--')) {
        opts.patch = next
        i++
      } else opts.patch = DEFAULT_PATCH
      opts.check = true
    } else if (arg.startsWith('--patch=')) {
      opts.patch = arg.slice('--patch='.length) || DEFAULT_PATCH
      opts.check = true
    } else errors.push(`unknown option ${arg}`)
  }
  if (opts.commit && opts.check) errors.push('--commit cannot be used with --check or --patch')
  if (opts.keep && !opts.check) errors.push('--keep only applies to --check')
  return { opts, errors }
}

export function stepsPlan(opts) {
  const plan = STEPS.map((step) => step.id)
  if (opts.commit) plan.push('commit')
  if (opts.gates && !opts.check) plan.push('gates')
  if (opts.check && !opts.keep) plan.push('restore')
  return plan
}

export function assertionsTarget(count, max) {
  if (count < max) return { action: 'lower', value: count }
  if (count > max) return { action: 'fail', value: max }
  return { action: 'none', value: max }
}

export function setMaxAssertions(text, value) {
  return text.replace(/export const MAX_ASSERTIONS = \d+/, `export const MAX_ASSERTIONS = ${value}`)
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isEmpty = (v) => (Array.isArray(v) ? v.length === 0 : isObject(v) && !Object.keys(v).length)
const prunable = (v) => Array.isArray(v) || isObject(v) || typeof v === 'number'
const itemKey = (v) => (typeof v === 'string' ? v : JSON.stringify(v))

export function pruneBaseline(old, open) {
  if (Array.isArray(old)) {
    if (!Array.isArray(open)) return old
    const left = new Map()
    for (const item of open) left.set(itemKey(item), (left.get(itemKey(item)) ?? 0) + 1)
    return old.filter((item) => {
      const n = left.get(itemKey(item)) ?? 0
      if (!n) return false
      left.set(itemKey(item), n - 1)
      return true
    })
  }
  if (isObject(old)) {
    if (!isObject(open)) return old
    const out = {}
    for (const [key, value] of Object.entries(old)) {
      if (!(key in open)) {
        if (!prunable(value)) out[key] = value
        continue
      }
      const next = pruneBaseline(value, open[key])
      if (prunable(value) && isEmpty(next) && !isEmpty(value)) continue
      if (typeof value === 'number' && value > 0 && next <= 0) continue
      out[key] = next
    }
    return out
  }
  if (typeof old === 'number' && typeof open === 'number') return Math.min(old, open)
  return old
}

export function primarySource(id) {
  return `blocks/${id}/${id.split('/').pop()}.vue`
}

export function demoAddCommands(manifest, driftedPaths) {
  const drifted = new Set(driftedPaths)
  const commands = []
  for (const [id, entry] of Object.entries(manifest.blocks ?? {})) {
    const files = entry.files ?? []
    if (!files.some((file) => drifted.has(file.path))) continue
    const primary = files.find((file) => file.source === primarySource(id))
    const base = ['add', id, '--dest', 'src/blocks', '--force']
    if (primary) commands.push(base)
    const variants = new Set(
      files
        .filter((file) => file !== primary && file.variant && file.variant !== 'Data')
        .map((file) => file.variant)
    )
    if (primary) variants.delete(primary.variant)
    for (const variant of [...variants].sort())
      commands.push(['add', id, '--variant', variant, '--dest', 'src/blocks', '--force'])
    if (!primary && !variants.size) commands.push(base)
  }
  return commands
}

export function sourcesProjects(paths) {
  const suffix = 'src/azion-ui.sources.css'
  return paths
    .filter((p) => p === suffix || p.endsWith(`/${suffix}`))
    .map((p) => p.slice(0, -suffix.length).replace(/\/$/, '') || '.')
}

export function overBudget(output) {
  const out = []
  for (const line of output.split('\n')) {
    const match = /^✖\s+(\S+).*\bOVER\b/.exec(line)
    if (match) out.push(match[1])
  }
  return out
}

export function formatTargets(paths) {
  return paths.filter(
    (p) =>
      FORMAT_EXTENSIONS.test(p) &&
      (!p.endsWith('.md') || p.startsWith('apps/') || p.startsWith('packages/'))
  )
}

export function commitMessage(results, over) {
  const lines = [COMMIT_SUBJECT, '']
  for (const r of results.filter((x) => x.changed.length))
    lines.push(`- ${r.label}: ${r.changed.length} file(s)`)
  if (over.length) {
    lines.push('', 'Over budget, a human adds a Budget-raise line or shrinks the entry:')
    for (const name of over) lines.push(`- ${name}`)
  }
  return `${lines.join('\n')}\n`
}

function run(cmd, args, { cwd = REPO, env = {}, capture = false } = {}) {
  const res = spawnSync(cmd, args, {
    cwd,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    maxBuffer: 512 * 1024 * 1024
  })
  return { status: res.status ?? 1, stdout: res.stdout ?? '', stderr: res.stderr ?? '' }
}

function git(args) {
  const res = run('git', args, { capture: true })
  if (res.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${res.stderr.trim()}`)
  return res.stdout
}

function statusEntries() {
  const raw = git(['status', '--porcelain=v1', '-z', '-uall'])
  const out = []
  const parts = raw.split('\0').filter(Boolean)
  for (let i = 0; i < parts.length; i++) {
    const code = parts[i].slice(0, 2)
    out.push({ code, path: parts[i].slice(3) })
    if (code[0] === 'R' || code[0] === 'C') i++
  }
  return out
}

function snapshot() {
  const map = new Map()
  for (const { path } of statusEntries()) {
    const abs = join(REPO, path)
    map.set(
      path,
      existsSync(abs) ? createHash('sha1').update(readFileSync(abs)).digest('hex') : 'deleted'
    )
  }
  return map
}

function diffSnapshots(before, after) {
  const changed = []
  for (const [path, hash] of after) if (before.get(path) !== hash) changed.push(path)
  for (const path of before.keys()) if (!after.has(path)) changed.push(path)
  return changed.sort()
}

const firstLine = (text) => String(text).trim().split('\n')[0]

function nodeScript(args, opts) {
  return run('node', args, { cwd: PKG, ...opts })
}

async function demosStep() {
  const demosRoot = join(REPO, 'apps/demos')
  const manifestPath = join(demosRoot, 'azion-ui.blocks.json')
  if (!existsSync(manifestPath)) return { ok: true, notes: ['no apps/demos manifest'] }
  const { blockDrift } = await import(pathToFileURL(join(PKG, 'src/cli/blocks.js')).href)
  const { resolveAzionUi } = await import(pathToFileURL(join(PKG, 'src/cli/source.js')).href)
  const drift = blockDrift(demosRoot, resolveAzionUi(demosRoot), { strict: true })
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
  const commands = demoAddCommands(
    manifest,
    drift.map((d) => d.file)
  )
  const cli = join(PKG, 'src/cli/cli.js')
  const notes = [`${commands.length} add command(s) for ${drift.length} drifted file(s)`]
  let ok = true
  for (const args of commands) {
    const res = run('node', [cli, ...args], { cwd: demosRoot, capture: true })
    if (res.status !== 0) {
      ok = false
      notes.push(`azion-ui ${args.join(' ')} failed: ${firstLine(res.stderr)}`)
    }
  }
  return { ok, notes }
}

function sourcesStep() {
  const tracked = git(['ls-files', '-z', '--', '*azion-ui.sources.css']).split('\0').filter(Boolean)
  const cli = join(PKG, 'src/cli/cli.js')
  let ok = true
  const notes = []
  for (const project of sourcesProjects(tracked)) {
    const res = run('node', [cli, 'css'], { cwd: join(REPO, project), capture: true })
    if (res.status !== 0) {
      ok = false
      notes.push(`azion-ui css in ${project} failed: ${firstLine(res.stderr)}`)
    }
  }
  return { ok, notes }
}

export const STATE_PICTURES = {
  build: ['pnpm', ['build:docs']],
  generate: ['node', ['scripts/generate-state-pictures.mjs']],
  check: ['node', ['scripts/generate-state-pictures.mjs', '--check']]
}

export function statePictureCommands(check) {
  return check
    ? [STATE_PICTURES.check]
    : [STATE_PICTURES.build, STATE_PICTURES.generate, STATE_PICTURES.check]
}

function statePicturesStep(state) {
  const docs = join(REPO, 'apps/docs')
  for (const [cmd, args] of statePictureCommands(state.check)) {
    const res = run(cmd, args, { cwd: cmd === 'pnpm' ? REPO : docs, capture: true })
    if (res.status !== 0) {
      const tail = (res.stderr || res.stdout).trim().split('\n').slice(-3).join(' ')
      return { ok: false, notes: [`${cmd} ${args.join(' ')} failed: ${tail}`] }
    }
  }
  return { ok: true, notes: [] }
}

async function assertionsStep() {
  const mod = await import(`${pathToFileURL(ASSERTIONS_FILE).href}?t=${Date.now()}`)
  const { counted } = mod.scan()
  const target = assertionsTarget(counted, mod.MAX_ASSERTIONS)
  if (target.action === 'lower') {
    const text = readFileSync(ASSERTIONS_FILE, 'utf8')
    writeFileSync(ASSERTIONS_FILE, setMaxAssertions(text, target.value))
    return { ok: true, notes: [`MAX_ASSERTIONS ${mod.MAX_ASSERTIONS} → ${counted}`] }
  }
  if (target.action === 'fail')
    return {
      ok: false,
      notes: [
        `${counted} type assertions, over MAX_ASSERTIONS ${mod.MAX_ASSERTIONS}: type the new code (never raised here)`
      ]
    }
  return { ok: true, notes: [] }
}

function baselinesStep() {
  let ok = true
  const notes = []
  for (const script of NATIVE_PRUNE) {
    const res = nodeScript([`scripts/${script}`, '--prune'], { capture: true })
    if (res.status !== 0) {
      ok = false
      notes.push(`${script} --prune exited ${res.status}: it found growth the base must fix`)
    }
  }
  for (const { script, files } of UPDATE_THEN_PRUNE) {
    const before = new Map()
    for (const file of files) {
      const abs = join(SCRIPTS, file)
      before.set(file, existsSync(abs) ? readFileSync(abs, 'utf8') : null)
    }
    const res = nodeScript([`scripts/${script}`, '--update'], { capture: true })
    if (res.status !== 0) {
      ok = false
      notes.push(`${script} --update exited ${res.status}`)
    }
    for (const file of files) {
      const abs = join(SCRIPTS, file)
      const oldText = before.get(file)
      if (oldText === null) {
        if (existsSync(abs)) rmSync(abs)
        continue
      }
      if (!existsSync(abs)) {
        writeFileSync(abs, oldText)
        continue
      }
      const old = JSON.parse(oldText)
      const pruned = pruneBaseline(old, JSON.parse(readFileSync(abs, 'utf8')))
      writeFileSync(
        abs,
        JSON.stringify(pruned) === JSON.stringify(old)
          ? oldText
          : `${JSON.stringify(pruned, null, 2)}\n`
      )
    }
  }
  return { ok, notes }
}

function sizeStep(state) {
  const js = nodeScript(['scripts/check-size.mjs'], { capture: true })
  const css = nodeScript(['scripts/check-css-size.mjs'], { capture: true })
  const over = [...overBudget(js.stdout), ...overBudget(css.stdout)]
  state.over = over
  const failedToRun =
    (js.status !== 0 && !overBudget(js.stdout).length) ||
    (css.status !== 0 && !overBudget(css.stdout).length)
  const notes = over.length
    ? [`over budget: ${over.join(', ')}. A human adds a Budget-raise line or shrinks the entry`]
    : []
  if (failedToRun) notes.push('a size check failed for another reason; run pnpm check:size')
  return { ok: !over.length && !failedToRun, notes }
}

function formatStep(state) {
  const files = formatTargets(state.changedSoFar.filter((p) => existsSync(join(REPO, p))))
  if (!files.length) return { ok: true, notes: [] }
  const res = run(
    join(REPO, 'node_modules/.bin/oxfmt'),
    ['--write', '--no-error-on-unmatched-pattern', ...files],
    { capture: true }
  )
  return {
    ok: res.status === 0,
    notes: res.status === 0 ? [] : [`oxfmt failed: ${firstLine(res.stderr)}`]
  }
}

async function runStep(step, state) {
  if (step.command) {
    const res = nodeScript(step.command.slice(1), { capture: true })
    return {
      ok: res.status === 0,
      notes:
        res.status === 0 ? [] : [(res.stderr || res.stdout).trim().split('\n').slice(-3).join(' ')]
    }
  }
  if (step.id === 'demos') return demosStep()
  if (step.id === 'sources-css') return sourcesStep()
  if (step.id === 'state-pictures') return statePicturesStep(state)
  if (step.id === 'assertions') return assertionsStep()
  if (step.id === 'baselines') return baselinesStep()
  if (step.id === 'size') return sizeStep(state)
  if (step.id === 'format') return formatStep(state)
  return { ok: true, notes: [] }
}

function checkBase({ baseBranch }) {
  const branch = baseBranch()
  const notes = []
  const current = git(['rev-parse', '--abbrev-ref', 'HEAD']).trim()
  if (current !== branch) notes.push(`HEAD is on ${current}, not the base branch ${branch}`)
  const contains =
    run('git', ['merge-base', '--is-ancestor', `origin/${branch}`, 'HEAD'], { capture: true })
      .status === 0
  if (!contains) notes.push(`HEAD does not contain origin/${branch}: fetch and merge it first`)
  return { branch, notes }
}

function printSummary(results) {
  console.log('\nsync:base summary\n')
  const width = Math.max(...results.map((r) => r.id.length))
  for (const r of results) {
    const mark = r.ok ? '✓' : '✖'
    console.log(
      `${mark} ${r.id.padEnd(width)}  ${String(r.changed.length).padStart(4)} file(s)  ${r.label}`
    )
    for (const note of r.notes) console.log(`    ${note}`)
    for (const path of r.changed.slice(0, 20)) console.log(`      ${path}`)
    if (r.changed.length > 20) console.log(`      … and ${r.changed.length - 20} more`)
  }
}

function writePatch(target, changed, created) {
  const tracked = changed.filter((p) => !created.includes(p))
  let patch = tracked.length ? git(['diff', '--binary', 'HEAD', '--', ...tracked]) : ''
  for (const path of created) {
    const res = run('git', ['diff', '--binary', '--no-index', '--', '/dev/null', path], {
      capture: true
    })
    patch += res.stdout
  }
  const abs = isAbsolute(target) ? target : join(REPO, target)
  writeFileSync(abs, patch)
  return abs
}

function restore(changed, created) {
  const tracked = changed.filter((p) => !created.includes(p))
  if (tracked.length) git(['restore', '--source=HEAD', '--staged', '--worktree', '--', ...tracked])
  for (const path of created) rmSync(join(REPO, path), { force: true })
}

async function main(argv) {
  const { opts, errors } = parseArgs(argv)
  if (errors.length) {
    for (const e of errors) console.error(`✖ ${e}`)
    console.error(
      'Usage: pnpm sync:base [-- --check [--patch <file>] [--keep] | --commit] [--no-gates]'
    )
    return 2
  }
  if (statusEntries().length) {
    console.error('✖ sync:base needs a clean working tree: commit or stash your changes first.')
    return 2
  }
  const base = checkBase(await import(pathToFileURL(join(SCRIPTS, 'lib/base-ref.mjs')).href))
  console.log(`sync:base on the base branch ${base.branch}`)
  for (const note of base.notes) console.warn(`⚠ ${note}`)

  const state = { changedSoFar: [], over: [], check: opts.check }
  const results = []
  for (const step of STEPS) {
    console.log(`→ ${step.label}`)
    const before = snapshot()
    let outcome
    try {
      outcome = await runStep(step, state)
    } catch (err) {
      outcome = { ok: false, notes: [firstLine(err?.message ?? err)] }
    }
    const changed = diffSnapshots(before, snapshot())
    state.changedSoFar = [...new Set([...state.changedSoFar, ...changed])].sort()
    results.push({ ...step, ...outcome, changed })
  }
  printSummary(results)

  const created = statusEntries()
    .filter((e) => e.code === '??')
    .map((e) => e.path)
  const changed = statusEntries().map((e) => e.path)
  const failed = results.some((r) => !r.ok && r.id !== 'size')

  if (opts.check) {
    if (opts.patch && changed.length)
      console.log(`Patch written to ${writePatch(opts.patch, changed, created)}`)
    if (!opts.keep) restore(changed, created)
    if (changed.length)
      console.error(
        `\n✖ The base is out of sync: ${changed.length} file(s) change. Run \`pnpm sync:base -- --commit\` on the base branch.`
      )
    else console.log('\n✓ The base is in sync: nothing to regenerate or prune.')
    if (failed) return 2
    return changed.length ? 1 : 0
  }

  if (opts.commit && changed.length) {
    git(['add', '--', ...changed])
    const commit = spawnSync('git', ['commit', '-F', '-'], {
      cwd: REPO,
      input: commitMessage(results, state.over),
      encoding: 'utf8',
      stdio: ['pipe', 'inherit', 'inherit']
    })
    if (commit.status !== 0) {
      console.error('✖ git commit failed.')
      return 1
    }
    console.log(`✓ Committed ${changed.length} file(s): ${COMMIT_SUBJECT}`)
  }

  let gatesFailed = false
  if (opts.gates) {
    console.log('\n→ Gates (integration profile, no full browser run)')
    const res = run('node', ['scripts/run-gates.mjs', '--profile', 'integration', '--no-browser'], {
      cwd: PKG
    })
    gatesFailed = res.status !== 0
    console.log(gatesFailed ? '✖ Some gates fail on the synced base.' : '✓ Every gate passes.')
  }

  if (state.over.length)
    console.error(
      `\n✖ Over budget: ${state.over.join(', ')}. sync:base never edits .size-limit.json: a human adds a Budget-raise line (contributing/rules/bundle-budget.md) or shrinks the entry.`
    )
  if (failed || gatesFailed || state.over.length) return 1
  return 0
}

const invoked = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (invoked) process.exit(await main(process.argv.slice(2)))
