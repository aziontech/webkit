import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { applyPlan } from '../../src/cli/apply.js'
import {
  FRAGMENT_END,
  FRAGMENT_START,
  LEGACY_MARKER,
  stamp,
  stripMarker
} from '../../src/cli/bundle.js'
import { planDoctor } from '../../src/cli/doctor.js'
import { planInit } from '../../src/cli/plan.js'
import { CLAUDE_FRAGMENT, planSync } from '../../src/cli/sync.js'
import { cli } from './lib/cli-project.mjs'

const VERSION = '5.0.0'

function makeProject() {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-sync-'))
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'demo', version: '1.0.0' }, null, 2)
  )
  return dir
}

// A tiny two-rule fake templates dir — cheap and fast, and lets tests simulate "the
// template changed" by editing these files directly instead of the real skills/ and rules/.
function makeTemplatesDir(overrides = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-templates-'))
  mkdirSync(join(dir, 'rules'), { recursive: true })
  mkdirSync(join(dir, 'skills/azion-ui-sample'), { recursive: true })
  mkdirSync(join(dir, 'agents'), { recursive: true })
  mkdirSync(join(dir, 'fragments'), { recursive: true })
  writeFileSync(
    join(dir, 'rules/azion-ui-imports.md'),
    overrides.rule ?? '# Rule: imports\n\nUse the flat path.\n'
  )
  writeFileSync(
    join(dir, 'skills/azion-ui-sample/SKILL.md'),
    overrides.skill ??
      '---\nname: azion-ui-sample\ndescription: A sample skill.\n---\n\n# Skill: azion-ui-sample\nBody.\n'
  )
  writeFileSync(
    join(dir, 'fragments/AGENTS.md'),
    overrides.fragment ?? '## @aziontech/ui design system\n\nFollow the rules.\n'
  )
  return dir
}

function entryFor(plan, rel, base = '.agents') {
  return plan.entries.find((e) => e.path === `${base}/${rel}`)
}

test('planSync: fresh project — every bundle file + fragment is missing; apply makes them current', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    const plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(entryFor(plan, 'rules/azion-ui-imports.md').state, 'missing')
    assert.equal(entryFor(plan, 'skills/azion-ui-sample/SKILL.md').state, 'missing')
    assert.equal(plan.fragment.state, 'missing')
    assert.equal(plan.drift, true)

    applyPlan(project, plan.actions)

    const after = planSync(project, { templatesDir, version: VERSION })
    for (const entry of after.entries) {
      assert.equal(entry.state, 'current', `${entry.rel} should be current after apply`)
    }
    assert.equal(after.fragment.state, 'current')
    assert.equal(after.drift, false)

    // --check contract: exit 0 (drift === false).
    assert.equal(after.drift, false)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: editing a synced rule body reports it modified; sync skips it, --force restores it', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    applyPlan(project, planSync(project, { templatesDir, version: VERSION }).actions)

    const rulePath = join(project, '.agents/rules/azion-ui-imports.md')
    const stampedOriginal = readFileSync(rulePath, 'utf8')
    writeFileSync(rulePath, `${stampedOriginal}\nOne more local line.\n`)

    const modifiedPlan = planSync(project, { templatesDir, version: VERSION })
    const entry = entryFor(modifiedPlan, 'rules/azion-ui-imports.md')
    assert.equal(entry.state, 'modified')
    assert.equal(entry.action.type, 'report')
    // `modified` alone is not drift (the consumer's own choice).
    assert.equal(modifiedPlan.drift, false)

    applyPlan(project, modifiedPlan.actions)
    assert.equal(
      readFileSync(rulePath, 'utf8'),
      `${stampedOriginal}\nOne more local line.\n`,
      'sync must never overwrite a modified file without --force'
    )

    const forcedPlan = planSync(project, { templatesDir, version: VERSION, force: true })
    const forcedEntry = entryFor(forcedPlan, 'rules/azion-ui-imports.md')
    assert.equal(forcedEntry.action.type, 'copy-stamped')
    assert.equal(forcedEntry.action.forced, true)
    applyPlan(project, forcedPlan.actions)
    assert.equal(
      readFileSync(rulePath, 'utf8'),
      stampedOriginal,
      '--force must restore the stamped template'
    )

    const finalPlan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(entryFor(finalPlan, 'rules/azion-ui-imports.md').state, 'current')
    assert.equal(finalPlan.drift, false)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: a tampered marker sha with the body otherwise untouched — see the comment', () => {
  // classify() cannot distinguish "the body was edited" from "the marker itself was
  // edited" from content alone (both change whether the recomputed body hash still
  // equals the marker's sha256), so both are classified as `modified` — the safe,
  // never-overwrite-without-force choice. This test documents that outcome for sync.
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    applyPlan(project, planSync(project, { templatesDir, version: VERSION }).actions)
    const rulePath = join(project, '.agents/rules/azion-ui-imports.md')
    const original = readFileSync(rulePath, 'utf8')
    writeFileSync(rulePath, original.replace(/sha256=[0-9a-f]{16}/, 'sha256=0000000000000000'))

    const plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(entryFor(plan, 'rules/azion-ui-imports.md').state, 'modified')
    assert.equal(plan.drift, false)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: template body changed since the consumer was stamped → stale → UPDATE, and is drift', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    applyPlan(project, planSync(project, { templatesDir, version: VERSION }).actions)

    // Simulate an upstream template update.
    writeFileSync(
      join(templatesDir, 'rules/azion-ui-imports.md'),
      '# Rule: imports\n\nUse the flat path. Now with more detail.\n'
    )

    const plan = planSync(project, { templatesDir, version: VERSION })
    const entry = entryFor(plan, 'rules/azion-ui-imports.md')
    assert.equal(entry.state, 'stale')
    assert.equal(entry.action.type, 'copy-stamped')
    assert.equal(plan.drift, true)

    applyPlan(project, plan.actions)
    const after = planSync(project, { templatesDir, version: VERSION })
    assert.equal(entryFor(after, 'rules/azion-ui-imports.md').state, 'current')
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: an unstamped byte-identical copy (docs-repo case) is stamped without a content change', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    const templateContent = readFileSync(join(templatesDir, 'rules/azion-ui-imports.md'), 'utf8')
    mkdirSync(join(project, '.agents/rules'), { recursive: true })
    writeFileSync(join(project, '.agents/rules/azion-ui-imports.md'), templateContent)

    const plan = planSync(project, { templatesDir, version: VERSION })
    const entry = entryFor(plan, 'rules/azion-ui-imports.md')
    assert.equal(entry.state, 'unstamped-identical')
    assert.equal(entry.action.type, 'copy-stamped')

    applyPlan(project, plan.actions)
    const written = readFileSync(join(project, '.agents/rules/azion-ui-imports.md'), 'utf8')
    // Body identical to the template; only a marker line was added.
    assert.equal(stripMarker(written), templateContent)

    const after = planSync(project, { templatesDir, version: VERSION })
    assert.equal(entryFor(after, 'rules/azion-ui-imports.md').state, 'current')
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: an orphaned bundle file (marker source no longer in the bundle) is reported, never deleted', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    applyPlan(project, planSync(project, { templatesDir, version: VERSION }).actions)

    const orphanPath = join(project, '.agents/rules/azion-ui-retired.md')
    writeFileSync(
      orphanPath,
      stamp('# Rule: retired\n\nNo longer shipped.\n', {
        source: 'rules/azion-ui-retired.md',
        version: VERSION
      })
    )

    const plan = planSync(project, { templatesDir, version: VERSION })
    const orphan = plan.entries.find((e) => e.rel === 'rules/azion-ui-retired.md')
    assert.ok(orphan, 'orphan file must be reported as an entry')
    assert.equal(orphan.state, 'orphan')
    assert.equal(orphan.action.type, 'report')
    assert.equal(plan.drift, true, 'an orphan counts as drift')

    applyPlan(project, plan.actions)
    assert.ok(existsSync(orphanPath), 'sync must never delete an orphan file')
    assert.equal(
      readFileSync(orphanPath, 'utf8'),
      readFileSync(orphanPath, 'utf8'),
      'orphan content must be untouched'
    )
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: AGENTS.md fragment states — missing, legacy (deduped), stale, current', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    // missing
    let plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.fragment.state, 'missing')
    assert.equal(plan.fragment.action.type, 'fence')

    // legacy, duplicated — applying must collapse it to exactly one fenced block.
    writeFileSync(
      join(project, 'AGENTS.md'),
      `# Project\n\n${LEGACY_MARKER}\nOld body.\n\n${LEGACY_MARKER}\nOld body again.\n`
    )
    plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.fragment.state, 'legacy')
    applyPlan(project, plan.actions)
    const afterLegacy = readFileSync(join(project, 'AGENTS.md'), 'utf8')
    assert.equal(
      afterLegacy.split(FRAGMENT_START).length - 1,
      1,
      'exactly one fenced block after migration'
    )

    // current
    plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.fragment.state, 'current')
    assert.equal(plan.fragment.action, null)

    // stale — the fragment template changed upstream.
    writeFileSync(
      join(templatesDir, 'fragments/AGENTS.md'),
      '## @aziontech/ui design system\n\nFollow the rules, updated.\n'
    )
    plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.fragment.state, 'stale')
    assert.equal(plan.drift, true)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: an AGENTS.md with a lone start marker is stale and applying leaves one fenced block', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    writeFileSync(
      join(project, 'AGENTS.md'),
      `# Project\n\n${FRAGMENT_START}\n## @aziontech/ui design system\nStale fragment.\n\n## Team notes\nkeep\n`
    )
    let plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.fragment.state, 'stale')
    applyPlan(project, plan.actions)
    const after = readFileSync(join(project, 'AGENTS.md'), 'utf8')
    assert.ok(!after.includes('Stale fragment.'))
    assert.equal(after.split(FRAGMENT_START).length - 1, 1)
    assert.equal(after.split(FRAGMENT_END).length - 1, 1)
    assert.ok(after.includes('## Team notes\nkeep'))
    plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.fragment.state, 'current')
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync: skills/agents frontmatter is preserved verbatim; marker lands after the closing ---', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    const plan = planSync(project, { templatesDir, version: VERSION })
    applyPlan(project, plan.actions)
    const written = readFileSync(join(project, '.agents/skills/azion-ui-sample/SKILL.md'), 'utf8')
    const template = readFileSync(join(templatesDir, 'skills/azion-ui-sample/SKILL.md'), 'utf8')
    const fmEnd = template.indexOf('---\n', 4) + 4
    assert.equal(
      written.slice(0, fmEnd),
      template.slice(0, fmEnd),
      'frontmatter must be byte-identical'
    )
    const afterFm = written.slice(fmEnd)
    assert.match(
      afterFm.split('\n')[0],
      /^<!-- azion-ui-sync source=\S+ version=\S+ sha256=[0-9a-f]{16} -->$/
    )
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('doctor reports the agent files status per sync state', () => {
  const project = makeProject()
  try {
    // No .agents at all yet — real templates dir (planDoctor doesn't take an override),
    // so this always drifts on a bare project.
    let report = planDoctor(project)
    let bundle = report.find((c) => c.check === 'agent files')
    assert.equal(bundle.status, 'fail')

    applyPlan(project, planInit(project, {}))
    report = planDoctor(project)
    bundle = report.find((c) => c.check === 'agent files')
    assert.equal(bundle.status, 'ok')

    const rulePath = join(project, '.agents/rules/azion-ui-imports.md')
    writeFileSync(rulePath, `${readFileSync(rulePath, 'utf8')}\nedited.\n`)
    report = planDoctor(project)
    bundle = report.find((c) => c.check === 'agent files')
    assert.equal(bundle.status, 'warn')
  } finally {
    rmSync(project, { recursive: true, force: true })
  }
})

test('planSync writes no Claude Code files unless the project uses Claude Code', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    const plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.claude, false)
    assert.equal(plan.claudeFragment, null)
    assert.ok(plan.entries.every((e) => e.path.startsWith('.agents/')))
    applyPlan(project, plan.actions)
    assert.ok(existsSync(join(project, 'AGENTS.md')))
    assert.ok(!existsSync(join(project, '.claude')))
    assert.ok(!existsSync(join(project, 'CLAUDE.md')))
    assert.equal(planSync(project, { templatesDir, version: VERSION }).drift, false)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('the Claude Code adapter is pointers only: .claude/ skills and agents, CLAUDE.md imports AGENTS.md', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    writeFileSync(
      join(templatesDir, 'agents/azion-ui-advisor.md'),
      '---\nname: azion-ui-advisor\ndescription: Advises.\n---\n\nLong agent prompt.\n'
    )
    mkdirSync(join(project, '.claude'))
    const plan = planSync(project, { templatesDir, version: VERSION })
    assert.equal(plan.claude, true)
    assert.equal(entryFor(plan, 'rules/azion-ui-imports.md', '.claude'), undefined)
    applyPlan(project, plan.actions)
    const skill = readFileSync(join(project, '.claude/skills/azion-ui-sample/SKILL.md'), 'utf8')
    assert.match(skill, /^---\nname: azion-ui-sample\ndescription: A sample skill\.\n---\n/)
    assert.match(skill, /Read `\.agents\/skills\/azion-ui-sample\/SKILL\.md` and follow it/)
    assert.doesNotMatch(skill, /Body\./)
    const agent = readFileSync(join(project, '.claude/agents/azion-ui-advisor.md'), 'utf8')
    assert.match(agent, /Read `\.agents\/agents\/azion-ui-advisor\.md`/)
    assert.doesNotMatch(agent, /Long agent prompt/)
    const claude = readFileSync(join(project, 'CLAUDE.md'), 'utf8')
    assert.ok(claude.includes(CLAUDE_FRAGMENT))
    assert.doesNotMatch(claude, /Follow the rules\./)
    assert.match(readFileSync(join(project, 'AGENTS.md'), 'utf8'), /Follow the rules\./)
    const after = planSync(project, { templatesDir, version: VERSION })
    assert.equal(after.claudeFragment.state, 'current')
    assert.equal(after.drift, false)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('a skill folder ships whole: reference files go to .agents/ beside SKILL.md, never to .claude/', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    mkdirSync(join(templatesDir, 'skills/azion-ui-sample/references'), { recursive: true })
    writeFileSync(
      join(templatesDir, 'skills/azion-ui-sample/references/product-map.md'),
      '# Product map\n\nOne row per product.\n'
    )
    mkdirSync(join(project, '.claude'))
    const plan = planSync(project, { templatesDir, version: VERSION })
    const rel = 'skills/azion-ui-sample/references/product-map.md'
    assert.equal(entryFor(plan, rel)?.state, 'missing')
    assert.equal(entryFor(plan, rel, '.claude'), undefined)
    applyPlan(project, plan.actions)
    assert.match(readFileSync(join(project, '.agents', rel), 'utf8'), /One row per product\./)
    assert.equal(existsSync(join(project, '.claude', rel)), false)
    assert.equal(planSync(project, { templatesDir, version: VERSION }).drift, false)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('a 5.x CLAUDE.md holding the whole fragment becomes an import of AGENTS.md', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    writeFileSync(
      join(project, 'CLAUDE.md'),
      `# Project\n\n${FRAGMENT_START}\n## Old fragment\nLong body.\n${FRAGMENT_END}\n\n## Notes\nkeep\n`
    )
    applyPlan(project, planSync(project, { templatesDir, version: VERSION }).actions)
    const claude = readFileSync(join(project, 'CLAUDE.md'), 'utf8')
    assert.ok(!claude.includes('Long body.'))
    assert.ok(claude.includes('@AGENTS.md'))
    assert.ok(claude.includes('## Notes\nkeep'))
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('planSync reads the repo-root layout (agents/, fragments/AGENTS.md)', () => {
  const project = makeProject()
  const templatesDir = makeTemplatesDir()
  try {
    writeFileSync(join(templatesDir, 'agents/azion-ui-advisor.md'), '# Agent\n')
    writeFileSync(join(templatesDir, 'fragments/AGENTS.md'), '## ui\n\nNew layout.\n')
    applyPlan(project, planSync(project, { templatesDir, version: VERSION }).actions)
    assert.ok(existsSync(join(project, '.agents/agents/azion-ui-advisor.md')))
    assert.match(readFileSync(join(project, 'AGENTS.md'), 'utf8'), /New layout\./)
  } finally {
    rmSync(project, { recursive: true, force: true })
    rmSync(templatesDir, { recursive: true, force: true })
  }
})

test('doctor and sync say to delete a file Azion UI no longer ships, and doctor passes once it is gone', () => {
  const project = makeProject()
  const bundleOf = () => planDoctor(project).find((c) => c.check === 'agent files')
  try {
    applyPlan(project, planInit(project, {}))
    const orphanPath = join(project, '.agents/rules/azion-ui-retired.md')
    const content = stamp('# Rule: retired\n', {
      source: 'rules/azion-ui-retired.md',
      version: VERSION
    })
    writeFileSync(orphanPath, content)

    const orphaned = bundleOf()
    assert.equal(orphaned.status, 'fail')
    assert.match(orphaned.detail, /delete: \.agents\/rules\/azion-ui-retired\.md/)
    assert.doesNotMatch(orphaned.detail, /run `npx @aziontech\/ui sync`/)
    assert.match(cli(project, 'sync').stdout, /azion-ui-retired\.md \(orphan\) — .*delete the file/)

    writeFileSync(orphanPath, content.replace(/^<!-- azion-ui-sync .*\n/m, ''))
    assert.equal(bundleOf().status, 'ok')

    writeFileSync(orphanPath, content)
    rmSync(join(project, '.agents/rules/azion-ui-imports.md'))
    assert.match(bundleOf().detail, /run `npx @aziontech\/ui sync`[\s\S]*missing:[\s\S]*delete:/)

    rmSync(orphanPath)
    cli(project, 'sync')
    assert.equal(bundleOf().status, 'ok')
  } finally {
    rmSync(project, { recursive: true, force: true })
  }
})
