import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  assertionsTarget,
  COMMIT_SUBJECT,
  commitMessage,
  DEFAULT_PATCH,
  demoAddCommands,
  formatTargets,
  overBudget,
  parseArgs,
  pruneBaseline,
  setMaxAssertions,
  sourcesProjects,
  statePictureCommands,
  stepsPlan,
  STEPS
} from '../../scripts/sync-base.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ROOT = resolve(PKG, '../..')

test('parseArgs reads the modes and tolerates the pnpm separator', () => {
  assert.deepEqual(parseArgs([]).opts, {
    check: false,
    patch: null,
    keep: false,
    commit: false,
    gates: true
  })
  const { opts } = parseArgs(['--', '--check', '--patch', 'out.patch', '--keep', '--no-gates'])
  assert.deepEqual(opts, {
    check: true,
    patch: 'out.patch',
    keep: true,
    commit: false,
    gates: false
  })
})

test('--patch with no file writes the default patch and implies --check', () => {
  assert.equal(parseArgs(['--patch']).opts.patch, DEFAULT_PATCH)
  assert.equal(parseArgs(['--patch', '--keep']).opts.patch, DEFAULT_PATCH)
  assert.equal(parseArgs(['--patch']).opts.check, true)
  assert.equal(parseArgs(['--patch=a.diff']).opts.patch, 'a.diff')
})

test('parseArgs rejects unknown and conflicting options', () => {
  assert.equal(parseArgs(['--bogus']).errors.length, 1)
  assert.equal(parseArgs(['--check', '--commit']).errors.length, 1)
  assert.equal(parseArgs(['--keep']).errors.length, 1)
})

test('stepsPlan keeps a fixed order and adds commit, gates and restore by mode', () => {
  const ids = STEPS.map((s) => s.id)
  assert.ok(ids.indexOf('demos') < ids.indexOf('catalog'), 'demos copies feed catalog/demos.json')
  assert.ok(ids.indexOf('catalog') < ids.indexOf('llms'), 'llms reads catalog.json')
  assert.ok(ids.indexOf('catalog') < ids.indexOf('api-snapshot'))
  assert.equal(ids.at(-1), 'format')
  assert.deepEqual(stepsPlan(parseArgs([]).opts), [...ids, 'gates'])
  assert.deepEqual(stepsPlan(parseArgs(['--commit']).opts), [...ids, 'commit', 'gates'])
  assert.deepEqual(stepsPlan(parseArgs(['--commit', '--no-gates']).opts), [...ids, 'commit'])
  assert.deepEqual(stepsPlan(parseArgs(['--check']).opts), [...ids, 'restore'])
  assert.deepEqual(stepsPlan(parseArgs(['--check', '--keep']).opts), ids)
})

test('assertionsTarget lowers, never raises', () => {
  assert.deepEqual(assertionsTarget(890, 903), { action: 'lower', value: 890 })
  assert.deepEqual(assertionsTarget(903, 903), { action: 'none', value: 903 })
  assert.deepEqual(assertionsTarget(910, 903), { action: 'fail', value: 903 })
})

test('setMaxAssertions rewrites the constant of check-assertions.mjs', () => {
  const text = readFileSync(resolve(PKG, 'scripts/check-assertions.mjs'), 'utf8')
  assert.match(setMaxAssertions(text, 12), /export const MAX_ASSERTIONS = 12\n/)
  assert.equal(setMaxAssertions('x', 1), 'x')
})

test('pruneBaseline keeps only old entries that are still open, never adds', () => {
  assert.deepEqual(pruneBaseline(['a', 'b', 'c'], ['c', 'a', 'z']), ['a', 'c'])
  assert.deepEqual(pruneBaseline(['k', 'k', 'k'], ['k']), ['k'])
  assert.deepEqual(
    pruneBaseline({ x: { lint: 3, other: 1 }, y: { lint: 2 } }, { x: { lint: 5 }, z: { lint: 1 } }),
    { x: { lint: 3 } }
  )
  assert.deepEqual(pruneBaseline({ a: 4, b: 2 }, { a: 1, b: 0 }), { a: 1 })
  assert.deepEqual(
    pruneBaseline(
      { known: { r: ['1', '2'] }, accepted: { 3: 'owner decision' } },
      { known: { r: ['2', '9'] }, accepted: {} }
    ),
    { known: { r: ['2'] }, accepted: { 3: 'owner decision' } }
  )
  assert.deepEqual(pruneBaseline({ description: 'kept' }, {}), { description: 'kept' })
  assert.deepEqual(pruneBaseline(['a'], { a: 1 }), ['a'], 'a different shape changes nothing')
})

test('demoAddCommands copies the drifted blocks again with their variants', () => {
  const manifest = {
    blocks: {
      'view/view-table': {
        files: [
          {
            path: 'src/blocks/view-table.vue',
            source: 'blocks/view/view-table/view-table.vue',
            variant: 'Default'
          },
          {
            path: 'src/blocks/view-table.sample.ts',
            source: 'blocks/view/view-table/sample.ts',
            variant: 'Data'
          },
          {
            path: 'src/blocks/view-table-empty.vue',
            source: 'blocks/view/view-table/variants/empty.vue',
            variant: 'Empty'
          }
        ]
      },
      'auth/auth-sign-in': {
        files: [
          {
            path: 'src/blocks/auth-sign-in-login.vue',
            source: 'blocks/auth/auth-sign-in/variants/login.vue',
            variant: 'Login'
          }
        ]
      },
      'state/state-error-page': {
        files: [
          {
            path: 'src/blocks/state-error-page.vue',
            source: 'blocks/state/state-error-page/state-error-page.vue',
            variant: 'Default'
          }
        ]
      }
    }
  }
  assert.deepEqual(
    demoAddCommands(manifest, [
      'src/blocks/view-table.sample.ts',
      'src/blocks/auth-sign-in-login.vue'
    ]),
    [
      ['add', 'view/view-table', '--dest', 'src/blocks', '--force'],
      ['add', 'view/view-table', '--variant', 'Empty', '--dest', 'src/blocks', '--force'],
      ['add', 'auth/auth-sign-in', '--variant', 'Login', '--dest', 'src/blocks', '--force']
    ]
  )
  assert.deepEqual(demoAddCommands(manifest, []), [])
})

test('sourcesProjects finds the app of each tracked sources file', () => {
  assert.deepEqual(
    sourcesProjects([
      'apps/demos/src/azion-ui.sources.css',
      'src/azion-ui.sources.css',
      'x/azion-ui.sources.css'
    ]),
    ['apps/demos', '.']
  )
})

test('overBudget lists the entries the size checks mark OVER', () => {
  const out = [
    '✓ button                 1.2 KB  (budget 2.5 KB)',
    '✖ table-root            49.1 KB  (budget 48 KB)  OVER',
    '✖ console      30.0 KB gzip, 90 KB raw  (budget 29 KB; 3 import(s), 40 scanned file(s))  OVER',
    '✖ no budget named foo in .size-limit.json.'
  ].join('\n')
  assert.deepEqual(overBudget(out), ['table-root', 'console'])
})

test('formatTargets keeps formatted kinds and the Markdown oxfmt checks', () => {
  assert.deepEqual(
    formatTargets(['a.mjs', 'b.png', 'ROADMAP.md', 'packages/ui/docs/x.md', 'apps/demos/a.vue']),
    ['a.mjs', 'packages/ui/docs/x.md', 'apps/demos/a.vue']
  )
})

test('commitMessage lists the steps that changed files and the entries over budget', () => {
  const msg = commitMessage(
    [
      { label: 'Catalog', changed: ['packages/ui/catalog.json'] },
      { label: 'Size', changed: [] }
    ],
    ['table-root']
  )
  assert.ok(msg.startsWith(`${COMMIT_SUBJECT}\n\n- Catalog: 1 file(s)\n`))
  assert.match(msg, /- table-root\n$/)
  assert.doesNotMatch(msg, /Size/)
})

test('the package scripts run the sync from the root and the package', () => {
  const ui = JSON.parse(readFileSync(resolve(PKG, 'package.json'), 'utf8'))
  const root = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'))
  assert.equal(ui.scripts['sync:base'], 'node scripts/sync-base.mjs')
  assert.equal(root.scripts['sync:base'], 'pnpm --filter @aziontech/ui run sync:base')
})

test('the state pictures are shot from a fresh docs build, after the pages they show', () => {
  const ids = STEPS.map((step) => step.id)
  assert.ok(ids.indexOf('state-pictures') > ids.indexOf('llms'))
  assert.deepEqual(
    statePictureCommands(false).map(([cmd, args]) => [cmd, ...args].join(' ')),
    [
      'pnpm build:docs',
      'node scripts/generate-state-pictures.mjs',
      'node scripts/generate-state-pictures.mjs --check'
    ]
  )
  assert.equal(statePictureCommands(true).length, 1)
})
