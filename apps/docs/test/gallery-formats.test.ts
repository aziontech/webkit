import assert from 'node:assert/strict'
import test from 'node:test'

import { getUsageExample, loadCatalogFrom } from '@aziontech/ui/catalog-queries'

import { buildComponent } from '../plugins/content.ts'
import {
  exampleTree,
  generativeEntry,
  generativeValidator,
  readGenerativeCatalog
} from '../plugins/generative-trees.ts'
import { CATALOG } from '../plugins/paths.ts'
import { exampleStem, usageExampleCall } from '../src/lib/usage-example.ts'

const EXPRESSIBLE = {
  button: [
    'default.vue',
    'secondary.vue',
    'outline.vue',
    'ghost.vue',
    'danger.vue',
    'link.vue',
    'sizes.vue',
    'disabled.vue',
    'with-icon.vue',
    'with-trailing-icon.vue'
  ],
  tag: [
    'default.vue',
    'accent.vue',
    'contrast.vue',
    'neutral.vue',
    'info.vue',
    'success.vue',
    'warning.vue',
    'danger.vue',
    'sizes.vue',
    'with-icon.vue'
  ]
}

for (const [name, files] of Object.entries(EXPRESSIBLE)) {
  test(`every ${name} example a tree can express gets one, and each passes validate_generative_tree`, async () => {
    const doc = await buildComponent(name)
    const catalog = readGenerativeCatalog()
    assert.ok(catalog)
    const validate = await generativeValidator()
    const dir = doc.exampleDir ?? ''
    const trees = await Promise.all(
      doc.examples.map(async (example) => ({
        file: example.file,
        tree: await exampleTree(dir, example.file)
      }))
    )
    const withTree = trees.filter((entry) => entry.tree)
    assert.deepEqual(withTree.map((entry) => entry.file).sort(), [...files].sort())
    for (const entry of withTree) assert.deepEqual(validate(entry.tree, catalog), [], entry.file)
    assert.equal(doc.generative, true)
    assert.ok(generativeEntry(name)?.props.includes('label'))
  })

  test(`the MCP call of each ${name} example returns that example`, async () => {
    const doc = await buildComponent(name)
    const catalog = loadCatalogFrom(CATALOG)
    for (const example of doc.examples) {
      const call = usageExampleCall(name, example.file)
      const [, stem = ''] = /example: "([^"]+)"/.exec(call) ?? []
      const options = { fromStory: true, example: stem }
      const result = getUsageExample(catalog, name, options)
      assert.equal(result.file, `examples/${doc.exampleDir}/${example.file}`, call)
      assert.equal(result.example?.stem, exampleStem(example.file), call)
    }
  })
}

test('an actionable component takes an action on every node of its trees', async () => {
  const doc = await buildComponent('button')
  for (const example of doc.examples)
    for (const node of (await exampleTree(doc.exampleDir ?? '', example.file)) ?? [])
      assert.ok(typeof node === 'object' && node.action?.name, example.file)
})
