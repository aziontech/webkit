import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix, relative } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { pathPattern } from '../../src/cli/demos.js'
import { SITE_URL } from '../../scripts/build-llms.mjs'

const PKG = fileURLToPath(new URL('../../', import.meta.url))
const LLMS = join(PKG, 'llms')

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, out)
    else out.push(path)
  }
  return out
}

const files = Object.fromEntries(
  walk(LLMS).map((file) => [relative(LLMS, file).split('\\').join('/'), readFileSync(file, 'utf8')])
)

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
