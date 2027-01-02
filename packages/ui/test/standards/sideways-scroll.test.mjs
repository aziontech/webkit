import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const SOURCES = ['src/components', 'src/composables', 'src/utils', 'blocks']

const SIDEWAYS_ONLY = ['blocks', '../../apps/docs/src']

const PAGE_PANES = new Set([
  'src/components/ai/artifact-canvas/artifact-canvas.vue',
  'src/components/ai/artifact-preview/artifact-preview.vue',
  'src/components/content/file-preview/file-preview.vue',
  'src/components/content/overflow-count/overflow-count.vue',
  'src/components/data/transfer-list/parts/transfer-list-panel.vue',
  'src/components/layout/app-layout/app-layout.vue',
  'src/components/layout/app-layout/parts/app-layout-split-panel.vue',
  'src/components/navigation/navigation-menu/parts/navigation-menu-viewport-frame.vue'
])

const files = (dir) =>
  readdirSync(join(ROOT, dir), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.(vue|ts)$/.test(entry.name))
    .filter((entry) => !/\.(test|figma)\.ts$/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))

const ABSOLUTE = /Math\.abs\(\s*[\w.?!]*scrollLeft/

test('no source reads the scrolled distance as an absolute value', () => {
  assert.ok(ABSOLUTE.test('Math.abs(el.scrollLeft)'))
  assert.ok(ABSOLUTE.test('Math.abs(list.value?.scrollLeft ?? 0)'))
  assert.deepEqual(
    SOURCES.flatMap(files)
      .filter((file) => ABSOLUTE.test(readFileSync(file, 'utf8')))
      .map((file) => relative(ROOT, file)),
    [],
    'iOS reports a negative scrollLeft while it stretches the start edge, so an absolute value reads the pull as scrolled content: use inlineScrollOf(el) from src/utils/inline-scroll.ts'
  )
})

test('every sideways scroller of a component, a block and the docs site holds its content inside its frame', () => {
  const matching = (dirs, pattern) =>
    dirs.flatMap(files).filter((file) => pattern.test(readFileSync(file, 'utf8')))
  const sideways = [
    ...matching(['src/components'], /(?<![\w-])overflow-(?:x-)?(?:auto|scroll)(?![\w-])/),
    ...matching(SIDEWAYS_ONLY, /(?<![\w-])overflow-x-(?:auto|scroll)(?![\w-])/)
  ]
  assert.ok(sideways.length > 20)
  assert.deepEqual(
    sideways
      .filter((file) => !/overscroll-(?:x-)?none/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(ROOT, file))
      .filter((file) => !PAGE_PANES.has(file)),
    [],
    'iOS pulls the content of a sideways scroller out of its frame: add overscroll-x-none while it scrolls (useOverscroll for a scroller that is not always wider than its frame)'
  )
})
