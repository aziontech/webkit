import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { scanMarkdown } from '../../../packages/ui/scripts/lib/docs-markdown.mjs'
import { LOGO_INKS, logoFiles } from '../scripts/lib/logo-files.mjs'

const SVG_ROOT = fileURLToPath(new URL('../../../packages/ui/src/svg/azion', import.meta.url))
const OUT = new URL('../content/brand/logo-files/', import.meta.url)
const files = logoFiles(SVG_ROOT)

test('the logo files match the library drawings (run build:logo-files after a drawing changes)', () => {
  const onDisk = readdirSync(OUT).filter((name) => name.endsWith('.svg'))
  assert.deepEqual(onDisk.sort(), Object.keys(files).sort())
  for (const [name, body] of Object.entries(files)) {
    assert.equal(readFileSync(new URL(name, OUT), 'utf8'), body, `${name} is stale`)
  }
})

test('every lockup ships in the orange, dark and light inks of the Brand Book', () => {
  assert.deepEqual(LOGO_INKS, { orange: '#F3652B', dark: '#1E1E1E', light: '#F2F2F2' })
  for (const lockup of ['default', 'reduced', 'extended', 'tagline']) {
    const names = Object.keys(files).filter((name) => name.startsWith(`azion-logo-${lockup}-`))
    assert.ok(names.includes(`azion-logo-${lockup}-dark.svg`), `${lockup} dark`)
    assert.ok(names.includes(`azion-logo-${lockup}-light.svg`), `${lockup} light`)
    assert.ok(
      names.some((name) => name.includes('-orange')),
      `${lockup} orange`
    )
  }
})

test('a one-ink file uses one colour, and no file keeps a variable colour', () => {
  for (const [name, body] of Object.entries(files)) {
    assert.ok(!body.includes('currentColor'), `${name} keeps currentColor`)
    assert.ok(!body.includes('$attrs'), `${name} keeps a Vue binding`)
    assert.match(body, /<title>Azion<\/title>/, `${name} has no title`)
    const fills = new Set([...body.matchAll(/<path[^>]*?fill="([^"]+)"/gs)].map((m) => m[1]))
    const ink = /-(dark|light)\.svg$/.exec(name.replace(/-orange-on-(dark|light)/, ''))?.[1]
    if (ink === 'dark') assert.deepEqual([...fills], [LOGO_INKS.dark], name)
    if (ink === 'light') assert.deepEqual([...fills], [LOGO_INKS.light], name)
    if (name.includes('-orange-on-')) assert.ok(fills.has(LOGO_INKS.orange), name)
  }
})

test('the tagline lockup spells the tagline in full', () => {
  assert.ok(files['azion-logo-tagline-orange-on-dark.svg'])
  assert.ok(
    files['azion-logo-tagline-dark.svg'].length > files['azion-logo-default-dark.svg'].length
  )
})

test('the Brand and Content sources use Do / Don’t and no task list', () => {
  const root = fileURLToPath(new URL('../content/', import.meta.url))
  const pages = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
    (name) => name.endsWith('.md') && !name.endsWith('README.md')
  )
  assert.ok(pages.length >= 11)
  const findings = pages.flatMap((name) =>
    scanMarkdown(readFileSync(`${root}${name}`, 'utf8'), { rendered: true }).map(
      (finding) => `${name}:${finding.line} ${finding.message}`
    )
  )
  assert.deepEqual(findings, [])
})
