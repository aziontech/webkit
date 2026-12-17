import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { GATES } from '../../scripts/run-gates.mjs'
import { isCovered, specRows, uncoveredRows } from '../../scripts/lib/spec-coverage.mjs'

const SPEC = `
## Props

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| \`maxRows\` | \`number\` | \`6\` | false | Rows. |
| \`status\` | \`'ready' | 'busy'\` | \`'ready'\` | false | State. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| \`v-model\` | \`string\` | \`''\` | \`update:modelValue\` | Text. |
| \`v-model:files\` | \`File[]\` | \`[]\` | \`update:files\` | Files. |

## Events

| Event | Payload | When |
| --- | --- | --- |
| \`voice-start\` | \`(event: MouseEvent)\` | Pressed. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| \`hint\` | — | Hint. |

## States

- \`data-status\` mirrors \`status\`; \`data-invalid\` over the limit.

## Accessibility (WCAG 2.1 AA)

- Keyboard map: \`Enter\` submits, \`Shift+Enter\` adds a line, \`Escape\` closes.
`

test('reads every row kind from the spec', () => {
  const rows = specRows(SPEC).map((row) => `${row.kind}:${row.name}`)
  assert.deepEqual(rows, [
    'prop:maxRows',
    'prop:status',
    'model:modelValue',
    'model:files',
    'event:voice-start',
    'slot:hint',
    'state:data-status',
    'state:data-invalid',
    'key:Enter',
    'key:Escape'
  ])
})

test('matches a row by its usual test spellings only', () => {
  assert.ok(isCovered({ kind: 'prop', name: 'maxRows' }, 'harness({ maxRows: 3 })'))
  assert.ok(isCovered({ kind: 'prop', name: 'maxRows' }, 'render(X, { props: { a, maxRows } })'))
  assert.ok(isCovered({ kind: 'prop', name: 'maxRows' }, '<X max-rows="3" />'))
  assert.ok(!isCovered({ kind: 'prop', name: 'maxRows' }, 'const maxRowsLimit = 3'))
  assert.ok(isCovered({ kind: 'event', name: 'voice-start' }, '{ onVoiceStart: spy }'))
  assert.ok(isCovered({ kind: 'event', name: 'voice-start' }, "emitted('voice-start')"))
  assert.ok(isCovered({ kind: 'model', name: 'files' }, "'onUpdate:files': set"))
  assert.ok(isCovered({ kind: 'slot', name: 'hint' }, 'slots: { hint: () => "x" }'))
  assert.ok(isCovered({ kind: 'state', name: 'data-invalid' }, "toHaveAttribute('data-invalid')"))
  assert.ok(isCovered({ kind: 'key', name: 'Escape' }, "keyboard('{Escape}')"))
  assert.ok(!isCovered({ kind: 'key', name: 'Escape' }, "keyboard('{Enter}')"))
  assert.ok(isCovered({ kind: 'key', name: 'Escape' }, 'describeListboxPattern(Example)'))
})

test('a bare boolean attribute in a tag covers its prop, a stray word does not', () => {
  const disabled = { kind: 'prop', name: 'disabled' }
  const showHeader = { kind: 'prop', name: 'showHeader' }
  assert.ok(isCovered(disabled, '<TagEditor disabled />'))
  assert.ok(isCovered(disabled, 'template: \'<TagEditor v-model="tags" disabled />\''))
  assert.ok(isCovered(disabled, '<TagEditor\n  v-model="tags"\n  disabled\n>'))
  assert.ok(isCovered(disabled, 'render(TagEditor, { props: { disabled: true } })'))
  assert.ok(isCovered(showHeader, '<Card show-header>'))
  assert.ok(isCovered(showHeader, '<Card :title="a > b" show-header />'))
  assert.ok(!isCovered(disabled, "it('renders the disabled state', () => {})"))
  assert.ok(!isCovered(disabled, '// <TagEditor disabled />'))
  assert.ok(!isCovered(disabled, '/* <TagEditor disabled /> */'))
  assert.ok(!isCovered(disabled, '<!-- <TagEditor disabled /> -->'))
  assert.ok(!isCovered(disabled, '<TagEditor aria-disabled />'))
  assert.ok(!isCovered(disabled, '<TagEditor data-disabled="true" />'))
  assert.ok(!isCovered(disabled, '<TagEditor title=disabled />'))
  assert.ok(!isCovered(disabled, 'expect(el.disabled).toBe(true)'))
  assert.ok(!isCovered(showHeader, '<Card show-header-actions />'))
  assert.ok(!isCovered(showHeader, "it('show header when asked')"))
})

test('names the uncovered rows of a component', () => {
  const source = "harness({ maxRows: 3, status }); keyboard('{Enter}{Escape}')"
  assert.deepEqual(uncoveredRows('x', SPEC, source), [
    'x::model:modelValue',
    'x::model:files',
    'x::event:voice-start',
    'x::slot:hint',
    'x::state:data-status',
    'x::state:data-invalid'
  ])
})

test('the gate is wired into run-gates.mjs and CI', () => {
  const gate = GATES.find((g) => g.id === 'spec-coverage')
  assert.ok(gate, 'spec-coverage gate missing')
  assert.deepEqual(gate.steps, [['node', 'scripts/check-spec-coverage.mjs']])
  const workflow = readFileSync(
    new URL('../../../../.github/workflows/governance.yml', import.meta.url),
    'utf8'
  )
  assert.match(workflow, /run check:spec-coverage/)
})

test('the exemptions carry a reason and the baseline is a sorted list', () => {
  const exempt = JSON.parse(
    readFileSync(new URL('../../scripts/spec-coverage-exempt.json', import.meta.url), 'utf8')
  )
  for (const [key, reason] of Object.entries(exempt)) {
    assert.match(key, /^[a-z0-9-]+::(prop|model|event|slot|state|key):[\w:-]+$/)
    assert.ok(typeof reason === 'string' && reason.length > 10, `${key} needs a reason`)
  }
  const baseline = JSON.parse(
    readFileSync(new URL('../../scripts/spec-coverage-baseline.json', import.meta.url), 'utf8')
  )
  assert.deepEqual(baseline, [...baseline].sort())
})
