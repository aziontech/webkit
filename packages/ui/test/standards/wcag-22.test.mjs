import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../../..')
const RULE = 'contributing/rules/accessibility.md'
const C = 'packages/ui/src/components'
const B = 'packages/ui/blocks'

const read = (file) => readFileSync(join(ROOT, file), 'utf8')
const sources = (...patterns) =>
  patterns
    .flatMap((pattern) => globSync(pattern, { cwd: ROOT }))
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => !/\.test\.ts$/.test(file))
    .sort()

const DRAG =
  /setPointerCapture|startDrag\(|pointermove|Listener\('(?:mouse|touch)move'|\.dataTransfer\b/

const NOT_A_DRAG = {
  [`${C}/chart/chart/composables/use-chart-pointer.ts`]: 'hover readout',
  [`${C}/chart/tracker/tracker.vue`]: 'hover readout',
  [`${C}/navigation/context-menu/context-menu-trigger/context-menu-trigger.vue`]: 'long press',
  [`${C}/overlay/command/command-item/command-item.vue`]: 'hover highlight',
  [`${C}/section/feature-widgets-section/feature-widgets-section.vue`]: 'hover highlight'
}

const handleMenu = (proof) => [
  'a click on the handle opens a menu with the same steps',
  `${C}/${proof}`,
  '<LazyHandleMenu'
]

const WITH_ALTERNATIVE = {
  [`${C}/content/browser-frame/browser-frame.vue`]: handleMenu(
    'content/browser-frame/browser-frame.vue'
  ),
  [`${C}/data/data-table/lib/resize-drag.ts`]: handleMenu(
    'data/table/parts/table-resize-handle.vue'
  ),
  [`${C}/chart/chart-card/chart-card.vue`]: handleMenu(
    'chart/chart-card/chart-card-drag-handle/chart-card-drag-handle.vue'
  ),
  [`${C}/chart/chart-card/chart-card-resize-handle/chart-card-resize-handle.vue`]: handleMenu(
    'chart/chart-card/chart-card-resize-handle/chart-card-resize-handle.vue'
  ),
  [`${C}/layout/dashboard-grid/dashboard-grid-item/dashboard-grid-item.vue`]: handleMenu(
    'chart/chart-card/chart-card-drag-handle/chart-card-drag-handle.vue'
  ),
  [`${C}/code/trace/parts/trace-minimap.vue`]: handleMenu('code/trace/parts/trace-minimap.vue'),
  [`${C}/content/browser-frame/composables/use-frame-resize.ts`]: handleMenu(
    'content/browser-frame/browser-frame.vue'
  ),
  [`${C}/data/data-grid/composables/use-data-grid-resize.ts`]: handleMenu(
    'data/data-grid/parts/data-grid-header.vue'
  ),
  [`${C}/data/data-table/composables/use-data-table-reorder-pointer.ts`]: handleMenu(
    'data/data-table/parts/data-table-row-grip.vue'
  ),
  [`${C}/data/data-table/parts/data-table-row-grip.vue`]: handleMenu(
    'data/data-table/parts/data-table-row-grip.vue'
  ),
  [`${C}/data/data-table/lib/column-drag.ts`]: handleMenu(
    'data/table/parts/table-head-cell-grip.vue'
  ),
  [`${C}/data/flow-diagram/composables/use-flow-diagram-node-move.ts`]: handleMenu(
    'data/flow-diagram/parts/flow-diagram-move-button.vue'
  ),
  [`${C}/data/flow-diagram/parts/flow-diagram-card.vue`]: handleMenu(
    'data/flow-diagram/parts/flow-diagram-move-button.vue'
  ),
  [`${C}/layout/app-layout/app-layout.vue`]: handleMenu(
    'layout/app-layout/parts/app-layout-split-panel.vue'
  ),
  [`${C}/layout/resizable/resizable-handle/resizable-handle.vue`]: handleMenu(
    'layout/resizable/resizable-handle/resizable-handle.vue'
  ),
  [`${C}/layout/sidebar/lib/rail-pointer.ts`]: handleMenu('layout/sidebar/sidebar.vue'),
  [`${C}/content/carousel/carousel.vue`]: [
    'Previous and Next buttons',
    `${C}/content/carousel/carousel.vue`,
    'step(1)'
  ],
  [`${C}/data/flow-diagram/composables/use-flow-diagram-pan.ts`]: [
    'the zoom and fit buttons, and a click on the minimap',
    `${C}/data/flow-diagram/parts/flow-diagram-minimap.vue`,
    'pick(event)'
  ],
  [`${C}/data/flow-diagram/parts/flow-diagram-map.vue`]: [
    'the zoom and fit buttons, and a click on the minimap',
    `${C}/data/flow-diagram/parts/flow-diagram-minimap.vue`,
    'pick(event)'
  ],
  [`${C}/data/flow-diagram/parts/flow-diagram-minimap.vue`]: [
    'a click moves the view to that point',
    `${C}/data/flow-diagram/parts/flow-diagram-minimap.vue`,
    'pick(event)'
  ],
  [`${C}/input/attribute-editor/composables/use-attribute-editor-drag.ts`]: [
    'Move up and Move down buttons',
    `${C}/input/attribute-editor/parts/attribute-editor-row.vue`,
    '__move-up'
  ],
  [`${B}/view/view-rule-list/composables/use-behavior-drag.ts`]: [
    'Move behavior up and Move behavior down buttons',
    `${B}/view/view-rule-list/parts/rule-behaviors-card.vue`,
    '@click="onMove(bIdx, -1'
  ],
  [`${C}/input/slider/slider.vue`]: [
    'a click on the track sets the value',
    `${C}/input/slider/slider.vue`,
    '@pointerdown="onPointerdown"'
  ],
  [`${C}/input/slider/composables/use-slider-pointer.ts`]: [
    'a click on the track sets the value',
    `${C}/input/slider/slider.vue`,
    '@pointerdown="onPointerdown"'
  ]
}

const FILE_DROPS = {
  [`${B}/detail/detail-resource/parts/application-build-page.vue`]: [
    'the Choose folder button opens the folder picker',
    `${B}/detail/detail-resource/parts/application-build-page.vue`,
    '@choose-folder="'
  ],
  [`${C}/ai/prompt-input/prompt-input-attach-button/prompt-input-attach-button.vue`]: [
    'the attach button opens the file picker',
    `${C}/ai/prompt-input/prompt-input-attach-button/prompt-input-attach-button.vue`,
    'type="file"'
  ],
  [`${C}/input/file-dropzone/file-dropzone.vue`]: [
    'its actions slot takes the Browse files button',
    `${C}/input/file-dropzone/file-dropzone.vue`,
    'Browse files button'
  ],
  [`${B}/view/view-query-editor/parts/import-csv-page.vue`]: [
    'a button opens the file picker',
    `${B}/view/view-query-editor/parts/import-csv-page.vue`,
    '@click="pickCsv"'
  ]
}

const OPEN_GAPS = {}

test('every drag has a way to do it with single clicks, or is a recorded gap (WCAG 2.5.7)', () => {
  const found = sources(`${C}/**/*.{vue,ts}`, `${B}/**/*.{vue,ts}`).filter((file) =>
    DRAG.test(read(file))
  )
  const known = [NOT_A_DRAG, WITH_ALTERNATIVE, FILE_DROPS, OPEN_GAPS].flatMap((group) =>
    Object.keys(group)
  )
  assert.deepEqual(
    found.filter((file) => !known.includes(file)),
    [],
    'a new drag needs a button, a menu or a click that does the same; add it with the file that proves it'
  )
  assert.deepEqual(
    known.filter((file) => !found.includes(file)),
    [],
    'these files no longer drag: remove them from the list'
  )
  for (const [file, [what, proof, text]] of Object.entries({
    ...WITH_ALTERNATIVE,
    ...FILE_DROPS
  }))
    assert.ok(read(proof).includes(text), `${file}: ${what} is gone from ${proof}`)
})

test('the rule names every open drag gap', () => {
  const rule = read(RULE)
  for (const gap of new Set(Object.values(OPEN_GAPS)))
    assert.ok(rule.includes(gap), `${RULE} does not list "${gap}"`)
})

test('the rule says how each new WCAG 2.2 criterion is held', () => {
  const rule = read(RULE)
  for (const criterion of ['2.4.11', '2.5.7', '2.5.8', '3.2.6', '3.3.7', '3.3.8'])
    assert.match(rule, new RegExp(`^\\| ${criterion.replaceAll('.', '\\.')} `, 'm'))
})

test('sign-in fields take a password manager and a paste (WCAG 3.3.8)', () => {
  const auth = `${B}/auth/auth-sign-in`
  const tokens = {
    [`${auth}/auth-sign-in.vue`]: 'autocomplete="username"',
    [`${auth}/parts/password-step.vue`]: 'autocomplete="current-password"',
    [`${auth}/parts/new-password-step.vue`]: 'autocomplete="new-password"',
    [`${auth}/parts/sign-up-card.vue`]: 'autocomplete="new-password"',
    [`${auth}/parts/accept-invite-card.vue`]: 'autocomplete="new-password"',
    [`${C}/input/otp-input/otp-input.vue`]: 'autocomplete="one-time-code"'
  }
  for (const [file, token] of Object.entries(tokens))
    assert.ok(read(file).includes(token), `${file} lost ${token}`)
  const blocked = sources(`${B}/**/*.{vue,ts}`, 'apps/demos/src/pages/**/*.vue').filter((file) =>
    /@paste\.prevent|captcha/i.test(read(file))
  )
  assert.deepEqual(blocked, [], 'never block a paste or ask for a puzzle')
})

test('a step takes what an earlier step already asked (WCAG 3.3.7)', () => {
  assert.match(read(`${B}/auth/auth-sign-in/auth-sign-in.vue`), /resetEmail\.value = email\.value/)
  assert.match(
    read(`${B}/account/account-change-plan-drawer/account-change-plan-drawer.vue`),
    /Object\.assign\(address, useAccount \? startAddress\.value/
  )
})

test('the pages of a set share one layout, so help keeps its place (WCAG 3.2.6)', () => {
  for (const [file, layout] of [
    ['site', 'site-layout-page.vue'],
    ['docs', 'docs-layout-page.vue']
  ]) {
    const routes = read(`apps/demos/src/routes/${file}.ts`)
    const top = [...routes.matchAll(/^ {4}path: '([^']+)'/gm)].map((match) => match[1])
    assert.deepEqual(top, [`/${file}`], `${file}: every page belongs under the shared layout`)
    assert.ok(routes.includes(layout))
  }
})
