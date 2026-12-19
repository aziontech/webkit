import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { buildLlms } from '../../../packages/ui/scripts/build-llms.mjs'
import { inlineLlmsPages, siteMarkdown, siteMarkdownPaths } from '../plugins/llms-pages.ts'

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
  assert.equal(siteMarkdown('/components/button.md'), pages['components/button.md'])
  assert.equal(siteMarkdown('blocks/view/view-table.md'), pages['blocks/view/view-table.md'])
})

test('the site mirrors the package llms tree at its root, with no llms prefix', () => {
  const paths = siteMarkdownPaths()
  for (const path of ['llms.txt', 'llms-full.txt', 'catalog.json', 'components/button.json'])
    assert.ok(paths.includes(path), path)
  assert.ok(paths.some((path) => path.startsWith('foundations/')))
  assert.ok(paths.some((path) => path.startsWith('brand/')))
  assert.ok(paths.some((path) => path.startsWith('content/')))
  assert.ok(!paths.some((path) => path.startsWith('llms/')))
  assert.equal(siteMarkdown('/llms/components/button.md'), null)
  assert.equal(siteMarkdown('/components/../../package.json'), null)
  assert.equal(siteMarkdown('/components/button'), null)
  assert.match(siteMarkdown('/llms.txt') ?? '', /^## Brand and content$/m)
  assert.match(siteMarkdown('/llms.txt') ?? '', /\]\(\/brand\/color\.md\)/)
  const plugin = read('../plugins/docs-plugin.ts')
  assert.match(plugin, /for \(const path of siteMarkdownPaths\(\)\)/)
  assert.match(plugin, /siteMarkdown\(url\)/)
  assert.doesNotMatch(plugin, /'\/llms\/'|join\(out, 'llms'/)
})

test('the inlined pages the site builds from the shipped llms files match the library build byte for byte', () => {
  const pages = inlineLlmsPages()
  const reference = Object.entries(buildLlms(undefined, { inline: true })).filter(([file]) =>
    /^(blocks\/.+|components\/[a-z0-9-]+(?:\/examples)?)\.md$/.test(file)
  )
  assert.equal(Object.keys(pages).length, reference.length)
  for (const [file, text] of reference) assert.equal(pages[file], text, file)
})
