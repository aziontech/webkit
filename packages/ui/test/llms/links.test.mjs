import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { pathPattern } from '../../src/cli/demos.js'
import { buildLlms, SITE_URL } from '../../scripts/build-llms.mjs'
import { deadAnchors, pageAnchors, resolveAnchors } from '../../scripts/lib/anchors.mjs'

const PKG = fileURLToPath(new URL('../../', import.meta.url))

const files = buildLlms()

function prose(text) {
  return text.replace(/^\s*(`{3,})[\s\S]*?^\s*\1/gm, '').replace(/`[^`\n]*`/g, '')
}

function links(text) {
  return [...prose(text).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1])
}

const SITE_PATHS = [
  /^\/$/,
  /^\/(?:llms|llms-full|llms-full-site)\.txt$/,
  /^\/catalog\.json$/,
  /^\/components\/[a-z0-9-]+(?:\.md|\.json)?$/,
  /^\/components\/[a-z0-9-]+\/[a-z0-9-]+\.md$/,
  /^\/blocks\/[a-z0-9-]+\/[a-z0-9-]+(?:\.md)?$/,
  /^\/blocks\/[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+\.md$/,
  /^\/foundations\/[a-z0-9-]+(?:\.md)?$/,
  /^\/composables\/[a-z0-9-]+(?:\.md)?$/,
  /^\/(?:brand|content)\/[a-z0-9<>-]+(?:\.md)?$/,
  /^\/product-ui\/demos(?:\/[a-z0-9-]+)?\.md$/,
  /^\/(?:ai|patterns|product-ui|foundations|components|blocks)(?:\/[a-z0-9-]+)*$/
]

const DEMO_ROUTES = JSON.parse(readFileSync(join(PKG, 'catalog/demos.json'), 'utf8')).routes.map(
  (route) => pathPattern(route.path)
)

const opensDemo = (path) =>
  path === '/demos' ||
  (path.startsWith('/demos/') && DEMO_ROUTES.some((re) => re.test(path.slice('/demos'.length))))

const REPO = join(PKG, '../..')
const pkgFiles = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8')).files

function bundled(target) {
  const match = /^\.\.\/(skills|rules|agents|fragments)\/(.+)$/.exec(target)
  return Boolean(match && pkgFiles.includes(match[1]) && existsSync(join(REPO, match[1], match[2])))
}

test('a link out of llms/ into the AI bundle resolves only to a file the package ships', () => {
  assert.equal(bundled('../skills/azion-ui-form/SKILL.md'), true)
  assert.equal(bundled('../skills/azion-ui-nothing/SKILL.md'), false)
  assert.equal(bundled('../src/index.ts'), false)
})

test('every relative link under llms/ resolves to a page in llms/, to catalog.json or to the AI bundle', () => {
  const dead = []
  for (const [file, text] of Object.entries(files)) {
    if (!/\.(?:md|txt|json)$/.test(file)) continue
    for (const href of links(text)) {
      const path = href.split('#')[0]
      if (!path || /^[a-z]+:/.test(path) || path.startsWith('/')) continue
      const target = posix.normalize(posix.join(posix.dirname(file), path))
      const inside = !target.startsWith('..') && target in files
      const catalog = target === '../catalog.json' && existsSync(join(PKG, 'catalog.json'))
      if (!inside && !catalog && !bundled(target)) dead.push(`${file} → ${href}`)
    }
  }
  assert.deepEqual(dead, [])
})

const shippedAnchors = (path) => {
  const file = join(REPO, path.replace(/^\.\.\//, ''))
  return bundled(path) && path.endsWith('.md') ? pageAnchors(readFileSync(file, 'utf8')) : null
}

test('every anchor in a link under llms/ is a heading of the page it opens', () => {
  assert.deepEqual(deadAnchors(files, shippedAnchors), [])
})

test('the anchor check fails a heading that is not on the page and reads headings as GitHub does', () => {
  const pages = {
    'components/tree.md': '# Tree\n\n[States](#states) [Gone](#gone) `[code](#nope)`\n\n## States',
    'components/tabs.md':
      '# Tabs\n\n[Up](tree.md#states) [Down](tree.md#nothing)\n\n```md\n## Not a heading\n```\n\n[In code](#not-a-heading)'
  }
  assert.deepEqual(deadAnchors(pages), [
    'components/tree.md → #gone',
    'components/tabs.md → tree.md#nothing',
    'components/tabs.md → #not-a-heading'
  ])
  const headings = '## 3. The boundary — `Esc` & "keys"\n## Do\n## Do\n## Português'
  assert.deepEqual(
    [...pageAnchors(headings)],
    ['3-the-boundary--esc--keys', 'do', 'do-1', 'português']
  )
})

test('an anchor whose section moved to a split page follows it, both ways', () => {
  const out = resolveAnchors({
    'components/tree.md': '# Tree\n\n[API](#props)\n\n## v-model',
    'components/tree/api.md': '# Tree API\n\n[Model](#v-model) [Here](#props)\n\n## Props',
    'components/tabs.md': '# Tabs\n\n[Props](tree.md#props) [Gone](tree.md#gone)'
  })
  assert.match(
    out['components/tree/api.md'],
    /\[Model\]\(\.\.\/tree\.md#v-model\) \[Here\]\(#props\)/
  )
  assert.match(out['components/tree.md'], /\[API\]\(tree\/api\.md#props\)/)
  assert.match(out['components/tabs.md'], /\(tree\/api\.md#props\) \[Gone\]\(tree\.md#gone\)/)
})

test('the live site is design.azion.run, and every link to it has a path the site serves', () => {
  assert.equal(SITE_URL, 'https://design.azion.run')
  const bad = []
  for (const [file, text] of Object.entries(files)) {
    for (const m of text.matchAll(/https?:\/\/design\.azion\.(?:run|com)(\/[^\s)`"'>]*)?/g)) {
      const path = (m[1] ?? '/').split(/[?#]/)[0].replace(/[.,;:]+$/, '')
      if (m[0].includes('design.azion.com')) bad.push(`${file}: ${m[0]} (old host)`)
      else if (path.startsWith('/llms/'))
        bad.push(`${file}: ${m[0]} (no /llms/ prefix on the site)`)
      else if (!SITE_PATHS.some((re) => re.test(path)) && !opensDemo(path))
        bad.push(`${file}: ${m[0]}`)
    }
  }
  assert.deepEqual(bad, [])
})

test('llms.txt links catalog.json where the package ships it', () => {
  assert.match(files['llms.txt'], /\]\(\.\.\/catalog\.json\)/)
  assert.ok(existsSync(join(PKG, 'catalog.json')))
  const pkg = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8'))
  assert.ok(pkg.files.includes('catalog.json'))
})
