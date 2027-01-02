import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const src = fileURLToPath(new URL('../src/', import.meta.url))
const read = (path: string) => readFileSync(`${src}${path}`, 'utf8')

const files = (dir: string, extension: string): string[] =>
  readdirSync(`${src}${dir}`, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? files(`${dir}${entry.name}/`, extension)
      : entry.name.endsWith(extension)
        ? [`${dir}${entry.name}`]
        : []
  )

test('a block page counts its states with a count template', () => {
  const page = read('pages/block-page.vue')
  assert.doesNotMatch(page, /toLowerCase\(\)\}`/)
  assert.match(page, /format\(block\.states\.length === 1 \? t\.stateCountOne : t\.stateCount/)
})

test('the docs chrome named in the A8 audit reads the catalog', () => {
  assert.match(read('pages/foundations-page.vue'), /:description="t\.foundationsLead"/)
  const demo = read('components/foundation-demo.vue')
  assert.doesNotMatch(demo, />\s*(Breakpoints|Containers and layout measures)\s*</)
  assert.doesNotMatch(demo, /caption="(Breakpoints|Containers)/)
  const assets = read('pages/assets-page.vue')
  for (const literal of [
    /^\s*Rendered by\s*$/m,
    /names · built to/,
    /title="Illustrations are deprecated"/,
    />Use</,
    /label: 'Motion o(n|ff)'/,
    /aria-label="Motion"/
  ])
    assert.doesNotMatch(assets, literal)
  assert.doesNotMatch(read('pages/component-gallery-page.vue'), /label: 'Import'/)
})

test('docs controls draw the focus ring through the theme utilities', () => {
  const handRolled = /focus-visible:(ring|outline)-\(--ring-color\)/
  const offenders = [...files('', '.vue'), ...files('', '.ts')].filter((path) =>
    handRolled.test(read(path))
  )
  assert.deepEqual(offenders, [])
})
