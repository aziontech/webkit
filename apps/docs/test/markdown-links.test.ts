import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { logoFiles, redirectPages } from '../plugins/docs-plugin.ts'
import { siteMarkdown, siteMarkdownPaths } from '../plugins/llms-pages.ts'
import { CATALOG_DIR, RULES, SKILLS } from '../plugins/paths.ts'
import { pageRoutes } from '../plugins/routes.ts'

const { catalogPointerProblems, catalogPointers, linkTargets, markdownLinkProblems } =
  await import('../scripts/lib/markdown-links.mjs')

function dist(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'docs-links-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  return dir
}

function withDist(files: Record<string, string>, check: (dir: string) => void) {
  const dir = dist(files)
  try {
    check(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

test('a tree whose every link resolves passes', () => {
  withDist(
    {
      'components/button/index.html': '<p>Button</p>',
      'foundations/icons/index.html': '<p>Icons</p>',
      'catalog.json': '{}',
      'components/button.md': [
        '[Icon button](icon-button.md#api)',
        '[Icons](../foundations/icons.md)',
        '[Catalog](/catalog.json)',
        '[Page](https://design.azion.run/components/button)',
        '[Demo](/demos/console)',
        '[Vendor](https://example.com/docs)',
        'See https://design.azion.run/foundations/icons.',
        '`[not a link](missing.md)`',
        '```md\n[inside a fence](missing.md)\n```',
        '[template](/brand/<page>.md)'
      ].join('\n\n'),
      'components/icon-button.md': '# Icon button',
      'foundations/icons.md': '# Icons',
      'llms.txt': '- [Button](components/button.md)\n- [Brand](/brand/color.md)',
      'brand/color.md': '# Color'
    },
    (dir) => assert.deepEqual(markdownLinkProblems(dir), [])
  )
})

test('a broken relative, root, site or dead-host link fails with its file and target', () => {
  withDist(
    {
      'components/button/index.html': '<p>Button</p>',
      'components/button.md': [
        '[Gone](gone.md)',
        '[Old tree](/llms/components/button.md)',
        '[No page](https://design.azion.run/components/nothing)',
        '[Old host](https://design.azion.com/llms.txt)'
      ].join('\n'),
      'llms.txt': '[Up](../catalog.json)'
    },
    (dir) =>
      assert.deepEqual(markdownLinkProblems(dir).sort(), [
        'components/button.md: links /llms/components/button.md, and /llms/components/button.md is not in the build',
        'components/button.md: links gone.md, and /components/gone.md is not in the build',
        'components/button.md: links https://design.azion.com/llms.txt, a host that does not resolve (use https://design.azion.run)',
        'components/button.md: links https://design.azion.run/components/nothing, and /components/nothing is not in the build',
        'llms.txt: links ../catalog.json, and /catalog.json is not in the build'
      ])
  )
})

test('links inside code are not links', () => {
  assert.deepEqual(linkTargets('`[a](b.md)` and\n\n```\n[c](d.md)\n```\n\n[e](f.md)'), ['f.md'])
})

test('every link in the Markdown the site serves resolves in the site it builds', () => {
  const files: Record<string, string> = {}
  for (const path of siteMarkdownPaths()) {
    const text = siteMarkdown(path)
    if (text !== null) files[path] = text
  }
  assert.ok(files['llms.txt'], 'the site serves /llms.txt')
  assert.ok(files['catalog.json'], 'the site serves /catalog.json')
  assert.ok(Object.keys(files).some((path) => /^components\/[a-z0-9-]+\.md$/.test(path)))
  for (const route of pageRoutes()) files[join(route, 'index.html').slice(1)] = '<p></p>'
  for (const { name } of logoFiles()) files[`logos/${name}`] = '<svg></svg>'
  for (const [from] of redirectPages()) files[join(from, 'index.html').slice(1)] = '<p></p>'
  withDist(files, (dir) => {
    if (existsSync(SKILLS)) cpSync(SKILLS, join(dir, 'skills'), { recursive: true })
    if (existsSync(RULES)) cpSync(RULES, join(dir, 'rules'), { recursive: true })
    if (existsSync(CATALOG_DIR)) cpSync(CATALOG_DIR, join(dir, 'catalog'), { recursive: true })
    assert.deepEqual(markdownLinkProblems(dir), [])
    assert.deepEqual(catalogPointerProblems(dir), [])
  })
})

test('catalog pointers are the File and file keys that hold a path', () => {
  assert.deepEqual(
    catalogPointers({
      valuesFile: 'catalog/tokens.json',
      imports: { button: { docsFile: 'catalog/components/button.json', profile: 'x' } },
      routes: [{ file: 'apps/demos/a.vue', name: 'A' }],
      fileName: 'not-a-pointer'
    }),
    ['catalog/tokens.json', 'catalog/components/button.json', 'apps/demos/a.vue']
  )
})

test('every catalog pointer into the mirrored catalog resolves', () => {
  withDist(
    {
      'catalog.json': JSON.stringify({
        valuesFile: 'catalog/tokens.json',
        imports: { button: { docsFile: 'catalog/components/button.json' } }
      }),
      'catalog/tokens.json': '{}',
      'catalog/components/button.json': JSON.stringify({ file: 'examples/button/default.vue' }),
      'catalog/blocks/view/view-table.json': JSON.stringify({
        variants: [{ file: 'blocks/view/view-table/variants/empty.vue' }]
      })
    },
    (dir) => assert.deepEqual(catalogPointerProblems(dir), [])
  )
})

test('a catalog pointer to a file the build does not hold fails with its file and path', () => {
  withDist(
    {
      'catalog.json': JSON.stringify({
        valuesFile: 'catalog/tokens.json',
        imports: { button: { docsFile: 'catalog/components/button.json' } }
      }),
      'catalog/components/button.json': JSON.stringify({ examplesFile: 'catalog/examples/x.json' }),
      'catalog/broken.json': '{'
    },
    (dir) =>
      assert.deepEqual(catalogPointerProblems(dir).sort(), [
        'catalog.json: points at catalog/tokens.json, and /catalog/tokens.json is not in the build',
        'catalog/broken.json: is not valid JSON',
        'catalog/components/button.json: points at catalog/examples/x.json, and /catalog/examples/x.json is not in the build'
      ])
  )
})
