import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { animate } from '../../../packages/theme/src/tokens/primitives/animations/animate.js'
import {
  CATALOG_SOURCES,
  CONTENT_SOURCES,
  DOCS_SOURCES,
  frameGroups,
  sourceClosure,
  writeDocsSources,
  writeFrameStyles
} from '../plugins/css-sources.ts'
import { AZION_UI } from '../plugins/paths.ts'
import { ROUTE_SHEET_SELECTOR, routeSheetMarker } from '../src/lib/route-sheet.ts'

const HERE = dirname(fileURLToPath(import.meta.url))

const sources = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/@source '([^']+)'/g)].map((match) =>
    resolve(dirname(file), match[1])
  )

const styles = (file: string) => readFileSync(resolve(HERE, '../src/styles', file), 'utf8')
const vue = (file: string) => readFileSync(resolve(HERE, '../src', file), 'utf8')

test('the app stylesheet holds no utilities: each page loads one utility sheet, or nested ones', () => {
  assert.doesNotMatch(styles('main.css'), /tailwindcss\/utilities|@source/)
  const docs = styles('docs-utilities.css')
  const full = styles('full-utilities.css')
  assert.doesNotMatch(docs, /@aziontech\/ui\/styles\/all|packages\/ui\/(examples|blocks)/)
  for (const line of docs.split('\n').filter((entry) => /^@(source|import '\.\.)/.test(entry)))
    assert.ok(
      full.includes(line),
      `full-utilities.css must hold everything docs-utilities.css does: ${line}`
    )
  assert.match(vue('components/docs-shell.vue'), /import '\.\.\/styles\/docs-utilities\.css'/)
  assert.match(vue('components/component-grid.vue'), /import '\.\.\/styles\/full-utilities\.css'/)
  for (const file of [
    'pages/component-page.vue',
    'pages/example-frame-page.vue',
    'pages/block-frame-page.vue'
  ])
    assert.doesNotMatch(vue(file), /utilities\.css/, `${file} must load only its frame sheet`)
})

test('the docs utility sheet scans only the docs app and the Azion UI files it imports', () => {
  writeDocsSources()
  const files = sources(DOCS_SOURCES)
  assert.ok(files.some((file) => file.endsWith('/components/action/button/button.vue')))
  assert.ok(files.every((file) => !file.includes('/packages/ui/examples/')))
  assert.deepEqual(sources(CONTENT_SOURCES), [join(AZION_UI, 'blocks'), join(AZION_UI, 'examples')])
})

test('the docs utility sheet scans a block a docs page loads through the block loaders', () => {
  writeDocsSources()
  const files = sources(DOCS_SOURCES)
  assert.match(vue('components/foundation-demo.vue'), /blockLoaders\['auth\/auth-sign-in'\]/)
  assert.ok(files.includes(join(AZION_UI, 'blocks/auth/auth-sign-in')))
  assert.ok(files.some((file) => file.endsWith('/components/content/card/card.vue')))
  assert.ok(files.every((file) => !file.includes('/packages/ui/blocks/view/')))
})

test('a frame compiles its own example folder, the frame page and what they import (and an example the docs chrome)', () => {
  const files = sources(writeFrameStyles('examples', 'button').replace(/\.vue$/, '.css'))
  assert.equal(files[0], join(AZION_UI, 'examples/button'))
  assert.ok(files.includes(join(AZION_UI, 'src/components/action/button/button.vue')))
  assert.ok(
    files.every((path) => !path.includes('/data-table/')),
    'button pulls in unrelated parts'
  )
  assert.ok(files.some((path) => path.endsWith('/src/pages/example-frame-page.vue')))
  const groups = frameGroups()
  assert.ok(groups.some(([kind, dir]) => kind === 'examples' && dir === 'button'))
  assert.ok(groups.some(([kind]) => kind === 'blocks'))
})

test('the source closure follows relative and package imports', () => {
  const closure = sourceClosure([join(AZION_UI, 'examples/button/default.vue')])
  assert.ok(closure.includes(join(AZION_UI, 'src/components/action/button/button.vue')))
  assert.ok(closure.every((path) => !/\.(test|spec)\.[jt]s$/.test(path)))
})

test('a component page loads the frame sheet of its own examples', () => {
  assert.match(
    vue('pages/component-page.vue'),
    /keys\.frameStyles\(`examples\/\$\{doc\.value\.exampleDir\}`\)/
  )
  assert.match(
    readFileSync(resolve(HERE, '../src/lib/route-data.ts'), 'utf8'),
    /remember\(keys\.frameStyles\(`examples\/\$\{dir\}`\), frameStyles\[`examples\/\$\{dir\}`\]\),\n\s+\.\.\.doc\.examples/
  )
})

test('an example sheet also covers the docs chrome, so on a component page it never reorders the shell sheet', () => {
  const sheet = writeFrameStyles('examples', 'table').replace(/\.vue$/, '.css')
  const text = readFileSync(sheet, 'utf8')
  const files = sources(sheet)
  const docs = styles('docs-utilities.css')
  assert.match(docs, /^@source '\.\.\/';$/m)
  assert.match(docs, /^@import '[./]+\.build\/css\/catalog\.css';$/m)
  assert.deepEqual(sources(CATALOG_SOURCES), [join(AZION_UI, 'catalog.json')])
  assert.match(docs, /^@import '[./]+\.build\/css\/docs\.css';$/m)
  assert.ok(files.includes(resolve(HERE, '../src')), 'the example sheet scans the docs app')
  assert.ok(files.includes(join(AZION_UI, 'catalog.json')))
  assert.match(text, /^@import '[./]+docs\.css';$/m)
  const block = readFileSync(
    writeFrameStyles('blocks', 'view/view-table').replace(/\.vue$/, '.css'),
    'utf8'
  )
  assert.doesNotMatch(block, /docs\.css|@source '[./]+src';/, 'a block frame loads alone')
})

test('a page JSON example pulls in only the sections and scenes its data names', () => {
  const files = sources(writeFrameStyles('examples', 'accordion').replace(/\.vue$/, '.css'))
  assert.ok(files.some((path) => path.endsWith('/console-showcase-section.vue')))
  assert.ok(files.some((path) => path.endsWith('/accordion/accordion.vue')))
  assert.ok(
    files.every((path) => !path.endsWith('/hero-section.vue') && !path.endsWith('/chart.vue')),
    'the page JSON example pulls in sections and scenes it does not name'
  )
  const network = sources(writeFrameStyles('examples', 'network-map').replace(/\.vue$/, '.css'))
  assert.ok(network.length > 1)
})

test('every route stylesheet carries its marker, and its page enables only that sheet when it mounts (R1-N6-5)', () => {
  const wrapper = writeFrameStyles('examples', 'button')
  const css = readFileSync(wrapper.replace(/\.vue$/, '.css'), 'utf8')
  assert.ok(css.includes(routeSheetMarker('examples/button')))
  const source = readFileSync(wrapper, 'utf8')
  assert.match(source, /useRouteSheet\("examples\/button"\)/)
  const composable = /from "([^"]+use-route-sheet)"/.exec(source)?.[1]
  assert.ok(composable && existsSync(resolve(dirname(wrapper), `${composable}.ts`)))
  assert.match(styles('full-utilities.css'), /\[data-docs-route-sheet=['"]full['"]\]/)
  assert.match(vue('components/component-grid.vue'), /useRouteSheet\('full'\)/)
  const marker = routeSheetMarker('blocks/view/view-table')
  assert.equal(
    ROUTE_SHEET_SELECTOR.exec(marker.slice(0, marker.indexOf('{')))?.[1],
    'blocks/view/view-table'
  )
})

test('the docs sheet compiles every catalogued animation, which the Motion page names at run time', () => {
  const names = /@source inline\('animate-\{([^}]+)\}'\)/.exec(styles('docs-utilities.css'))?.[1]
  assert.deepEqual(names?.split(','), Object.keys(animate).sort())
})
