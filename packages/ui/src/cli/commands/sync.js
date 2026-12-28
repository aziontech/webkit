import { applyPlan } from '../apply.js'
import { surfacesFlag, surfacesLine } from '../surfaces.js'
import { leftoverHint, planSync, resolveBundleRoot } from '../sync.js'
import { err, out } from './output.js'

const SYNC_LABELS = {
  missing: 'COPY  ',
  stale: 'UPDATE',
  'unstamped-identical': 'STAMP ',
  orphan: 'ORPHAN',
  retired: 'DELETE',
  unused: 'DELETE',
  kept: 'KEEP  '
}

function syncLabel(state, forced) {
  if (state === 'modified' || state === 'unstamped-different') return forced ? 'STAMP ' : 'SKIP  '
  return Object.hasOwn(SYNC_LABELS, state) ? SYNC_LABELS[state] : state.toUpperCase()
}

function printSyncTable(plan) {
  let acted = 0
  for (const entry of plan.entries) {
    if (!entry.action) continue
    acted += 1
    const forced = entry.action.forced === true
    const hint = leftoverHint(entry.state)
    out(
      `${syncLabel(entry.state, forced)} ${entry.path} (${entry.state})${hint ? ` — ${hint}` : ''}\n`
    )
  }
  for (const [name, fragment] of [
    ['AGENTS.md', plan.fragment],
    ['CLAUDE.md', plan.claudeFragment]
  ]) {
    if (!fragment?.action) continue
    acted += 1
    out(`FENCE  ${name} (fragment ${fragment.state})\n`)
  }
  const current = plan.entries.length - plan.entries.filter((e) => e.action).length
  out(
    `\n${acted} action(s), ${current} current, fragment ${plan.fragment.state}, drift: ${plan.drift ? 'yes' : 'no'}\n`
  )
}

function printSourceRoot(bundleRoot, json) {
  out(
    json
      ? `${JSON.stringify({ drift: false, source: bundleRoot.dir, entries: [] }, null, 2)}\n`
      : `\n@aziontech/ui sync\n${bundleRoot.dir} holds the bundle sources (skills/, rules/, agents/) — nothing to sync.\n`
  )
}

function printSyncJson(plan) {
  const report = {
    drift: plan.drift,
    surfaces: plan.surfaces,
    fragment: plan.fragment.state,
    entries: plan.entries.map((e) => ({
      rel: e.rel,
      path: e.path,
      state: e.state,
      action: e.action ? e.action.type : null
    }))
  }
  out(`${JSON.stringify(report, null, 2)}\n`)
}

function printSyncText(plan, bundleRoot, applyNothing) {
  const owner =
    bundleRoot.kind === 'ancestor' ? ' (the repository root that owns the agent files)' : ''
  out(
    `\n@aziontech/ui sync${applyNothing ? ' (no changes applied)' : ''}\nproject: ${bundleRoot.dir}${owner}\n${surfacesLine(plan.surfaces)}\n\n`
  )
  printSyncTable(plan)
}

function syncBundle(appDir, { check, dryRun, force, json, claude, surfaces }) {
  const applyNothing = check || dryRun
  const bundleRoot = resolveBundleRoot(appDir)
  if (bundleRoot.kind === 'source') {
    printSourceRoot(bundleRoot, json)
    return 0
  }
  const plan = planSync(bundleRoot.dir, claude ? { force, claude, surfaces } : { force, surfaces })
  if (json) printSyncJson(plan)
  else printSyncText(plan, bundleRoot, applyNothing)
  if (!applyNothing) applyPlan(bundleRoot.dir, plan.actions)
  return check && plan.drift ? 1 : 0
}

export function runSync(appDir, options) {
  const { surfaces, error: problem } = surfacesFlag(options)
  if (problem) {
    err(problem)
    return 2
  }
  try {
    return syncBundle(appDir, { ...options, surfaces })
  } catch (error) {
    err(`${error?.message || error}\n`)
    return 2
  }
}
