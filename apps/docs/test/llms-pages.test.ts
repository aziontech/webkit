import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

import { buildLlms } from '../../../packages/ui/scripts/build-llms.mjs'
import {
  brandContentLlms,
  inlineLlmsPages,
  MOVED_MARKDOWN,
  siteLlmsTxt,
  siteMarkdown,
  siteMarkdownPaths
} from '../plugins/llms-pages.ts'
import { SKILLS } from '../plugins/paths.ts'

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8')
let built: Record<string, string> | undefined
const library = () =>
  (built ??= Object.fromEntries(Object.entries(buildLlms(undefined, { inline: true }))))
let shipped: Record<string, string> | undefined
const packageBuild = () => (shipped ??= Object.fromEntries(Object.entries(buildLlms())))

test('the site serves block and component pages with their code inlined, the package names the files', () => {
  const pages = inlineLlmsPages()
  assert.match(
    pages['blocks/view/view-ticket-inbox/code.md'] ?? '',
    /^## Code \(`Default`\)\n\n```vue\n/m
  )
  assert.match(
    pages['blocks/view/view-ticket-inbox/code.md'] ?? '',
    /^## `parts\/[a-z-]+\.vue`\n\n```vue\n/m
  )
  assert.equal(pages['blocks/view/view-ticket-inbox.md'], undefined)
  assert.match(pages['components/table.md'] ?? '', /\]\(table\/examples\.md\)/)
  assert.match(
    pages['components/table/examples.md'] ?? '',
    /^## Default\n\nUse the compound API[^\n]*\n\n```vue\n/m
  )
  assert.match(
    pages['components/button.md'] ?? '',
    /^### Variants\n\n#### Default\n\nThe primary action[^\n]*\n\n```vue\n/m
  )
  assert.doesNotMatch(pages['components/button.md'] ?? '', /^File: `/m)
  const shipped = read('../../../packages/ui/llms/blocks/view/view-ticket-inbox/code.md')
  assert.doesNotMatch(shipped, /^## Code \(/m)
  assert.match(
    shipped,
    /^- `blocks\/view\/view-ticket-inbox\/view-ticket-inbox\.vue` \(`Default`\)$/m
  )
  const main = read('../../../packages/ui/llms/blocks/view/view-ticket-inbox.md')
  assert.doesNotMatch(main, /^## Code \(/m)
  const guidelines = read('../../../packages/ui/blocks/view/view-ticket-inbox/guidelines.md')
  for (const [sample] of main.matchAll(/^```vue$[\s\S]*?^```$/gm))
    assert.ok(
      guidelines.includes(sample),
      'a code block on the page is not a sample of the guidelines'
    )
  assert.match(main, /\]\(view-ticket-inbox\/code\.md\)/)
  assert.equal(siteMarkdown('/components/button.md'), pages['components/button.md'])
  assert.equal(siteMarkdown('blocks/view/view-ticket-inbox.md'), main)
  assert.equal(
    siteMarkdown('blocks/view/view-ticket-inbox/code.md'),
    pages['blocks/view/view-ticket-inbox/code.md']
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
  for (const [from, to] of Object.entries(MOVED_MARKDOWN)) {
    assert.equal(paths.filter((path) => path === from).length, 1, from)
    assert.ok(siteMarkdown(from), from)
    assert.equal(siteMarkdown(from), siteMarkdown(to), from)
  }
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
    /^(blocks\/.+\/code(?:-\d+)?|components\/[a-z0-9-]+(?:\/examples(?:-\d+)?)?)\.md$/.test(file)
  )
  assert.equal(Object.keys(pages).length, reference.length)
  for (const [file, text] of reference) assert.equal(pages[file], text, file)
})

test('the site llms.txt is the package llms.txt as the library builds it with site links, followed by the brand and content pages', () => {
  const site = siteLlmsTxt(packageBuild()['llms.txt'] ?? '')
  assert.equal(site, `${library()['llms.txt']}\n${brandContentLlms()}`)
  assert.ok(site.length <= 30_000, `llms.txt: ${site.length} over its 30k target`)
  assert.match(site, /^## Brand and content$/m)
  assert.doesNotMatch(site, /\]\(\.\.\//)
  assert.doesNotMatch(site, /github\.com\/aziontech\/webkit\/blob\/main\/skills\//)
})

test('every skill the site llms.txt links is a file the site serves under /skills/', () => {
  const site = library()['llms.txt'] ?? ''
  const links = [...site.matchAll(/\]\(\/skills\/([^)#\s]+)\)/g)].map((m) => m[1] as string)
  assert.ok(links.length > 10, 'the Patterns section links the skills')
  const missing = links.filter((path) => !existsSync(join(SKILLS, path)))
  assert.deepEqual(missing, [])
  const plugin = read('../plugins/docs-plugin.ts')
  assert.match(plugin, /\{ prefix: '\/skills\/', dir: SKILLS \}/)
  assert.match(plugin, /cpSync\(SKILLS, join\(out, 'skills'\)/)
})

test('every page the site serves fits its target once the code is inlined, with a contents list over 20k', () => {
  for (const [file, text] of Object.entries(library())) {
    if (!/^(?:blocks|components)\/.+\.md$/.test(file)) continue
    const split = /\/(?:(?:examples|code)(?:-\d+)?|api)\.md$/.test(file)
    assert.ok(text.length <= (split ? 48_000 : 40_000), `${file}: ${text.length}`)
    const headings = text.replace(/^(`{3,})[\s\S]*?^\1/gm, '').match(/^## /gm) ?? []
    if (text.length <= 20_000 || headings.length < 3) continue
    const contents = text.indexOf('\nOn this page: ')
    assert.ok(
      contents > 0 && contents < text.search(/\n## /),
      `${file} opens with no contents list`
    )
  }
})

test('the contents list of a site page names its anchors as the library does', async () => {
  const { anchorOf } = await import('../plugins/llms-pages.ts')
  const library = await import('../../../packages/ui/scripts/lib/anchors.mjs')
  for (const heading of [
    '`parts/version-bar.vue`',
    'Code (`Login`)',
    '3. The boundary — `Esc`',
    'Português_1',
    '[Select](select.md) and more'
  ])
    assert.equal(anchorOf(heading), library.anchorOf(heading), heading)
})
