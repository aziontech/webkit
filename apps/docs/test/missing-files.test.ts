import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'

import { isMissingFile, openWithFullLoad } from '../src/lib/missing-files.ts'

type Hook = (...args: unknown[]) => void

const globals = globalThis as Record<string, unknown>
let opened: string[] = []
let fail: Hook
let arrive: Hook

beforeEach(() => {
  opened = []
  const store = new Map<string, string>()
  globals.sessionStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key)
  }
  globals.location = { assign: (href: string) => opened.push(href) }
  openWithFullLoad({
    onError: (hook: Hook) => (fail = hook),
    afterEach: (hook: Hook) => (arrive = hook),
    resolve: (path: string) => ({ href: `/base${path}` })
  } as never)
})

afterEach(() => {
  delete globals.sessionStorage
  delete globals.location
})

const GONE = new TypeError('Failed to fetch dynamically imported module: https://example.com/a.js')

test('knows the message of every engine for a file that is gone', () => {
  assert.ok(isMissingFile(GONE))
  assert.ok(isMissingFile(new TypeError('error loading dynamically imported module: /a.js')))
  assert.ok(isMissingFile(new TypeError('Importing a module script failed.')))
  assert.ok(isMissingFile(new Error('Unable to preload CSS for /a.css')))
  assert.ok(!isMissingFile(new Error('boom')))
})

test('opens the page with a full load, once until a page arrives', () => {
  fail(GONE, { fullPath: '/x' })
  fail(GONE, { fullPath: '/x' })
  assert.deepEqual(opened, ['/base/x'])
  arrive({}, {}, undefined)
  fail(GONE, { fullPath: '/x' })
  assert.equal(opened.length, 2)
})

test('leaves every other error alone', () => {
  fail(new Error('boom'), { fullPath: '/x' })
  assert.deepEqual(opened, [])
})
