import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'

import { measureContracts } from '../../scripts/lib/code-quality.mjs'
import { ratchet } from '../../scripts/lib/code-quality-gate.mjs'

function withPackage(files, exportsMap, run) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-code-quality-'))
  try {
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ exports: exportsMap }))
    for (const [file, content] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, file)), { recursive: true })
      writeFileSync(join(dir, file), content)
    }
    return run(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const ids = (findings) => findings.map((f) => f.id)

const sfc = (template, script = '') =>
  `<script setup lang="ts">\n${script}\n</script>\n<template>\n${template}\n</template>\n`

test('an exported component needs data-slot with its own name', () => {
  const files = {
    'src/components/content/badge/badge.vue': sfc('<span data-testid="badge" />'),
    'src/components/content/tag/tag.vue': sfc('<span data-slot="tag" />')
  }
  const exportsMap = {
    './badge': './src/components/content/badge/badge.vue',
    './tag': './src/components/content/tag/tag.vue'
  }
  const findings = withPackage(files, exportsMap, (dir) => measureContracts(dir, ['data-slot']))
  assert.deepEqual(ids(findings), ['data-slot:badge'])
})

test('a component with props exports its props interface, unless it is generic', () => {
  const files = {
    'src/components/content/badge/badge.vue': sfc(
      '<span data-slot="badge" />',
      'interface Props { label?: string }\nconst props = defineProps<Props>()'
    ),
    'src/components/content/tag/tag.vue': sfc(
      '<span data-slot="tag" />',
      'export interface TagProps { label?: string }\nconst props = defineProps<TagProps>()'
    )
  }
  const exportsMap = {
    './badge': './src/components/content/badge/badge.vue',
    './tag': './src/components/content/tag/tag.vue'
  }
  const findings = withPackage(files, exportsMap, (dir) => measureContracts(dir, ['props-type']))
  assert.deepEqual(ids(findings), ['props-type:badge'])
})

test('a compound with a context exports its context composable and type', () => {
  const compound = (extra) =>
    `import Tabs from './tabs.vue'\nexport default Object.assign(Tabs, {})\n${extra}`
  const run = (index) =>
    withPackage(
      {
        'src/components/navigation/tabs/tabs.vue': sfc('<div data-slot="tabs" />'),
        'src/components/navigation/tabs/injection-key.ts': 'export interface TabsContext {}\n',
        'src/components/navigation/tabs/index.ts': index
      },
      { './tabs': './src/components/navigation/tabs/index.ts' },
      (dir) => measureContracts(dir, ['context-export'])
    )
  assert.deepEqual(ids(run(compound(''))), ['context-export:tabs'])
  assert.deepEqual(
    run(
      compound(
        "export { useTabsContext } from './composables/use-tabs-context'\nexport type { TabsContext } from './injection-key'\n"
      )
    ),
    []
  )
})

test('a root whose name holds "use" still finds its exported context type', () => {
  const findings = withPackage(
    {
      'src/components/content/carousel/carousel.vue': sfc('<div data-slot="carousel" />'),
      'src/components/content/carousel/injection-key.ts': 'export interface CarouselContext {}\n',
      'src/components/content/carousel/index.ts':
        "import Carousel from './carousel.vue'\nexport default Object.assign(Carousel, {})\n" +
        "export { useCarouselContext } from './composables/use-carousel-context'\n" +
        "export type { CarouselContext } from './injection-key'\n"
    },
    { './carousel': './src/components/content/carousel/index.ts' },
    (dir) => measureContracts(dir, ['context-export'])
  )
  assert.deepEqual(findings, [])
})

test('walking slot vnodes is reported outside the shared modules', () => {
  const walker =
    "import { Fragment, isVNode } from 'vue'\nexport const walk = () => [Fragment, isVNode]\n"
  const findings = withPackage(
    {
      'src/components/input/select/lib/labels.ts': walker,
      'src/components/overlay/parts/trigger-host.ts': walker,
      'src/utils/rendered-content.ts': walker,
      'src/components/content/player/player.vue': sfc(
        '<div />',
        "const retryable = () => Boolean(instance?.vnode.props?.['onRetry'])"
      ),
      'src/components/content/plain/plain.vue': sfc(
        '<div />',
        "import { computed, type VNode } from 'vue'"
      )
    },
    {},
    (dir) => measureContracts(dir, ['slot-reading', 'vnode-props'])
  )
  assert.deepEqual(ids(findings), [
    'slot-reading:src/components/input/select/lib/labels.ts',
    'vnode-props:src/components/content/player/player.vue'
  ])
})

test('sorting parts by document position is reported outside the shared registry', () => {
  const sorter =
    'export const order = (items) => items.sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1)\n'
  const findings = withPackage(
    {
      'src/components/navigation/tabs/tabs.vue': sfc('<div />', sorter),
      'src/composables/use-item-registry/use-item-registry.ts': sorter,
      'src/components/overlay/popover/popover.vue': sfc(
        '<div />',
        'const after = (a, b) => a.compareDocumentPosition(b) & 4'
      )
    },
    {},
    (dir) => measureContracts(dir, ['dom-order'])
  )
  assert.deepEqual(ids(findings), ['dom-order:src/components/navigation/tabs/tabs.vue'])
})

test('a role that stands in for a native element is reported, grids and native tags are not', () => {
  const findings = withPackage(
    {
      'src/components/data/table/table.vue': sfc('<div role="table"><div role="row" /></div>'),
      'src/components/data/native/native.vue': sfc('<table role="table"><tr role="row" /></table>'),
      'src/components/chart/heat/heat.vue': sfc('<div role="grid"><div role="row" /></div>'),
      'src/components/action/toggle/toggle.vue': sfc('<button role="radio" />')
    },
    {},
    (dir) => measureContracts(dir, ['native-role'])
  )
  assert.deepEqual(ids(findings), [
    'native-role:src/components/data/table/table.vue:row',
    'native-role:src/components/data/table/table.vue:table'
  ])
})

test('a hand-made aria-live node is reported', () => {
  const findings = withPackage(
    {
      'src/components/feedback/status/status.vue': sfc('<p aria-live="polite">{{ text }}</p>'),
      'src/components/feedback/quiet/quiet.vue': sfc('<p role="status">{{ text }}</p>')
    },
    {},
    (dir) => measureContracts(dir, ['live-region'])
  )
  assert.deepEqual(ids(findings), ['live-region:src/components/feedback/status/status.vue'])
})

test('action controls declare disabledReason', () => {
  const findings = withPackage(
    {
      'src/components/action/button/button.vue': sfc(
        '<button data-slot="button" />',
        'export interface ButtonProps {\n  /** Why it is disabled. */\n  disabledReason?: string\n}\nconst props = defineProps<ButtonProps>()'
      ),
      'src/components/action/icon-button/icon-button.vue': sfc(
        '<button data-slot="icon-button" />',
        'export interface IconButtonProps {\n  /** Disables it. */\n  disabled?: boolean\n}\nconst props = defineProps<IconButtonProps>()'
      )
    },
    {
      './button': './src/components/action/button/button.vue',
      './icon-button': './src/components/action/icon-button/icon-button.vue'
    },
    (dir) => measureContracts(dir, ['disabled-reason'])
  )
  assert.deepEqual(ids(findings), ['disabled-reason:icon-button'])
})

test('a list component takes the list as data and the whole state contract, across its parts', () => {
  const props = (names) =>
    `export interface TreeProps {\n${names.map((n) => `  /** ${n}. */\n  ${n}?: string`).join('\n')}\n}\nconst props = defineProps<TreeProps>()\nconst emit = defineEmits<{\n  retry: [event: Event]\n  'load-more': [event: Event]\n}>()`
  const findings = withPackage(
    {
      'src/components/data/tree/tree.vue': sfc(
        '<div data-slot="tree" />',
        props(['items', 'loading', 'error', 'moreRows', 'loadingMore', 'emptyTitle'])
      ),
      'src/components/data/tree/parts/tree-empty.vue': sfc(
        '<div />',
        `interface Props {\n  /** d. */\n  emptyDescription?: string\n}\nconst props = defineProps<Props>()`
      )
    },
    {},
    (dir) => measureContracts(dir, ['list-options', 'list-state'])
  )
  assert.deepEqual(ids(findings), ['list-state:tree:noMatch'])
})

test('the ratchet fails new findings and fixed baseline entries, and honours accepted ones', () => {
  const finding = (id) => ({ id, rule: id.split(':')[0] })
  const baseline = {
    known: { 'data-slot': ['data-slot:badge', 'data-slot:tag'] },
    accepted: { 'live-region:src/components/feedback/toast/toast.vue': 'Toast is its own region' }
  }
  const result = ratchet(
    [
      finding('data-slot:badge'),
      finding('data-slot:chip'),
      finding('live-region:src/components/feedback/toast/toast.vue')
    ],
    baseline,
    ['data-slot', 'live-region']
  )
  assert.deepEqual(ids(result.introduced), ['data-slot:chip'])
  assert.deepEqual(result.fixed, ['data-slot:tag'])
})
