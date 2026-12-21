import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { blockFrameRoutes, exampleFrameRoutes } from '../plugins/content.ts'
import { FRAME_SHELLS, pageRoutes } from '../plugins/routes.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const source = (file: string) => readFileSync(resolve(HERE, '..', file), 'utf8')

test('every preview loads one of the two shared frame pages, never a page of its own', () => {
  const frames = pageRoutes().filter((route) => route.startsWith('/frame/'))
  assert.deepEqual(frames, [...FRAME_SHELLS])
})

test('the build writes English pages only', () => {
  assert.deepEqual(
    pageRoutes().filter((route) => /^\/(pt-BR|es)(\/|$)/.test(route)),
    []
  )
})

test('each page is written once', () => {
  const routes = pageRoutes()
  assert.equal(new Set(routes).size, routes.length)
})

test('a frame shows the loading placeholder until the script knows its example', () => {
  for (const file of ['src/pages/example-frame-page.vue', 'src/pages/block-frame-page.vue'])
    assert.match(source(file), /<FramePlaceholder/, file)
  const page = source('src/pages/example-frame-page.vue')
  assert.match(page, /:data-ready="live && resolved/)
  assert.match(page, /<Suspense @resolve="resolved = true">/)
})

test('a frame shell ships without the hydration mark, so the client draws it fresh', () => {
  assert.match(source('scripts/render-worker.mjs'), /\/frame\//)
  assert.match(source('scripts/render-worker.mjs'), /data-server-rendered/)
})

test('every example and every block state has a preview address under a shared frame page', () => {
  const examples = exampleFrameRoutes()
  const blocks = blockFrameRoutes()
  assert.ok(examples.includes('/frame/example/chart/default'))
  assert.ok(blocks.includes('/frame/block/auth/auth-sign-in/login'))
  for (const route of [...examples, ...blocks])
    assert.ok(
      FRAME_SHELLS.some((shell) => route.startsWith(`${shell}/`)),
      route
    )
})

test('the code drawer opens its example in a new tab centred, as the gallery card shows it', () => {
  assert.match(source('src/components/example-code-drawer.vue'), /\?view=centered`/)
  const page = source('src/pages/example-frame-page.vue')
  assert.match(page, /route\.query\.view === 'centered'/)
  assert.match(page, /centerChildren\(bodyEl\.value\)/)
  assert.match(page, /data-\[view=centered\]:items-center-safe/)
})
