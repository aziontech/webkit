import assert from 'node:assert/strict'
import { test } from 'node:test'

import { type ModuleLinks, stableStartupModules } from '../plugins/chunk-groups.ts'

const graph: Record<string, ModuleLinks> = {
  main: { importedIds: ['app', 'util'], dynamicallyImportedIds: [] },
  app: { importedIds: ['provider', 'loader', 'util'], dynamicallyImportedIds: [] },
  loader: { importedIds: ['util'], dynamicallyImportedIds: ['button'] },
  provider: { importedIds: ['util'], dynamicallyImportedIds: [] },
  util: { importedIds: [], dynamicallyImportedIds: [] },
  button: { importedIds: ['util'], dynamicallyImportedIds: [] }
}

test('the shared chunk holds only startup modules with no lazy import below them', () => {
  const stable = stableStartupModules('main', (id) => graph[id] ?? null)
  assert.deepEqual([...stable].sort(), ['provider', 'util'])
})

test('a cycle that reaches a lazy import leaves the shared chunk whole', () => {
  const cyclic: Record<string, ModuleLinks> = {
    main: { importedIds: ['a', 'leaf'], dynamicallyImportedIds: [] },
    a: { importedIds: ['b'], dynamicallyImportedIds: [] },
    b: { importedIds: ['a'], dynamicallyImportedIds: ['page'] },
    leaf: { importedIds: [], dynamicallyImportedIds: [] }
  }
  const stable = stableStartupModules('main', (id) => cyclic[id] ?? null)
  assert.deepEqual([...stable], ['leaf'])
})
