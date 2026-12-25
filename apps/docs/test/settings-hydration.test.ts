import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { nextTick } from 'vue'

const HERE = dirname(fileURLToPath(import.meta.url))
const source = (file: string) => readFileSync(resolve(HERE, '../src', file), 'utf8')

test('a saved theme is applied only after the shell has hydrated', () => {
  const app = source('app.vue')
  assert.match(
    app,
    /<DocsShell[^>]*@hydrated="restore"/,
    'the shell does not hand over the restore'
  )
  const shell = source('components/docs-shell.vue')
  assert.match(shell, /emit\('hydrated'\)/, 'the shell never reports that it has hydrated')
})

test('a frame has no server markup to match, so it restores its settings in setup', () => {
  assert.match(source('app.vue'), /!import\.meta\.env\.SSR && route\.meta\.bare === true\) restore/)
})

test('a docs page reads no language from storage: only a frame takes one, from its address', () => {
  const settings = source('lib/settings.ts')
  assert.match(settings, /\?lang=|get\('lang'\)/)
  assert.doesNotMatch(settings, /pathLocale|navigator\.language/)
})

test('with the System theme the page follows a device theme change, and a picked theme stays', async () => {
  const device = Object.assign(new EventTarget(), { matches: false })
  const root = { dataset: {} as Record<string, string>, lang: '' }
  const stubs = { matchMedia: () => device, document: { documentElement: root } }
  const change = async (matches: boolean) => {
    device.dispatchEvent(Object.assign(new Event('change'), { matches }))
    await nextTick()
  }
  Object.assign(globalThis, stubs)
  try {
    const { resolvedTheme, restoreSettings, settings } = await import('../src/lib/settings.ts')
    restoreSettings(new URLSearchParams('theme=system'))
    assert.equal(root.dataset.theme, 'light')
    await change(true)
    assert.equal(root.dataset.theme, 'dark')
    assert.equal(resolvedTheme('system'), 'dark')
    settings.theme = 'dark'
    await change(false)
    assert.equal(root.dataset.theme, 'dark')
  } finally {
    for (const name of Object.keys(stubs)) Reflect.deleteProperty(globalThis, name)
  }
})
