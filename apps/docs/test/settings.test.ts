import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

const KEY = 'azion-ui-docs:'
const store = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value)
  }
})

let load = 0
const freshSettings = (): Promise<typeof import('../src/lib/settings.ts')> =>
  import(`../src/lib/settings.ts?load=${(load += 1)}`)

beforeEach(() => store.clear())

test('a choice made before the restore wins over the saved one and is saved', async () => {
  const { persistSettings, restored, restoreSettings, settings } = await freshSettings()
  store.set(`${KEY}theme`, 'light')
  store.set(`${KEY}dir`, 'rtl')
  store.set(`${KEY}shortcuts`, 'off')
  persistSettings()
  settings.theme = 'dark'
  assert.equal(store.get(`${KEY}theme`), 'dark')
  assert.equal(store.get(`${KEY}dir`), 'rtl', 'the untouched settings keep their saved value')
  assert.equal(restored.value, false)
  restoreSettings()
  assert.equal(restored.value, true)
  assert.equal(settings.theme, 'dark')
  assert.equal(settings.dir, 'rtl')
  assert.equal(settings.shortcuts, false)
})

test('the restore itself saves nothing, and later changes are saved', async () => {
  const { persistSettings, restoreSettings, settings } = await freshSettings()
  store.set(`${KEY}dir`, 'rtl')
  persistSettings()
  restoreSettings()
  assert.deepEqual([...store], [[`${KEY}dir`, 'rtl']])
  settings.dir = 'ltr'
  settings.shortcuts = false
  assert.equal(store.get(`${KEY}dir`), 'ltr')
  assert.equal(store.get(`${KEY}shortcuts`), 'off')
})
