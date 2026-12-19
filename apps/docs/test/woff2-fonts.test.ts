import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'

import { woff2FontsPlugin, woff2Only } from '../plugins/woff2-fonts.ts'

const katexCss = () => {
  const require = createRequire(import.meta.resolve('@aziontech/ui/package.json'))
  return readFileSync(require.resolve(['katex', 'dist', 'katex.min.css'].join('/')), 'utf8')
}

test('keeps only the woff2 source of every KaTeX face', () => {
  const css = katexCss()
  const faces = css.match(/@font-face\{[^}]*\}/g) ?? []
  assert.ok(faces.length > 10)
  const trimmed = woff2Only(css)
  const kept = trimmed.match(/@font-face\{[^}]*\}/g) ?? []
  assert.equal(kept.length, faces.length)
  for (const face of kept) {
    assert.match(face, /\.woff2\) format\("woff2"\)/)
    assert.doesNotMatch(face, /\.(?:woff|ttf)\)/)
  }
})

test('leaves a woff2-only face and other stylesheets as they are', () => {
  const face = '@font-face{font-family:A;src:url(a.woff2) format("woff2")}'
  assert.equal(woff2Only(face), face)
  const plugin = woff2FontsPlugin()
  const transform = plugin.transform as (code: string, id: string) => unknown
  assert.equal(transform.call({}, face, '/app/src/styles/codicon.css'), null)
  assert.deepEqual(
    transform.call(
      {},
      '@font-face{src:url(a.woff2) format("woff2"),url(a.ttf) format("truetype")}',
      '/n/node_modules/katex/dist/katex.min.css?inline'
    ),
    { code: '@font-face{src:url(a.woff2) format("woff2")}', map: null }
  )
})
