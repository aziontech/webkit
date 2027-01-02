import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  BASELINE,
  CHECKS,
  collectFindings,
  compareBaseline,
  parseSpecExamples,
  summarize
} from '../../scripts/check-complete.mjs'
import {
  BASE_SIZE_LIMITS,
  FALLBACK_BASE,
  baseBudgets,
  baseRef,
  budgetRaiseLines,
  justifies,
  limitToBytes,
  linesAfter,
  mergeOnly,
  mergeOnlyRaises,
  raisedBudgets,
  unjustified
} from '../../scripts/check-size-ratchet.mjs'
import { initialOutputs, lazyEntries } from '../../scripts/check-size.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures/complete-examples')
const fixture = (name) => readFileSync(join(FIXTURES, name), 'utf-8')

test('parseSpecExamples counts top-level bullets, skipping nested bullets, notes and comments', () => {
  assert.deepEqual(parseSpecExamples(fixture('bullets.md')), [
    'Default',
    'Sizes',
    'Form submit (type)'
  ])
})

test('parseSpecExamples reads the inline list, keeping commas inside parentheses', () => {
  assert.deepEqual(parseSpecExamples(fixture('inline.md')), ['Command', 'Irreversible', 'Resolved'])
})

test('parseSpecExamples reads table rows after the header', () => {
  assert.deepEqual(parseSpecExamples(fixture('table.md')), ['Default', 'Loading'])
})

test('parseSpecExamples returns nothing for prose or a missing section', () => {
  assert.deepEqual(parseSpecExamples(fixture('prose.md')), [])
  assert.deepEqual(parseSpecExamples(null), [])
})

const write = (root, rel, content) => {
  mkdirSync(dirname(join(root, rel)), { recursive: true })
  writeFileSync(join(root, rel), typeof content === 'string' ? content : JSON.stringify(content))
}

const spec = (name, status, examples) =>
  `---\nname: ${name}\nstatus: ${status}\n---\n\n## Purpose\n\nx\n\n## Examples\n\n${examples}\n\n## Constraints — DO NOT\n\n- x\n`

const FIXTURE_CATALOG = {
  imports: {
    button: { kind: 'component' },
    tabs: { kind: 'component' },
    'tabs-item': { kind: 'subcomponent', parent: 'tabs' },
    accordion: { kind: 'component' },
    'accordion-root': { kind: 'root', rootOf: 'accordion' },
    chart: { kind: 'component' },
    panel: { kind: 'component' }
  }
}

function fixtureRepo() {
  const root = mkdtempSync(join(tmpdir(), 'complete-'))
  const pkg = 'packages/ui'
  write(root, `${pkg}/package.json`, {
    exports: {
      './button': {
        types: './types/b.d.ts',
        default: './src/components/action/button/button.vue'
      },
      './tabs': './src/components/navigation/tabs/index.ts',
      './tabs-item': './src/components/navigation/tabs/tabs-item/tabs-item.vue',
      './accordion': './src/components/content/accordion/index.ts',
      './accordion-root': './src/components/content/accordion/accordion.vue',
      './chart': './src/components/data/chart/chart.vue',
      './panel': './src/components/overlay/panel/panel.vue'
    }
  })
  write(root, `${pkg}/.size-limit.json`, [
    { name: 'button', path: 'src/components/action/button/button.vue', limit: '2 KB' },
    { name: 'acc', path: 'src/components/content/accordion/accordion.vue', limit: '3 KB' },
    { name: 'panel-root', path: 'src/components/overlay/panel/panel.vue', limit: '3 KB' }
  ])
  write(root, '.specs/button.md', spec('button', 'implemented', '- Default\n- Types\n- Sizes'))
  write(root, '.specs/tabs.md', spec('tabs', 'implemented', '- Default'))
  write(root, '.specs/accordion.md', spec('accordion', 'implemented', '- Default'))
  write(root, '.specs/chart.md', spec('chart', 'approved', '- Default'))
  write(root, '.specs/panel.md', spec('panel', 'implemented', '- Default'))
  write(root, '.specs/ghost.md', spec('ghost', 'implemented', '- Default'))
  write(root, '.specs/future.md', spec('future', 'approved', '- Default'))
  write(root, '.specs/_template.md', spec('x', 'implemented', '- Default'))
  const group = (name, files) =>
    write(root, `${pkg}/examples/${name}/examples.json`, {
      component: name,
      examples: files.map((file) => ({ name: file, file }))
    })
  group('button', ['default.vue', 'types.vue'])
  group('tabs', ['default.vue'])
  group('accordion', ['default.vue'])
  group('chart', ['default.vue'])
  group('assets-scene', [])
  for (const name of ['button', 'accordion', 'chart']) {
    write(root, `apps/visual/baselines/examples/${name}/default--light-1280.png`, '')
  }
  return root
}

test('collectFindings reports each missing piece once, keyed by subject and check', () => {
  const root = fixtureRepo()
  try {
    const keys = [...collectFindings(root, FIXTURE_CATALOG).keys()].sort()
    assert.deepEqual(keys, [
      'button::examples-count',
      'chart::size-budget',
      'chart::spec-status',
      'examples/assets-scene::visual-baseline',
      'examples/tabs::visual-baseline',
      'ghost::export',
      'panel::examples',
      'tabs::root-export',
      'tabs::size-budget'
    ])
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('compareBaseline fails new findings and stale baseline entries alike', () => {
  const { introduced, stale } = compareBaseline(['a::x', 'c::y'], ['a::x', 'b::x'])
  assert.deepEqual(introduced, ['c::y'])
  assert.deepEqual(stale, ['b::x'])
  assert.deepEqual(compareBaseline(['a::x'], ['a::x']), { introduced: [], stale: [] })
})

test('summarize counts findings per check', () => {
  assert.deepEqual(summarize(['a::size-budget', 'b::size-budget', 'examples/c::visual-baseline']), {
    'size-budget': 2,
    'visual-baseline': 1
  })
})

test('the committed baseline is sorted and names only known checks', () => {
  const baseline = JSON.parse(readFileSync(BASELINE, 'utf-8'))
  assert.deepEqual(baseline, [...baseline].sort())
  for (const key of baseline) {
    assert.ok(CHECKS[key.slice(key.lastIndexOf('::') + 2)], `unknown check in baseline: ${key}`)
  }
})

test('limitToBytes parses B, KB and MB', () => {
  assert.equal(limitToBytes('512 B'), 512)
  assert.equal(limitToBytes('2.5 KB'), 2560)
  assert.equal(limitToBytes('1MB'), 1024 * 1024)
  assert.throws(() => limitToBytes('2 kilobytes'), /unparseable/)
})

test('raisedBudgets flags only a raised limit, not a lowered, unchanged or new one', () => {
  const base = [
    { name: 'a', limit: '2 KB' },
    { name: 'b', limit: '2 KB' },
    { name: 'c', limit: '2 KB' },
    { name: 'gone', limit: '1 KB' }
  ]
  const head = [
    { name: 'a', limit: '2.5 KB' },
    { name: 'b', limit: '1 KB' },
    { name: 'c', limit: '2048 B' },
    { name: 'new', limit: '90 KB' }
  ]
  assert.deepEqual(raisedBudgets(base, head), [{ name: 'a', from: '2 KB', to: '2.5 KB' }])
})

test('raisedBudgets keys entries by measured path, so a renamed entry is compared with its own path', () => {
  const base = [
    { name: 'shell', path: 'src/shell.vue', limit: '66 KB' },
    { name: 'other', path: 'src/index.ts', limit: '10 KB' }
  ]
  const head = [
    { name: 'shell-root', path: 'src/shell.vue', limit: '66 KB' },
    { name: 'shell', path: 'src/index.ts', limit: '72 KB' }
  ]
  assert.deepEqual(raisedBudgets(base, head), [{ name: 'shell', from: '10 KB', to: '72 KB' }])
})

test('raisedBudgets treats a switch to entryOnly as a raise, even at the same limit', () => {
  const base = [
    { name: 'tabs', path: 'src/tabs.vue', limit: '12 KB' },
    { name: 'table', path: 'src/table.vue', limit: '40 KB', entryOnly: true }
  ]
  const head = [
    { name: 'tabs', path: 'src/tabs.vue', limit: '12 KB', entryOnly: true },
    { name: 'table', path: 'src/table.vue', limit: '40 KB', entryOnly: true }
  ]
  assert.deepEqual(raisedBudgets(base, head), [
    { name: 'tabs', from: '12 KB', to: '12 KB (entryOnly: lazy chunks no longer counted)' }
  ])
  assert.deepEqual(raisedBudgets(head, base), [])
})

test('initialOutputs counts the entry and every chunk it imports statically, not lazy chunks', () => {
  const chunk = (fileName, extra) => ({ type: 'chunk', fileName, imports: [], ...extra })
  const outputs = [
    chunk('entry.js', { isEntry: true, imports: ['shared.js'], dynamicImports: ['lazy.js'] }),
    chunk('shared.js', { imports: ['deep.js'] }),
    chunk('deep.js'),
    chunk('lazy.js', { imports: ['shared.js', 'lazy-only.js'] }),
    chunk('lazy-only.js')
  ]
  assert.deepEqual(
    initialOutputs(outputs).map((o) => o.fileName),
    ['entry.js', 'shared.js', 'deep.js']
  )
})

test('lazyEntries lists each chunk an entryOnly build excludes with what it would load', () => {
  const chunk = (fileName, extra) => ({ type: 'chunk', fileName, imports: [], ...extra })
  const outputs = [
    chunk('entry.js', { isEntry: true, imports: ['shared.js'], dynamicImports: ['scene.js'] }),
    chunk('shared.js', { dynamicImports: ['registry.js'] }),
    chunk('scene.js', { imports: ['shared.js', 'scene-data.js'] }),
    chunk('scene-data.js'),
    chunk('registry.js', { dynamicImports: ['drawing.js'] }),
    chunk('drawing.js')
  ]
  const lazy = lazyEntries(outputs, initialOutputs(outputs))
  assert.deepEqual(
    lazy.map((l) => [l.fileName, l.outputs.map((o) => o.fileName)]),
    [
      ['scene.js', ['scene.js', 'scene-data.js']],
      ['registry.js', ['registry.js']]
    ]
  )
})

test('budgetRaiseLines keeps only lines starting Budget-raise: with a reason', () => {
  assert.deepEqual(
    budgetRaiseLines(
      'Summary\r\n  Budget-raise: a 1 KB → 2 KB: why\nBudget-raise:\nNo Budget-raise: x'
    ),
    ['Budget-raise: a 1 KB → 2 KB: why']
  )
  assert.deepEqual(budgetRaiseLines(undefined), [])
})

test('a raise needs its own line naming the entry and its new limit', () => {
  const raise = { name: 'table-root', from: '1.95 KB', to: '2.3 KB' }
  assert.equal(justifies('Budget-raise: table-root 1.95 KB → 2.3 KB: why', raise), true)
  assert.equal(justifies('Budget-raise: table-root 1.95 → 2.3 KB (measured 2.2 KB)', raise), true)
  assert.equal(justifies('Budget-raise: table-root 1.95 KB -> 2.3 KB', raise), true)
  assert.equal(justifies('Budget-raise: table-root 1.9 KB → 1.95 KB', raise), false)
  assert.equal(justifies('Budget-raise: table-root-extra 1.95 KB → 2.3 KB', raise), false)
  assert.equal(justifies('Budget-raise: the chart gained a brush', raise), false)
  const other = { name: 'data-grid', from: '10.5 KB', to: '11.15 KB' }
  assert.deepEqual(unjustified([raise, other], 'Budget-raise: table-root 1.95 KB → 2.3 KB'), [
    other
  ])
  assert.deepEqual(
    unjustified(
      [raise, other],
      'Budget-raise: table-root 1.95 KB → 2.3 KB',
      'Budget-raise: data-grid 10.5 KB → 11.15 KB'
    ),
    []
  )
})

test('every raise in the 8e86a5b59 to e106f1a04 push has its line in size-budgets-v6.md', () => {
  const record = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../../docs/reviews/size-budgets-v6.md'),
    'utf-8'
  )
  for (const [name, from, limit] of [
    ['table-root', '1.95 KB', '2.3 KB'],
    ['data-table', '57.05 KB', '57.45 KB'],
    ['flow-diagram-root', '19.3 KB', '19.75 KB'],
    ['listing-index-section', '40.2 KB', '40.55 KB']
  ]) {
    assert.deepEqual(unjustified([{ name, from, to: limit }], record), [], name)
  }
})

test('a new raise whose only reason is a merge fails; an old one or a named feature passes', () => {
  const merge =
    "Budget-raise: sources 2.9 KB → 14.6 KB (measured 14.5 KB): merging the two lanes adds both sides' growth; each fit its own budget."
  const feature =
    'Budget-raise: sources 2.9 KB → 14.6 KB (measured 14.5 KB): the Sources list lazy-loads its menu and gains a link hint (merge of lane A and lane B).'
  assert.equal(mergeOnly(merge), true)
  assert.equal(mergeOnly(feature), false)
  assert.equal(
    mergeOnly(
      'Budget-raise: a 1 KB → 2 KB: the audit-5 lanes landed together, so the merge adds both'
    ),
    true
  )
  const raise = { name: 'sources', from: '2.9 KB', to: '14.6 KB' }
  assert.deepEqual(mergeOnlyRaises([raise], [merge], merge), [raise])
  assert.deepEqual(mergeOnlyRaises([raise], [], merge), [])
  assert.deepEqual(mergeOnlyRaises([raise], [merge], merge, feature), [])
  assert.deepEqual(linesAfter(`${merge}\n\n## Raises after audit 6\n\n${feature}\n`), [feature])
  assert.deepEqual(linesAfter(merge), [])
})

test('baseBudgets falls back to the packages/webkit budgets at a pre-rename base', () => {
  assert.deepEqual(BASE_SIZE_LIMITS, [
    'packages/ui/.size-limit.json',
    'packages/webkit/.size-limit.json'
  ])
  const old = [{ name: 'button', path: 'src/components/actions/button/button.vue', limit: '2 KB' }]
  const files = { 'packages/webkit/.size-limit.json': JSON.stringify(old) }
  assert.deepEqual(
    baseBudgets((path) => files[path] ?? null),
    { path: 'packages/webkit/.size-limit.json', entries: old }
  )
  files['packages/ui/.size-limit.json'] = '[]'
  assert.equal(baseBudgets((path) => files[path] ?? null).path, 'packages/ui/.size-limit.json')
  assert.equal(
    baseBudgets(() => null),
    null
  )
})

test('raisedBudgets matches a moved entry by name when its path changed', () => {
  const before = [
    { name: 'button', path: 'src/components/actions/button/button.vue', limit: '2 KB' }
  ]
  const after = [{ name: 'button', path: 'src/components/action/button/button.vue', limit: '3 KB' }]
  assert.deepEqual(raisedBudgets(before, after), [{ name: 'button', from: '2 KB', to: '3 KB' }])
  const renamed = [{ name: 'push-button', path: before[0].path, limit: '3 KB' }]
  assert.deepEqual(raisedBudgets(before, renamed), [
    { name: 'push-button', from: '2 KB', to: '3 KB' }
  ])
  const fresh = [{ name: 'chip', path: 'src/components/input/chip/chip.vue', limit: '9 KB' }]
  assert.deepEqual(raisedBudgets(before, fresh), [])
})

test('baseRef uses the PR base, the pushed-over commit on a push, and falls back locally', () => {
  assert.deepEqual(baseRef({ GITHUB_BASE_REF: 'main', GITHUB_ACTIONS: 'true' }), {
    ref: 'origin/main'
  })
  const before = 'a'.repeat(40)
  assert.deepEqual(baseRef({ GITHUB_ACTIONS: 'true', PUSH_BEFORE_SHA: before }), { ref: before })
  const pull = { GITHUB_BASE_REF: 'main', GITHUB_ACTIONS: 'true', PUSH_BEFORE_SHA: before }
  assert.deepEqual(baseRef({ ...pull, GATES_PROFILE: 'integration' }), { ref: before })
  assert.deepEqual(baseRef({ ...pull, GATES_PROFILE: 'branch' }), { ref: 'origin/main' })
  assert.ok(baseRef({ GITHUB_ACTIONS: 'true' }).skip)
  assert.ok(baseRef({ GITHUB_ACTIONS: 'true', PUSH_BEFORE_SHA: '' }).skip)
  assert.ok(baseRef({ GITHUB_ACTIONS: 'true', PUSH_BEFORE_SHA: '0'.repeat(40) }).skip)
  assert.deepEqual(
    baseRef({}, () => null),
    { ref: 'origin/main' }
  )
  assert.deepEqual(
    baseRef({}, () => ({ ref: 'origin/feat/webkit-ai-ready' })),
    {
      ref: 'origin/feat/webkit-ai-ready'
    }
  )
  assert.equal(FALLBACK_BASE, 'origin/main')
})

test('governance.yml hands the pushed-over commit to the size ratchet', () => {
  const workflow = readFileSync(
    new URL('../../../../.github/workflows/governance.yml', import.meta.url),
    'utf8'
  )
  const step = workflow.split('run check:size-ratchet')[1].split('- name:')[0]
  assert.match(step, /PUSH_BEFORE_SHA: \$\{\{ github\.event\.before \}\}/)
})
