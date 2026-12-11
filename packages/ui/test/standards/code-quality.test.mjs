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

test('a hand-made aria-live node or a hidden status, log or alert node is reported', () => {
  const findings = withPackage(
    {
      'src/components/feedback/status/status.vue': sfc('<p aria-live="polite">{{ text }}</p>'),
      'src/components/feedback/hidden/hidden.vue': sfc(
        '<div><span role="status" class="sr-only">{{ text }}</span></div>'
      ),
      'src/components/feedback/bound/bound.vue': sfc(
        `<div><p :role="'log'" class="sr-only">{{ text }}</p></div>`
      ),
      'src/components/feedback/loading/loading.vue': sfc(
        '<div role="status" aria-busy="true" class="flex">Loading</div>'
      ),
      'src/components/input/error/error.vue': sfc('<p role="alert">{{ text }}</p>')
    },
    {},
    (dir) => measureContracts(dir, ['live-region'])
  )
  assert.deepEqual(ids(findings), [
    'live-region:src/components/feedback/bound/bound.vue',
    'live-region:src/components/feedback/hidden/hidden.vue',
    'live-region:src/components/feedback/status/status.vue'
  ])
})

test('a block part, page or variant that writes its own live region is reported; its roles are not', () => {
  const findings = withPackage(
    {
      'blocks/view/view-x/view-x.vue': sfc('<p aria-live="polite">{{ text }}</p>'),
      'blocks/view/view-x/parts/x-loading.vue': sfc(
        '<div><span role="status" class="sr-only">{{ text }}</span></div>'
      ),
      'blocks/view/view-x/variants/loading.vue': sfc(
        '<div aria-busy="true"><span class="sr-only">Loading.</span></div>'
      ),
      'blocks/view/view-y/view-y.vue': sfc('<div role="button" tabindex="0">Go</div>')
    },
    {},
    (dir) => measureContracts(dir, ['live-region', 'native-role'])
  )
  assert.deepEqual(ids(findings), [
    'live-region:blocks/view/view-x/parts/x-loading.vue',
    'live-region:blocks/view/view-x/view-x.vue'
  ])
})

test('a compound root behind a -root export and an attached flat part carry their own data-slot', () => {
  const files = {
    'src/components/overlay/dialog/dialog.vue': sfc('<div data-testid="dialog" />'),
    'src/components/overlay/dialog/dialog-header.vue': sfc('<div data-testid="dialog-header" />'),
    'src/components/overlay/dialog/dialog-footer.vue': sfc('<div data-slot="dialog-footer" />'),
    'src/components/overlay/dialog/index.ts':
      "import Dialog from './dialog.vue'\nimport DialogFooter from './dialog-footer.vue'\nimport DialogHeader from './dialog-header.vue'\n" +
      'export default Object.assign(Dialog, { Header: DialogHeader, Footer: DialogFooter })\n',
    'src/components/overlay/popover/popover.vue': sfc('<div data-slot="popover" />'),
    'src/components/overlay/popover/popover-close.vue': sfc('<button />'),
    'src/components/overlay/popover/index.ts':
      "import PopoverRoot from './popover.vue'\nimport PopoverClose from './popover-close.vue'\n" +
      'const Popover = PopoverRoot\nPopover.Close = PopoverClose\nexport default Popover\n'
  }
  const exportsMap = {
    './dialog': './src/components/overlay/dialog/index.ts',
    './dialog-root': './src/components/overlay/dialog/dialog.vue',
    './popover': './src/components/overlay/popover/index.ts',
    './popover-root': './src/components/overlay/popover/popover.vue'
  }
  const findings = withPackage(files, exportsMap, (dir) => measureContracts(dir, ['data-slot']))
  assert.deepEqual(ids(findings), [
    'data-slot:dialog',
    'data-slot:dialog-header',
    'data-slot:popover-close'
  ])
})

test('inheritAttrs false without forwarding the attributes is reported', () => {
  const script = (extra = '') =>
    `import { useAttrs } from 'vue'\ndefineOptions({ name: 'X', inheritAttrs: false })\nconst attrs = useAttrs()\n${extra}`
  const files = {
    'src/components/overlay/panel/panel.vue': sfc(
      '<div data-slot="panel" :class="attrs.class"><slot /></div>',
      script()
    ),
    'src/components/overlay/sheet/sheet.vue': sfc(
      '<div v-bind="$attrs" data-slot="sheet"><slot /></div>',
      script()
    ),
    'src/components/overlay/card/card.vue': sfc(
      '<div v-bind="rootAttrs" data-slot="card"><slot /></div>',
      script('const rootAttrs = computed(() => attrs)')
    ),
    'src/components/overlay/hidden/hidden.vue': sfc('<slot />', script())
  }
  const exportsMap = {
    './panel': './src/components/overlay/panel/panel.vue',
    './sheet': './src/components/overlay/sheet/sheet.vue',
    './card': './src/components/overlay/card/card.vue',
    './hidden': './src/components/overlay/hidden/hidden.vue'
  }
  const findings = withPackage(files, exportsMap, (dir) =>
    measureContracts(dir, ['attrs-forwarding'])
  )
  assert.deepEqual(ids(findings), ['attrs-forwarding:panel'])
})

test('a compound with an injection key exports its context however it attaches its parts', () => {
  const findings = withPackage(
    {
      'src/components/layout/resizable/resizable.vue': sfc('<div data-slot="resizable" />'),
      'src/components/layout/resizable/injection-key.ts': 'export interface ResizableContext {}\n',
      'src/components/layout/resizable/index.ts':
        "import ResizableRoot from './resizable.vue'\nconst Resizable = ResizableRoot\nexport default Resizable\n"
    },
    { './resizable': './src/components/layout/resizable/index.ts' },
    (dir) => measureContracts(dir, ['context-export'])
  )
  assert.deepEqual(ids(findings), ['context-export:resizable'])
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

test('every action-folder control with a disabled prop declares disabledReason, selection controls excepted', () => {
  const control = (name, body) =>
    sfc(
      `<button data-slot="${name}" />`,
      `export interface ${name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}Props {\n  /** Disables it. */\n  disabled?: boolean\n}\nconst props = defineProps<${name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())}Props>()\n${body}`
    )
  const findings = withPackage(
    {
      'src/components/action/copy-button/copy-button.vue': control('copy-button', ''),
      'src/components/action/toggle-group/toggle-group.vue': control(
        'toggle-group',
        'const model = defineModel<string>()'
      )
    },
    {
      './copy-button': './src/components/action/copy-button/copy-button.vue',
      './toggle-group': './src/components/action/toggle-group/toggle-group.vue'
    },
    (dir) => measureContracts(dir, ['disabled-reason'])
  )
  assert.deepEqual(ids(findings), ['disabled-reason:copy-button'])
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
