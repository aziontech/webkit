import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { buildLlms } from '../../../packages/ui/scripts/build-llms.mjs'
import { inlineLlmsPages, siteMarkdown, siteMarkdownPaths } from '../plugins/llms-pages.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
let built: Record<string, string> | undefined
const library = () =>
  (built ??= Object.fromEntries(Object.entries(buildLlms(undefined, { inline: true }))))

test('the site serves block and component pages with their code inlined, the package names the files', () => {
  const pages = inlineLlmsPages()
  assert.match(pages['blocks/view/view-table/code.md'] ?? '', /^## Code \(`Default`\)\n\n```vue\n/m)
  assert.match(
    pages['blocks/view/view-table/code.md'] ?? '',
    /^## `parts\/[a-z-]+\.vue`\n\n```vue\n/m
  )
  assert.equal(pages['blocks/view/view-table.md'], undefined)
  assert.match(
    pages['components/table.md'] ?? '',
    /^### Default\n\nUse the compound API[^\n]*\n\n```vue\n/m
  )
  assert.match(
    pages['components/button.md'] ?? '',
    /^### Variants\n\n#### Default\n\nThe primary action[^\n]*\n\n```vue\n/m
  )
  assert.doesNotMatch(pages['components/button.md'] ?? '', /^File: `/m)
  const shipped = read('../../../packages/ui/llms/blocks/view/view-table/code.md')
  assert.doesNotMatch(shipped, /^## Code \(/m)
  assert.match(shipped, /^- `blocks\/view\/view-table\/view-table\.vue` \(`Default`\)$/m)
  const main = read('../../../packages/ui/llms/blocks/view/view-table.md')
  assert.doesNotMatch(main, /^```vue$/m)
  assert.match(main, /\]\(view-table\/code\.md\)/)
  assert.equal(siteMarkdown('/components/button.md'), pages['components/button.md'])
  assert.equal(siteMarkdown('blocks/view/view-table.md'), main)
  assert.equal(
    siteMarkdown('blocks/view/view-table/code.md'),
    pages['blocks/view/view-table/code.md']
  )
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
  const reference = Object.entries(library()).filter(([file]) =>
    /^(blocks\/.+\/code(?:-\d+)?|components\/[a-z0-9-]+(?:\/examples)?)\.md$/.test(file)
  )
  assert.equal(Object.keys(pages).length, reference.length)
  for (const [file, text] of reference) assert.equal(pages[file], text, file)
})

test('every page the site serves fits its character budget once the code is inlined, with a contents list over the target', () => {
  for (const [file, text] of Object.entries(library())) {
    if (!/^(?:blocks|components)\/.+\.md$/.test(file)) continue
    const split = /\/(?:examples|code(?:-\d+)?|api)\.md$/.test(file)
    assert.ok(text.length <= (split ? 100_000 : 48_000), `${file}: ${text.length}`)
    const headings = text.replace(/^(`{3,})[\s\S]*?^\1/gm, '').match(/^## /gm) ?? []
    if (text.length <= 20_000 || headings.length < 3) continue
    const contents = text.indexOf('\nOn this page: ')
    assert.ok(
      contents > 0 && contents < text.search(/\n## /),
      `${file} opens with no contents list`
    )
  }
})
