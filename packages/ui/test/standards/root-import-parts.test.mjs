import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const PKG_ROOT = new URL('../..', import.meta.url).pathname

const vueFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return vueFiles(path)
    return entry.name.endsWith('.vue') ? [path] : []
  })

export const rootImportsWithParts = (source) => {
  const imports = [...source.matchAll(/import\s+(\w+)\s+from\s+'@aziontech\/ui\/[\w-]+-root'/g)]
  return imports.map((match) => match[1]).filter((name) => source.includes(`<${name}.`))
}

test('an example or block that writes Root.Part imports the compound, not the -root entry', () => {
  const found = ['examples', 'blocks']
    .flatMap((dir) => vueFiles(join(PKG_ROOT, dir)))
    .flatMap((file) =>
      rootImportsWithParts(readFileSync(file, 'utf8')).map(
        (name) => `${relative(PKG_ROOT, file)}: ${name}`
      )
    )
  assert.deepEqual(found, [])
})

test('a -root import used with dot notation is reported, the compound import is not', () => {
  const root =
    "<script setup>\nimport Tabs from '@aziontech/ui/tabs-root'\n</script>\n<template><Tabs.List /></template>\n"
  assert.deepEqual(rootImportsWithParts(root), ['Tabs'])
  const compound =
    "<script setup>\nimport Tabs from '@aziontech/ui/tabs'\n</script>\n<template><Tabs.List /></template>\n"
  assert.deepEqual(rootImportsWithParts(compound), [])
  const alone =
    "<script setup>\nimport Tabs from '@aziontech/ui/tabs-root'\n</script>\n<template><Tabs /></template>\n"
  assert.deepEqual(rootImportsWithParts(alone), [])
})
