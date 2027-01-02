import { relative } from 'node:path'

import { surfacesLine } from '../surfaces.js'
import { ORPHAN_HINT, planSync, resolveBundleRoot } from '../sync.js'

const byState =
  (...states) =>
  (e) =>
    states.includes(e.state)

function fragmentLines(sync, at) {
  const lines = []
  if (sync.fragment.state !== 'current') {
    lines.push(`fragment: ${at('AGENTS.md')} is ${sync.fragment.state}`)
  }
  if (sync.claudeFragment && sync.claudeFragment.state !== 'current') {
    lines.push(`fragment: ${at('CLAUDE.md')} is ${sync.claudeFragment.state}`)
  }
  return lines
}

function driftLines(sync, at) {
  return [
    ...sync.entries
      .filter(byState('missing', 'stale', 'retired', 'unused'))
      .map((e) => `${e.state}: ${at(e.path)}`),
    ...fragmentLines(sync, at)
  ]
}

function orphanText(sync, at) {
  const orphans = sync.entries.filter(byState('orphan'))
  if (!orphans.length) return ''
  return [
    `${orphans.length} synced file(s) to delete — ${ORPHAN_HINT}.`,
    ...orphans.map((e) => `delete: ${at(e.path)}`)
  ].join('\n')
}

function bundleState(sync, where) {
  const at = (path) => (where ? `${where}/${path}` : path)
  const syncHint = where
    ? `run \`npx @aziontech/ui sync\` in ${where} (the repository root that owns the agent files)`
    : 'run `npx @aziontech/ui sync`'
  if (sync.drift) {
    const lines = driftLines(sync, at)
    const outdated = lines.length ? `out of date — ${syncHint}.\n${lines.join('\n')}` : ''
    return ['fail', [outdated, orphanText(sync, at)].filter(Boolean).join('\n')]
  }
  const modified = sync.entries.filter(byState('modified', 'unstamped-different'))
  if (modified.length) {
    return [
      'warn',
      `${modified.length} file(s) edited locally after sync stamped them (left alone) — ${syncHint} with --force to overwrite, or ignore if intentional.\n${modified
        .map((e) => `modified: ${at(e.path)}`)
        .join('\n')}`
    ]
  }
  const current = where
    ? `every agent file and the AGENTS.md fragment in ${where} are current`
    : 'every agent file and the AGENTS.md fragment are current'
  return ['ok', `${current} (${surfacesLine(sync.surfaces)})`]
}

export function bundleCheck({ projectDir, add }) {
  const bundleRoot = resolveBundleRoot(projectDir)
  const where =
    bundleRoot.kind === 'own' ? '' : relative(projectDir, bundleRoot.dir) || bundleRoot.dir
  if (bundleRoot.kind === 'source') {
    add(
      'agent files',
      'ok',
      `${where} holds the bundle sources (skills/, rules/, agents/) this app is built with — nothing to sync`
    )
    return
  }
  add('agent files', ...bundleState(planSync(bundleRoot.dir), where))
}
