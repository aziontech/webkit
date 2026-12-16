import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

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
