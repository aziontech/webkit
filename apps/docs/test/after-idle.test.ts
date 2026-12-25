import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { afterIdle } from '../src/lib/after-idle.ts'

test('on the server the import starts at once', async () => {
  let calls = 0
  const load = afterIdle(async () => ++calls)
  assert.equal(await load(), 1)
  assert.equal(calls, 1)
})

test('in the browser the import waits for an idle period and runs once', async () => {
  const idle: (() => void)[] = []
  const globals = globalThis as Record<string, unknown>
  globals.window = globalThis
  globals.requestIdleCallback = (callback: () => void) => idle.push(callback)
  try {
    let calls = 0
    const load = afterIdle(async () => ++calls)
    const first = load()
    const second = load()
    await Promise.resolve()
    assert.equal(calls, 0)
    assert.equal(idle.length, 1)
    idle[0]?.()
    assert.equal(await first, 1)
    assert.equal(await second, 1)
    assert.equal(calls, 1)
  } finally {
    delete globals.window
    delete globals.requestIdleCallback
  }
})

test('the parts that hydrate on idle start their imports on idle', () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const shell = read('../src/components/docs-shell.vue')
  for (const name of ['loadSidebar', 'loadHeaderNav', 'loadHeaderSettings', 'loadSiteFooter'])
    assert.match(shell, new RegExp(`const ${name} = afterIdle\\(`))
  const page = read('../src/pages/component-gallery-page.vue')
  const idleParts = page.match(/hydrate: hydrateOnIdle\(\)/g)?.length ?? 0
  const idleLoaders = page.match(/loader: afterIdle\(/g)?.length ?? 0
  assert.ok(idleParts > 0)
  assert.equal(idleLoaders, idleParts)
  assert.doesNotMatch(read('../src/main.ts'), /^\s*void loadDocsShell\(\)/m)
})
