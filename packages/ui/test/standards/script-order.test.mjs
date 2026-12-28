import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { orderScript, scriptOrderFindings } from '../../scripts/lib/script-order.mjs'

const GATE = join(dirname(fileURLToPath(import.meta.url)), '../../scripts/check-script-order.mjs')

const sfc = (...lines) =>
  [
    '<script setup lang="ts">',
    ...lines.map((line) => (line ? `  ${line}` : line)),
    '</script>',
    '',
    '<template><div /></template>',
    ''
  ].join('\n')

const ORDERED = sfc(
  "import { computed } from 'vue'",
  '',
  "defineOptions({ name: 'Chip' })",
  '',
  '/** The looks. */',
  "export type ChipVariant = 'primary' | 'secondary'",
  'interface Props { variant?: ChipVariant }',
  '',
  "const props = withDefaults(defineProps<Props>(), { variant: 'primary' })",
  '',
  'const emit = defineEmits<{ click: [event: Event] }>()',
  '',
  'const model = defineModel<string>()',
  '',
  'defineSlots<{ default(): unknown }>()',
  '',
  'const label = computed(() => props.variant)',
  '',
  'const measure = () => emit',
  '',
  'defineExpose({ measure })'
)

const MIXED = sfc(
  "import { computed } from 'vue'",
  '',
  '/** The looks. */',
  "export type ChipVariant = 'primary' | 'secondary'",
  'interface Props { variant?: ChipVariant }',
  '',
  "defineOptions({ name: 'Chip' })",
  '',
  'defineSlots<{ default(): unknown }>()',
  '',
  "const props = withDefaults(defineProps<Props>(), { variant: 'primary' })",
  '',
  'const label = computed(() => props.variant)',
  '',
  'const model = defineModel<string>()',
  '',
  'const emit = defineEmits<{ click: [event: Event] }>()',
  '',
  'defineExpose({ measure })',
  '',
  'const measure = () => emit'
)

test('a component in the fixed order has no finding and is left as it is', () => {
  assert.deepEqual(scriptOrderFindings(ORDERED), [])
  assert.equal(orderScript(ORDERED), ORDERED)
})

test('each statement that comes too late is reported at its line in the file', () => {
  assert.deepEqual(scriptOrderFindings(MIXED), [
    { line: 8, section: 'defineOptions', after: 'types' },
    { line: 12, section: 'props', after: 'slots' },
    { line: 16, section: 'models', after: 'body' },
    { line: 18, section: 'emits', after: 'body' },
    { line: 22, section: 'body', after: 'expose' }
  ])
})

test('--fix orders the sections, keeps the comments with their type and never reorders the rest', () => {
  assert.equal(orderScript(MIXED), ORDERED)
})

test('a generic component that exports a type puts its types before defineOptions', () => {
  const generic = (source) => source.replace('lang="ts"', 'lang="ts" generic="T extends string"')
  assert.deepEqual(scriptOrderFindings(generic(ORDERED)), [
    { line: 7, section: 'types', after: 'defineOptions' },
    { line: 8, section: 'types', after: 'defineOptions' }
  ])
  const fixed = orderScript(generic(ORDERED))
  assert.ok(fixed.indexOf('export type') < fixed.indexOf('defineOptions'))
  assert.deepEqual(scriptOrderFindings(fixed), [])
  const local = generic(ORDERED).replace('export type', 'type')
  assert.deepEqual(scriptOrderFindings(local), [])
})

test('a file with no script setup passes', () => {
  assert.deepEqual(scriptOrderFindings('<template><div /></template>'), [])
})

test('the gate fails on a component out of order and passes once fixed', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'script-order-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const file = join(root, 'src/components/input/chip/chip.vue')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, MIXED)
  const run = (...args) =>
    spawnSync(process.execPath, [GATE, '--root', root, ...args], { encoding: 'utf8' })
  const failed = run()
  assert.equal(failed.status, 1)
  assert.match(failed.stderr, /chip\.vue:12: defineProps comes after defineSlots/)
  assert.equal(run('--fix').status, 0)
  assert.equal(readFileSync(file, 'utf8'), ORDERED)
  assert.equal(run().status, 0)
})
