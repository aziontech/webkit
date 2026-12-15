import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { animate } from '../../../theme/src/tokens/primitives/animations/animate.js'
import { expandThemeUtilities } from '../../scripts/lib/theme-utilities.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = resolve(PKG, '../..')

const sources = (dir) => {
  const root = resolve(REPO, dir)
  if (!existsSync(root)) return []
  return readdirSync(root, { recursive: true })
    .map(String)
    .filter((file) => /\.(vue|ts|js)$/.test(file) && !/\.(test|spec)\.|\.d\.ts$/.test(file))
    .map((file) => join(root, file))
}

const LIBRARY = [
  ...sources('packages/ui/src/components'),
  ...sources('packages/ui/src/assets'),
  ...sources('packages/ui/blocks'),
  ...sources('packages/ui/examples')
]
const APPS = [...sources('apps/docs/src'), ...sources('apps/demos/src')]
const ALL = [...LIBRARY, ...APPS]

const read = (file) => expandThemeUtilities(readFileSync(file, 'utf8'))
const rel = (file) => relative(REPO, file)
const USE = /(?<![\w-])animate-([a-z][a-z0-9-]*)(?![\w-])/g

const uses = new Map()
for (const file of ALL) {
  const source = read(file)
  for (const match of source.matchAll(USE)) {
    if (match[1] === 'none' || match[1] === 'lines') continue
    const list = uses.get(match[1]) ?? []
    list.push({ file, source, index: match.index })
    uses.set(match[1], list)
  }
}

const owners = (name) => [...new Set((uses.get(name) ?? []).map(({ file }) => rel(file)))]

test('every animate-* class used in the library and the apps is in the catalog', () => {
  const unknown = [...uses.keys()].filter((name) => !(name in animate))
  assert.deepEqual(unknown, [], `not in the theme catalog: ${unknown.join(', ')}`)
})

test('every catalogued animation is used by a component, a scene or a block', () => {
  const library = new Set(LIBRARY.map(rel))
  const unused = Object.keys(animate).filter((name) => !owners(name).some((f) => library.has(f)))
  assert.deepEqual(
    unused,
    [],
    `catalogued but used nowhere, so remove it or use it: ${unused.join(', ')}`
  )
})

const EXITS = {
  'popup-scale-in': 'popup-scale-out',
  'slide-in-start': 'slide-out-start',
  'slide-in-end': 'slide-out-end'
}

test('an overlay or panel that animates in also animates out', () => {
  const missing = []
  for (const [enter, exit] of Object.entries(EXITS)) {
    for (const file of owners(enter)) {
      if (file.startsWith('packages/ui/src/assets/scenes/')) continue
      if (!new RegExp(`animate-${exit}(?![\\w-])`).test(read(resolve(REPO, file))))
        missing.push(`${file}: ${enter} without ${exit}`)
    }
  }
  assert.deepEqual(missing, [])
})

const LOOPING = Object.keys(animate).filter((name) => /\binfinite\b/.test(animate[name]))
const LOOP_OWNERS = {
  spin: ['packages/ui/src/components/feedback/spinner/'],
  shimmer: [
    'packages/ui/src/components/feedback/skeleton/',
    'packages/ui/src/components/ai/reasoning/',
    'packages/ui/src/components/ai/agent-activity/',
    'packages/ui/src/components/ai/response-loading/',
    'packages/ui/src/components/code/log-viewer/'
  ],
  blink: [
    'packages/ui/src/components/ai/streaming-response/',
    'packages/ui/src/components/section/closing-call-to-action-section/'
  ],
  'status-pulse': [
    'packages/ui/src/components/ai/response-loading/',
    'packages/ui/src/components/ai/artifact-canvas/',
    'packages/ui/src/components/feedback/status-indicator/',
    'packages/ui/src/components/data/table/table-live-button/'
  ],
  'progress-indeterminate': ['packages/ui/src/components/feedback/progress/'],
  'progress-indeterminate-short': ['packages/ui/src/components/feedback/progress/'],
  'flow-dash': ['packages/ui/blocks/detail/detail-deployment-logs/parts/cloning-wire.vue'],
  'brand-marquee': ['packages/ui/src/components/marketing/marquee/']
}
const SHOWCASE = 'apps/docs/src/components/tokens/motion-sample.vue'

test('a looping animation is used only by the parts that show a live state or have a pause control', () => {
  assert.deepEqual(
    LOOPING.filter((name) => !LOOP_OWNERS[name]),
    [],
    'a new looping animation needs its owners here'
  )
  const strays = []
  for (const name of LOOPING) {
    for (const file of owners(name)) {
      if (file === SHOWCASE) continue
      if (!LOOP_OWNERS[name].some((owner) => file.startsWith(owner)))
        strays.push(`${file}: ${name}`)
    }
  }
  assert.deepEqual(
    strays,
    [],
    'Loops forever (WCAG 2.2.2). Use the owning component (Spinner, Skeleton, Progress, Marquee), a -settle variant, or add the file here with its pause control.'
  )
})

const openingTag = (source, index) => {
  const start = source.lastIndexOf('<', index)
  return /^<([A-Za-z][\w.-]*)/.exec(source.slice(start))?.[1] ?? ''
}

const PAGE_ENTER_SCENES = [
  'packages/ui/src/assets/scenes/',
  'packages/ui/src/components/layout/console-layout/console-layout.vue',
  'packages/ui/src/components/layout/site-layout/site-layout.vue',
  'packages/ui/src/components/docs/doc-layout/doc-layout.vue',
  'apps/docs/src/components/docs-shell.vue'
]

test('page-enter sits only on the main content zone of a page', () => {
  const wrong = []
  for (const { file, source, index } of uses.get('page-enter') ?? []) {
    const path = rel(file)
    if (path === SHOWCASE || PAGE_ENTER_SCENES.some((scene) => path.startsWith(scene))) continue
    const tag = openingTag(source, index)
    if (tag !== 'main') wrong.push(`${path}: on <${tag}>`)
  }
  assert.deepEqual(
    wrong,
    [],
    'page-enter is for the <main> of a page on a route change, never a tab panel or a part'
  )
})

const attributeOf = (source, index) => {
  const before = source.slice(Math.max(0, index - 400), index)
  return /([:@\w-]+)="[^"]*$/.exec(before)?.[1] ?? ''
}
const tokenAt = (source, index) => {
  let start = index
  while (start > 0 && !/[\s"'`]/.test(source[start - 1])) start -= 1
  return source.slice(start, index)
}
const CONTENT_ENTER_ON_MOUNT = [
  'packages/ui/src/assets/scenes/',
  'packages/ui/src/components/section/hero-section/',
  'packages/ui/blocks/create/create-deploy-success/',
  'packages/ui/src/components/data/selection-bar/'
]

test('content-enter never plays on first paint', () => {
  const wrong = []
  for (const { file, source, index } of uses.get('content-enter') ?? []) {
    const path = rel(file)
    if (path === SHOWCASE || CONTENT_ENTER_ON_MOUNT.some((allowed) => path.startsWith(allowed)))
      continue
    const attribute = attributeOf(source, index)
    const variant = tokenAt(source, index)
    const swap = /^(:?enter-active-class|:?enter-from-class|move-class)$/.test(attribute)
    const triggered = /(^|:)data-[^:]+:$/.test(variant)
    if (!swap && !triggered) wrong.push(`${path}: in ${attribute || 'a class'}`)
  }
  assert.deepEqual(
    wrong,
    [],
    'Wrap the swap in a Transition without appear (enter-active-class), or trigger it with a data-[…]: variant'
  )
})

const transitions = (source) => {
  const found = []
  const open = /<Transition\b([^>]*)>/g
  for (const match of source.matchAll(open)) {
    const close = source.indexOf('</Transition>', match.index)
    if (close === -1) continue
    found.push({ attributes: match[1], body: source.slice(match.index + match[0].length, close) })
  }
  return found
}
const SWAPS_BY_TAB =
  /(\b(activeTab|tab|shownTab)\.?(value)?\s*[!=]==)|:key="(activeTab|tab)"|v-show="(activeTab|tab)\b/

const TAB_SWITCH_PENDING = new Set([
  'packages/ui/blocks/account/account-billing/account-billing.vue',
  'packages/ui/blocks/account/account-user-profile/account-user-profile.vue',
  'packages/ui/blocks/detail/detail-dns-zone/detail-dns-zone.vue',
  'packages/ui/blocks/detail/detail-resource/detail-resource.vue',
  'packages/ui/blocks/detail/detail-version/detail-version.vue',
  'packages/ui/blocks/edit/edit-function/edit-function.vue',
  'packages/ui/blocks/view/view-query-editor/view-query-editor.vue',
  'apps/demos/src/blocks/account-billing.vue',
  'apps/demos/src/blocks/account-user-profile.vue',
  'apps/demos/src/blocks/detail-dns-zone.vue',
  'apps/demos/src/blocks/edit-function.vue',
  'apps/demos/src/blocks/resource-detail.vue',
  'apps/demos/src/blocks/view-query-editor.vue'
])
const tabSwitchWrong = []

test('a tab switch slides its content by the tab order', () => {
  const wrong = []
  for (const file of [
    ...sources('packages/ui/blocks'),
    ...sources('packages/ui/examples'),
    ...APPS
  ]) {
    if (!file.endsWith('.vue')) continue
    const source = readFileSync(file, 'utf8')
    for (const { attributes, body } of transitions(source)) {
      if (!/animate-content-enter(?![\w-])/.test(attributes) || !SWAPS_BY_TAB.test(body)) continue
      const directional =
        /data-\[enter-from=end\]:animate-content-enter-from-end/.test(attributes) &&
        /data-\[enter-from=start\]:animate-content-enter-from-start/.test(attributes) &&
        /:data-enter-from=/.test(body)
      if (!directional) wrong.push(rel(file))
    }
  }
  tabSwitchWrong.push(...wrong)
  assert.deepEqual(
    [...new Set(wrong)].filter((file) => !TAB_SWITCH_PENDING.has(file)),
    [],
    'A tab switch enters from the end or the start (useEnterFrom + data-enter-from on the entering element), rules/azion-ui-motion.md § The swap recipe'
  )
})

test('the tab switches waiting for their F13 block port only shrink', () => {
  const fixed = [...TAB_SWITCH_PENDING].filter((file) => !tabSwitchWrong.includes(file))
  assert.deepEqual(
    fixed,
    [],
    `Remove these fixed files from TAB_SWITCH_PENDING:\n${fixed.join('\n')}`
  )
})
