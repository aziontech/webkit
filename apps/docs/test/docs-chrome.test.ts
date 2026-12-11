import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import { ENGLISH_ONLY_KEYS, KEEP_ENGLISH_KEYS } from '../src/lib/areas.ts'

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

function topLevelKeys(path: string, opening: RegExp): Set<string> {
  const text = read(path)
  const start = text.search(opening)
  assert.ok(start >= 0, `${path} catalog`)
  const end = text.indexOf('\n}', start)
  const body = text.slice(start, end)
  return new Set([...body.matchAll(/^ {2}([A-Za-z0-9]+):/gm)].map((match) => match[1] ?? ''))
}

test('every English docs string is translated, or listed as one that stays English', () => {
  const en = topLevelKeys('lib/i18n.ts', /^export const en = \{/m)
  const english = new Set<string>([...ENGLISH_ONLY_KEYS, ...KEEP_ENGLISH_KEYS])
  for (const key of KEEP_ENGLISH_KEYS) assert.ok(en.has(key), `${key} is an English key`)
  for (const [path, opening] of [
    ['lib/i18n-pt-br.ts', /^export const ptBR: Messages = \{/m],
    ['lib/i18n-es.ts', /^export const es: Messages = \{/m]
  ] as const) {
    const translated = topLevelKeys(path, opening)
    const missing = [...en].filter((key) => !translated.has(key) && !english.has(key))
    assert.deepEqual(missing, [], `${path} falls back to English for these keys`)
  }
})

test('spec and guidelines text on a translated component or block page is marked English', () => {
  for (const page of ['pages/component-page.vue', 'pages/block-page.vue']) {
    const text = read(page)
    const pairs = [...text.matchAll(/<DoDont\b[^>]*>/gs)].map((match) => match[0])
    assert.ok(pairs.length >= 2, `${page} Do / Don't`)
    for (const pair of pairs)
      assert.match(pair, /:body-lang="bodyLang\(settings\.locale\)"/, `${page} ${pair}`)
    const prose = [...text.matchAll(/<(DocProse|LaterProse)\b[^>]*>/gs)].map((match) => match[0])
    assert.ok(prose.length >= 2, `${page} prose`)
    for (const tag of prose)
      assert.match(tag, /:lang="bodyLang\(settings\.locale\)"/, `${page} ${tag}`)
  }
  const component = read('pages/component-page.vue')
  for (const table of component.matchAll(/<ApiTable\b[^>]*>/gs))
    assert.match(table[0], /:text-lang="bodyLang\(settings\.locale\)"/)
  assert.match(read('components/api-table.vue'), /v-if="textColumn"\s+:lang="textLang"/)
  assert.match(read('components/do-dont.vue'), /v-else\s+:lang="bodyLang"/)
})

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
  assert.doesNotMatch(read('pages/component-page.vue'), /label: 'Import'/)
})

test('docs controls draw the focus ring through the theme utilities', () => {
  const handRolled = /focus-visible:(ring|outline)-\(--ring-color\)/
  const offenders = [...files('', '.vue'), ...files('', '.ts')].filter((path) =>
    handRolled.test(read(path))
  )
  assert.deepEqual(offenders, [])
})
