import assert from 'node:assert/strict'
import { test } from 'node:test'

import { tailwindPerSheet } from '../plugins/tailwind-per-sheet.ts'

test('the build compiles each stylesheet with its own Tailwind and the dev server keeps the stock plugin', () => {
  const plugins = tailwindPerSheet()
  const build = plugins.filter((plugin) => plugin.apply === 'build')
  const serve = plugins.filter((plugin) => plugin.apply === 'serve')
  assert.deepEqual(
    build.map((plugin) => plugin.name),
    ['docs-tailwind-per-sheet']
  )
  assert.deepEqual(serve.map((plugin) => plugin.name).sort(), [
    '@tailwindcss/vite:generate:serve',
    '@tailwindcss/vite:scan'
  ])
  const transform = build[0].transform
  assert.ok(transform && typeof transform === 'object' && transform.filter)
})
