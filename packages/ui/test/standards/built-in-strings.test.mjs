import assert from 'node:assert/strict'
import test from 'node:test'

import {
  appliesToBuiltInStrings,
  scanBuiltInStrings
} from '../../src/eslint-plugin/lib/built-in-strings.js'

const sfc = (script, template) =>
  `<script setup lang="ts">\n${script}\n</script>\n\n<template>\n${template}\n</template>\n`

test('applies to component SFCs only', () => {
  assert.equal(appliesToBuiltInStrings('packages/ui/src/components/data/x/x.vue'), true)
  assert.equal(appliesToBuiltInStrings('packages/ui/blocks/a/b.vue'), false)
  assert.equal(appliesToBuiltInStrings('packages/ui/src/components/data/x/x.ts'), false)
})

test('flags literal UI attributes and English prop defaults', () => {
  const found = scanBuiltInStrings(
    sfc(
      "  const props = withDefaults(defineProps<Props>(), {\n    ariaLabel: 'Close',\n    kind: 'primary'\n  })",
      '  <button aria-label="Close" title="Remove item" />\n  <Input placeholder="Search" />\n  <IconButton ariaLabel="Refresh" copied-label="Link copied" />'
    )
  )
  assert.deepEqual(found.sort(), [
    'hardcoded-default-string',
    'hardcoded-ui-string',
    'hardcoded-ui-string',
    'hardcoded-ui-string',
    'hardcoded-ui-string',
    'hardcoded-ui-string'
  ])
})

test('passes catalog reads, bound props, empty defaults, brand names and non-text attributes', () => {
  const found = scanBuiltInStrings(
    sfc(
      "  const props = withDefaults(defineProps<Props>(), {\n    ariaLabel: '',\n    size: 'medium'\n  })",
      '  <button :aria-label="ariaLabel || t(\'dialog.close\')" kind="outlined" icon="az az-x" />\n  <a aria-label="Azion" />\n  <Input placeholder="00:00" />'
    )
  )
  assert.deepEqual(found, [])
})

const MOCKUP = 'packages/ui/src/components/content/console-mockup'
const VISUAL = 'packages/ui/src/assets/visuals/x-fragment.vue'

test('the console mock-up check covers its SFCs, its lib modules and the visuals, never sample files or tests', () => {
  assert.equal(appliesToBuiltInStrings(VISUAL), true)
  assert.equal(appliesToBuiltInStrings(`${MOCKUP}/lib/deployment-steps.ts`), true)
  assert.equal(appliesToBuiltInStrings(`${MOCKUP}/lib/sample-values.ts`), false)
  assert.equal(appliesToBuiltInStrings(`${MOCKUP}/console-mockup.test.ts`), false)
  assert.equal(appliesToBuiltInStrings('packages/ui/src/components/data/x/lib/rows.ts'), false)
})

test('flags console mock-up element text, value attributes and script strings', () => {
  const found = scanBuiltInStrings(
    sfc(
      "  const ROWS = [{ name: 'storefront-prod', status: 'Deployed' }]\n  const hint = `Copy ${name}`",
      '  <h3>Recent workloads</h3>\n  <MockupSelect value="Run Function" />\n  <Tag :label="frame.open ? \'Live\' : \'Paused\'" />'
    ),
    VISUAL
  )
  assert.deepEqual(found.sort(), [
    'hardcoded-element-text',
    'hardcoded-element-text',
    'hardcoded-script-string',
    'hardcoded-script-string',
    'hardcoded-script-string',
    'hardcoded-script-string'
  ])
  assert.deepEqual(
    scanBuiltInStrings(
      "export const LABELS = { build: 'Build started' }\n",
      `${MOCKUP}/lib/steps.ts`
    ),
    ['hardcoded-script-string']
  )
})

test('passes catalog reads, code, translate="no", class strings, data values and developer messages', () => {
  const found = scanBuiltInStrings(
    sfc(
      [
        "  import Tag from '../tag/tag.vue'",
        "  const ROWS = computed(() => [{ name: 'storefront-prod', status: t('consoleMockup.deployed') }])",
        "  const RING = 'inline-flex rounded-(--shape-button) ring-(--ring-color) data-pressed:ring-2'",
        "  const ICON = 'az az-chevron-right'",
        "  const HOST = 'https://shop.example.com/checkout'",
        "  if (!ROWS) throw new Error('Rows are missing from the fragment')",
        "  console.warn('The fragment has no rows yet')"
      ].join('\n'),
      [
        "  <h3>{{ t('consoleMockup.recentWorkloads') }}</h3>",
        '  <code>npm run build</code>',
        '  <pre>Build finished in 18s</pre>',
        '  <span translate="no">Hello World</span>',
        '  <Select model-value="storefront-prod" />',
        '  <span>Azion</span>'
      ].join('\n')
    ),
    VISUAL
  )
  assert.deepEqual(found, [])
})

test('flags a tooltip content attribute, a sentence with a bare @ and a label with a unit in parentheses', () => {
  const found = scanBuiltInStrings(
    sfc(
      '',
      [
        '  <Hint content="Every request whose User-Agent header matches this expression belongs to the group." />',
        '  <FieldDescription>Use @ to create a record for the root domain.</FieldDescription>',
        '  <FieldLabel for="ttl">TTL (seconds)</FieldLabel>'
      ].join('\n')
    ),
    VISUAL
  )
  assert.deepEqual(found, [
    'hardcoded-element-text',
    'hardcoded-element-text',
    'hardcoded-element-text'
  ])
})

test('passes an e-mail address, a hash in parentheses and a bound tooltip', () => {
  const found = scanBuiltInStrings(
    sfc(
      '',
      [
        '  <Hint :content="t(\'consoleMockup.rootRecordHint\')" />',
        '  <span>jane.doe@example.com</span>',
        '  <span>2 (SHA-256)</span>'
      ].join('\n')
    ),
    VISUAL
  )
  assert.deepEqual(found, [])
})

test('flags a lone lowercase word as element text and a string joined with a middle dot', () => {
  const found = scanBuiltInStrings(
    sfc('', '  <span>if</span>\n  <p>{{ count }} rules</p>\n  <span>prod · Deployed 2m ago</span>'),
    VISUAL
  )
  assert.deepEqual(found.sort(), [
    'hardcoded-element-text',
    'hardcoded-element-text',
    'hardcoded-element-text'
  ])
})

test('passes a lone lowercase identifier in a value attribute and data marked translate="no"', () => {
  const found = scanBuiltInStrings(
    sfc(
      '',
      '  <MockupSelect value="open" />\n  <span translate="no">users</span>\n  <span translate="no">main · a1b2c3d</span>'
    ),
    VISUAL
  )
  assert.deepEqual(found, [])
})
