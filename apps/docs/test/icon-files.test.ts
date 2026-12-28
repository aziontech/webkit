import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { buildAssets } from '../plugins/content.ts'
import { iconSvgs } from '../plugins/docs-plugin.ts'
import { standaloneSvg } from '../src/lib/icon-files.ts'

const { icons } = buildAssets()
const drawings: Record<string, Record<string, string>> = Object.fromEntries(
  [...new Set(icons.map((icon) => icon.category))].map((name) => [name, iconSvgs(name)])
)

test('every icon of the page has a drawing to copy or download', () => {
  assert.ok(icons.length > 700)
  for (const icon of icons)
    assert.match(drawings[icon.category]?.[icon.class] ?? '', /<svg[^>]*>/, icon.class)
})

test('every saved SVG stands alone: namespace, viewBox and the chosen size, once each', () => {
  for (const [name, source] of Object.values(drawings).flatMap(Object.entries)) {
    const tag = /<svg[^>]*>/.exec(standaloneSvg(source, { size: 48 }))?.[0] ?? ''
    assert.equal(tag.match(/\sxmlns="/g)?.length, 1, name)
    assert.equal(tag.match(/\sviewBox="[\d.\s-]+"/g)?.length, 1, name)
    assert.match(tag, /\swidth="48" height="48"/, name)
  }
})

test('an icon keeps the size of its drawing and takes the color only when one is chosen', () => {
  const source = '<svg width="14" height="14" fill="currentColor"><path stroke-width="2"/></svg>'
  const plain = standaloneSvg(source, { size: 24 })
  assert.match(plain, /viewBox="0 0 14 14"/)
  assert.match(plain, /fill="currentColor"/)
  assert.match(plain, /stroke-width="2"/)
  assert.match(standaloneSvg(source, { color: '#f3652b' }), /fill="#f3652b"/)
  const logo = '<svg width="24" height="24" viewBox="0 0 24 24"><path fill="#61dafb"/></svg>'
  assert.match(standaloneSvg(logo, { color: '#000000' }), /fill="#61dafb"/)
})

test('the drawings load only when an icon is saved or copied as a file', () => {
  const view = readFileSync(new URL('../src/components/icons-view.vue', import.meta.url), 'utf8')
  assert.match(view, /action\.value !== 'class'\) iconSvgs\[icon\.category\]/)
  assert.match(view, /if \(action\.value === 'class'\) return copyValue\(icon\.class\)/)
})
