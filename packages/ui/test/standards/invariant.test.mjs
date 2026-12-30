// The standards invariant — the mechanical guarantee that "what we suggest to the AI"
// (a contributing/rules/<id>.md) and "what the pipeline blocks" (a hook/lint/ratchet) are the
// SAME set of definitions. If someone adds a rule without a gate, a gate without a rule,
// or splits the write-time and CI engines, this test fails in CI.

import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, existsSync, globSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

import { STANDARDS, STANDARDS_BY_ID } from '../../../../contributing/hooks/lib/standards.mjs'
import {
  CONTENT_CHECKS,
  STANDARD_BY_CHECK,
  MESSAGES
} from '../../../../contributing/hooks/lib/authoring-checks.mjs'
import { parseEnforcedBy } from '../../../../contributing/hooks/lib/authoring-docs-checks.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../../../..')

const ruleIds = readdirSync(join(ROOT, 'contributing/rules'))
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map((f) => f.replace(/\.md$/, ''))

// The consumer rule population that shipped skills reference in their enforced_by.
const CONSUMER_RULES_DIR = 'rules'
const consumerRuleIds = readdirSync(join(ROOT, CONSUMER_RULES_DIR))
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map((f) => f.replace(/\.md$/, ''))

const dirNames = (rel) =>
  readdirSync(join(ROOT, rel), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)

// Both skill populations: internal (contributing/skills) and consumer (skills/ at the repo root).
const SKILLS = [
  ...dirNames('contributing/skills').map((id) => ({
    id,
    path: join('contributing/skills', id, 'SKILL.md'),
    valid: new Set([...ruleIds, 'review'])
  })),
  ...dirNames('skills').map((id) => ({
    id,
    path: join('skills', id, 'SKILL.md'),
    valid: new Set([...consumerRuleIds, 'ui-verify', 'review'])
  }))
]

// Extract the raw frontmatter block so parseEnforcedBy never matches a body line.
const frontmatterOf = (content) => {
  const m = content.match(/^---\n([\s\S]*?)\n---/)
  return m ? m[1] : ''
}
const enforcedByOf = (rel) => parseEnforcedBy(frontmatterOf(readFileSync(join(ROOT, rel), 'utf-8')))

test('every rule doc is registered as a standard, and every standard has a rule doc', () => {
  const rules = new Set(ruleIds)
  const regs = new Set(STANDARDS.map((s) => s.id))
  const rulesWithNoStandard = [...rules].filter((r) => !regs.has(r))
  const standardsWithNoRule = [...regs].filter((r) => !rules.has(r))
  assert.deepEqual(
    rulesWithNoStandard,
    [],
    `rules missing from standards.mjs: ${rulesWithNoStandard}`
  )
  assert.deepEqual(standardsWithNoRule, [], `standards with no rule doc: ${standardsWithNoRule}`)
})

test('every standard is blocking — at least one enforcement surface, nothing advisory', () => {
  for (const s of STANDARDS) {
    assert.ok(
      Array.isArray(s.enforce) && s.enforce.length > 0,
      `standard "${s.id}" has no enforce[] — every standard must block (auto or mandatory review)`
    )
  }
})

test('every standard is classified general (ships to projects) or ui (internal)', () => {
  for (const s of STANDARDS) {
    assert.ok(
      s.scope === 'general' || s.scope === 'ui',
      `standard "${s.id}" has invalid scope: ${JSON.stringify(s.scope)}`
    )
  }
})

test('every enforcer reference resolves to a real hook or eslint rule', () => {
  for (const s of STANDARDS) {
    for (const e of s.enforce || []) {
      if (e.surface === 'write-time') {
        assert.ok(
          existsSync(join(ROOT, `contributing/hooks/${e.by}.mjs`)),
          `standard "${s.id}": write-time hook not found: ${e.by}`
        )
      } else if (e.surface === 'lint') {
        assert.ok(
          existsSync(join(ROOT, `packages/ui/src/eslint-plugin/rules/${e.by}.js`)),
          `standard "${s.id}": eslint rule not found: ${e.by}`
        )
      }
    }
  }
})

test('every mechanized check maps to a standard enforced write-time by validate-authoring', () => {
  const checkIds = [...CONTENT_CHECKS.map((c) => c.id), 'composable-js']
  for (const id of checkIds) {
    const standardId = STANDARD_BY_CHECK[id]
    assert.ok(standardId, `check "${id}" has no STANDARD_BY_CHECK mapping`)
    const s = STANDARDS_BY_ID[standardId]
    assert.ok(s, `check "${id}" maps to unknown standard "${standardId}"`)
    const wt = (s.enforce || []).some(
      (e) => e.surface === 'write-time' && e.by === 'validate-authoring'
    )
    assert.ok(
      wt,
      `standard "${standardId}" (check "${id}") is not enforced write-time by validate-authoring`
    )
    assert.ok(MESSAGES[id], `check "${id}" has no message`)
  }
})

test('hook, CI ratchet, and consumer lint all share the single authoring-checks engine', () => {
  const ENGINE = 'packages/ui/src/eslint-plugin/lib/authoring-checks.js'
  assert.ok(existsSync(join(ROOT, ENGINE)), 'canonical engine missing from the package')

  // write-time hook → the lib shim → the package engine
  const hook = readFileSync(join(ROOT, 'contributing/hooks/validate-authoring.mjs'), 'utf-8')
  assert.match(hook, /lib\/authoring-checks\.mjs/, 'hook does not import the shim')
  const shim = readFileSync(join(ROOT, 'contributing/hooks/lib/authoring-checks.mjs'), 'utf-8')
  assert.match(
    shim,
    /packages\/ui\/src\/eslint-plugin\/lib\/authoring-checks\.js/,
    'shim does not re-export the package engine'
  )

  // DS CI ratchet → the package engine
  const ratchet = readFileSync(join(ROOT, 'packages/ui/scripts/check-authoring.mjs'), 'utf-8')
  assert.match(ratchet, /authoring-checks\.js/, 'CI ratchet does not import the engine')

  // consumer lint rule → the package engine
  const rule = readFileSync(
    join(ROOT, 'packages/ui/src/eslint-plugin/rules/require-authoring-standards.js'),
    'utf-8'
  )
  assert.match(
    rule,
    /\.\.\/lib\/authoring-checks\.js/,
    'consumer lint rule does not import the engine'
  )
})

test('the token and spec-compliance engines are shared by hook AND ratchet', () => {
  const ratchet = readFileSync(join(ROOT, 'packages/ui/scripts/check-authoring.mjs'), 'utf-8')

  // token engine: package canonical, hook via shim, ratchet direct
  assert.ok(existsSync(join(ROOT, 'packages/ui/src/eslint-plugin/lib/token-checks.js')))
  const tokenShim = readFileSync(join(ROOT, 'contributing/hooks/lib/token-checks.mjs'), 'utf-8')
  assert.match(tokenShim, /eslint-plugin\/lib\/token-checks\.js/, 'token shim does not re-export')
  const tokenHook = readFileSync(join(ROOT, 'contributing/hooks/validate-tokens.mjs'), 'utf-8')
  assert.match(tokenHook, /lib\/token-checks\.mjs/, 'validate-tokens does not import the shim')
  assert.match(ratchet, /token-checks\.js/, 'ratchet does not import the token engine')

  // spec-compliance engine (DS-internal): hook + ratchet share lib
  assert.ok(existsSync(join(ROOT, 'contributing/hooks/lib/spec-compliance-checks.mjs')))
  const specHook = readFileSync(
    join(ROOT, 'contributing/hooks/validate-spec-compliance.mjs'),
    'utf-8'
  )
  assert.match(specHook, /lib\/spec-compliance-checks\.mjs/, 'spec hook does not use the engine')
  assert.match(ratchet, /spec-compliance-checks\.mjs/, 'ratchet does not import the spec engine')
})

test('authoring-docs hook AND ratchet share the single lib/authoring-docs-checks engine', () => {
  assert.ok(existsSync(join(ROOT, 'contributing/hooks/lib/authoring-docs-checks.mjs')))
  const hook = readFileSync(join(ROOT, 'contributing/hooks/validate-authoring-docs.mjs'), 'utf-8')
  assert.match(hook, /lib\/authoring-docs-checks\.mjs/, 'hook does not import the engine')
  const ratchet = readFileSync(join(ROOT, 'packages/ui/scripts/check-authoring-docs.mjs'), 'utf-8')
  assert.match(ratchet, /authoring-docs-checks\.mjs/, 'ratchet does not import the engine')
})

test('doc-size: the write-time hook AND the CI gate share the single lib/doc-size engine', () => {
  const hook = readFileSync(join(ROOT, 'contributing/hooks/validate-authoring-docs.mjs'), 'utf-8')
  assert.match(hook, /lib\/doc-size\.mjs/, 'hook does not import the engine')
  const gate = readFileSync(join(ROOT, 'packages/ui/scripts/check-doc-size.mjs'), 'utf-8')
  assert.match(gate, /lib\/doc-size\.mjs/, 'CI gate does not import the engine')
})

test('spec-integrity hook AND CI gate share the single lib/spec-integrity engine', () => {
  assert.ok(existsSync(join(ROOT, 'contributing/hooks/lib/spec-integrity.mjs')))
  const hook = readFileSync(join(ROOT, 'contributing/hooks/enforce-spec-exists.mjs'), 'utf-8')
  assert.match(hook, /lib\/spec-integrity\.mjs/, 'hook does not import the engine')
  const gate = readFileSync(join(ROOT, 'packages/ui/scripts/check-spec-integrity.mjs'), 'utf-8')
  assert.match(gate, /lib\/spec-integrity\.mjs/, 'CI gate does not import the engine')
})

// The skill-side invariant: a skill is guidance, so on its own it is advisory. Every skill
// (internal + consumer) declares enforced_by naming what makes it non-optional — the same
// "nothing advisory" guarantee rules already have. Presence is also caught write-time/ratchet
// by the engine; resolution (below) needs both rule populations, so it lives here.
test('every skill declares a non-empty enforced_by (guidance → gate traceability)', () => {
  const missing = SKILLS.filter((s) => enforcedByOf(s.path).length === 0).map((s) => s.id)
  assert.deepEqual(missing, [], `skills with no enforced_by: ${missing.join(', ')}`)
})

test('every enforced_by entry resolves to a rule of its population, ui-verify, or review', () => {
  const bad = []
  for (const s of SKILLS) {
    for (const e of enforcedByOf(s.path)) {
      if (!s.valid.has(e)) bad.push(`${s.id} → "${e}"`)
    }
  }
  assert.deepEqual(
    bad,
    [],
    `unresolved enforced_by entries (not a rule of the skill's population / ui-verify / review): ${bad.join(', ')}`
  )
})

// The gates that may appear as `surface: 'ci'` — a typo or a fictional enforcer here is
// exactly the failure mode that let the toolkit job no-op on a ghost package name.
const CI_ENFORCERS = new Set([
  'check-authoring',
  'commitlint',
  'branch-protection',
  'catalog-drift',
  'size-limit',
  'type-check',
  'vuejs-accessibility',
  'visual',
  'vitest',
  'check-tests',
  'check-spec-coverage',
  'check-authoring-docs',
  'check-doc-size',
  'check-docs-markdown',
  'check-complete',
  'check-size-ratchet',
  'check-spec-integrity',
  'check-api-diff',
  'check-naming',
  'package-size',
  'check-llms-size',
  'check-blocks',
  'check-maintainability',
  'check-duplication',
  'check-assertions',
  'check-reading-list',
  'check-release-note',
  'check-extension',
  'check-script-order',
  'check-slot-reading',
  'check-contracts',
  'check-sfc-type-coverage',
  'check-unused',
  'check-spelling',
  'check-workflows',
  'check-package-lint',
  'lint-quality',
  'docs-smoke'
])

test("every 'ci' enforcer is a known gate (no free-form/fictional names)", () => {
  for (const s of STANDARDS) {
    for (const e of s.enforce || []) {
      if (e.surface === 'ci') {
        assert.ok(CI_ENFORCERS.has(e.by), `standard "${s.id}": unknown ci enforcer "${e.by}"`)
      }
    }
  }
})

test('every shipped eslint rule is claimed by a standard (no orphan gates)', async () => {
  const { rules } = await import('../../src/eslint-plugin/index.js')
  const claimed = new Set()
  for (const s of STANDARDS) {
    for (const e of s.enforce || []) if (e.surface === 'lint') claimed.add(e.by)
  }
  // prefer-azion-ui-component, require-header-search, no-page-navigation-menu and the value-control
  // rules steer ADOPTION (use Azion UI instead of a foreign lib; search in an app header through
  // SearchTrigger; one navigation per level, rule azion-ui-navigation-levels; the control made for a
  // kind of value instead of a text Input, rule azion-ui-prefer-over-custom and skill azion-ui-form) —
  // deliberately not construction standards.
  const ORPHAN_OK = new Set([
    'prefer-azion-ui-component',
    'prefer-value-control',
    'require-header-search',
    'no-page-navigation-menu',
    'prefer-date-picker',
    'no-raw-id-input',
    'no-case-in-label',
    'no-schema-form-page',
    'no-tabs-in-page-header',
    'require-confirm-destructive',
    'require-tag-severity',
    'prefer-table-cell-category'
  ])
  for (const name of Object.keys(rules)) {
    assert.ok(
      claimed.has(name) || ORPHAN_OK.has(name),
      `eslint rule "${name}" is not claimed by any standard (add it to enforce[] or ORPHAN_OK)`
    )
  }
})

test('naming: hook, CI gate and consumer lint share one engine and the migrate maps', () => {
  const ENGINE = 'packages/ui/scripts/lib/naming-rules.mjs'
  assert.ok(existsSync(join(ROOT, ENGINE)), 'naming engine missing')
  const shim = readFileSync(join(ROOT, 'contributing/hooks/lib/naming-checks.mjs'), 'utf-8')
  assert.match(
    shim,
    /packages\/ui\/scripts\/lib\/naming-rules\.mjs/,
    'shim does not re-export the engine'
  )
  const hook = readFileSync(join(ROOT, 'contributing/hooks/validate-naming.mjs'), 'utf-8')
  assert.match(hook, /lib\/naming-checks\.mjs/, 'validate-naming does not import the shim')
  const gate = readFileSync(join(ROOT, 'packages/ui/scripts/check-naming.mjs'), 'utf-8')
  assert.match(gate, /lib\/naming-rules\.mjs/, 'check-naming does not run the engine')
  const gatesFile = ['scripts/gates.mjs', 'scripts/run-gates.mjs']
    .map((f) => join(ROOT, 'packages/ui', f))
    .find((f) => existsSync(f))
  assert.match(
    readFileSync(gatesFile, 'utf-8'),
    /check-naming\.mjs/,
    'no CI gate runs check-naming'
  )
  const lint = readFileSync(
    join(ROOT, 'packages/ui/src/eslint-plugin/rules/no-deprecated-name.js'),
    'utf-8'
  )
  assert.match(
    lint,
    /cli\/migrate\.js/,
    'no-deprecated-name does not read the azion-ui migrate maps'
  )
  const vocab = readFileSync(join(ROOT, ENGINE), 'utf-8')
  assert.match(vocab, /lib\/prop-vocabulary\.mjs/, 'the engine does not check the prop vocabulary')
})

test('naming: every engine rule id is documented in naming.md, and every documented id exists', async () => {
  const { RULES } = await import('../../scripts/lib/naming-rules.mjs')
  const doc = readFileSync(join(ROOT, 'contributing/rules/naming.md'), 'utf-8')
  const section = doc.split(/^## How it is checked/m)[1]?.split(/^## /m)[0] ?? ''
  const documented = new Set([...section.matchAll(/^\|\s*`([a-z0-9-]+)`/gm)].map((m) => m[1]))
  const ids = Object.keys(RULES)
  assert.deepEqual(
    ids.filter((id) => !documented.has(id)),
    [],
    'engine rules missing from naming.md § How it is checked'
  )
  assert.deepEqual(
    [...documented].filter((id) => !ids.includes(id)),
    [],
    'naming.md documents rule ids the engine does not have'
  )
})

const ALWAYS_LOADED = new Set(['README', 'git-workflow'])
const pathsOf = (text) =>
  [...frontmatterOf(text).matchAll(/^ {2}- '([^']+)'$/gm)].map(([, glob]) => glob)

test('a rule loads only for the files it covers: every rule but the index and git-workflow names paths that exist', () => {
  for (const file of readdirSync(join(ROOT, 'contributing/rules')).filter((f) =>
    f.endsWith('.md')
  )) {
    const id = file.replace(/\.md$/, '')
    const paths = pathsOf(readFileSync(join(ROOT, 'contributing/rules', file), 'utf-8'))
    if (ALWAYS_LOADED.has(id)) {
      assert.deepEqual(paths, [], `${file} loads in every session, so it names no paths`)
      continue
    }
    assert.ok(paths.length > 0, `${file} has no paths: it would load in every session`)
    for (const glob of paths) {
      const [match] = globSync(glob, {
        cwd: ROOT,
        exclude: (name) => /(^|\/)(node_modules|dist|\.git)$/.test(String(name))
      })
      assert.ok(match, `${file}: no file matches ${glob}`)
    }
  }
})
