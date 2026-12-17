import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { buildLlms } from '../../../packages/ui/scripts/build-llms.mjs'
import { inlineLlmsPages } from '../plugins/llms-pages.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('the site serves block and component pages with their code inlined, the package names the files', () => {
  const pages = inlineLlmsPages()
  assert.match(pages['blocks/view/view-table.md'] ?? '', /^## Code \(`Default`\)\n\n```vue\n/m)
  assert.match(
    pages['components/table.md'] ?? '',
    /^### Default\n\nUse the compound API[^\n]*\n\n```vue\n/m
  )
  assert.match(
    pages['components/button.md'] ?? '',
    /^### Variants\n\n#### Default\n\nThe primary action[^\n]*\n\n```vue\n/m
  )
  assert.doesNotMatch(pages['components/button.md'] ?? '', /^File: `/m)
  const shipped = read('../../../packages/ui/llms/blocks/view/view-table.md')
  assert.doesNotMatch(shipped, /^## Code \(/m)
  assert.match(shipped, /^- `blocks\/view\/view-table\/view-table\.vue` \(`Default`\)$/m)
  const plugin = read('../plugins/docs-plugin.ts')
  assert.match(plugin, /writeFileSync\(join\(out, 'llms', file\), text\)/)
  assert.match(plugin, /inlineLlmsPages\(\)\[url\.slice\('\/llms\/'\.length\)\]/)
})

test('the inlined pages the site builds from the shipped llms files match the library build byte for byte', () => {
  const pages = inlineLlmsPages()
  const reference = Object.entries(buildLlms(undefined, { inline: true })).filter(([file]) =>
    /^(blocks\/.+|components\/[a-z0-9-]+)\.md$/.test(file)
  )
  assert.equal(Object.keys(pages).length, reference.length)
  for (const [file, text] of reference) assert.equal(pages[file], text, file)
})
