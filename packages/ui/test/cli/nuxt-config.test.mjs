import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { patchNuxtConfig } from '../../src/cli/init/nuxt-config.js'

function parses(source) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-nuxt-config-'))
  try {
    const file = join(dir, 'nuxt.config.mjs')
    writeFileSync(file, source)
    return spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' }).status === 0
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const LANG_ENTRY = "  app: { head: { htmlAttrs: { lang: 'en' } } },"

const VITE_BLOCK = `  vite: {
    plugins: [tailwindcss(), azionUi()],
    ssr: { noExternal: ['@aziontech/ui'] }
  }`

test('a starter config gains the imports, the css entry and the vite block', () => {
  const src =
    "// https://nuxt.com/docs/api/configuration/nuxt-config\nexport default defineNuxtConfig({\n  compatibilityDate: '2025-07-15',\n  devtools: { enabled: true }\n})\n"
  const { content } = patchNuxtConfig(src)
  assert.equal(
    content,
    `import tailwindcss from '@tailwindcss/vite'\nimport azionUi from '@aziontech/ui/vite-plugin'\n\n// https://nuxt.com/docs/api/configuration/nuxt-config\nexport default defineNuxtConfig({\n  compatibilityDate: '2025-07-15',\n  devtools: { enabled: true },\n  css: ['~/azion-ui.css'],\n${LANG_ENTRY}\n${VITE_BLOCK}\n})\n`
  )
  assert.ok(parses(content))
  assert.equal(patchNuxtConfig(content).content, content)
})

test('an empty config and a plain exported object are filled', () => {
  for (const src of ['export default defineNuxtConfig({})\n', 'export default {}\n']) {
    const { content } = patchNuxtConfig(src)
    assert.match(
      content,
      /\{\n {2}css: \['~\/azion-ui\.css'\],\n {2}app: \{ head: \{ htmlAttrs: \{ lang: 'en' \} \} \},\n {2}vite: \{/
    )
    assert.ok(parses(content), content)
  }
})

test('an existing css array gets the stylesheet first, and a trailing comment stays put', () => {
  const src =
    "import { x } from './x'\nexport default defineNuxtConfig({\n  css: ['~/main.css'],\n  app: { head: { title: `${'Acme'} app` } }, // the head\n})\n"
  const { content } = patchNuxtConfig(src)
  assert.match(content, /css: \['~\/azion-ui\.css', '~\/main\.css'\]/)
  assert.match(content, /\}, \/\/ the head\n {2}vite: \{/)
  assert.match(content, /^import \{ x \} from '\.\/x'\nimport tailwindcss/m)
  assert.ok(parses(content))
})

test('what is already there is kept: the css entry, the Tailwind import, the quote style', () => {
  const src =
    'import tw from "@tailwindcss/vite"\nexport default defineNuxtConfig({\n  css: ["~/azion-ui.css"],\n  ssr: false\n})\n'
  const { content, needs, htmlLang } = patchNuxtConfig(src)
  assert.deepEqual(needs, { css: false, vite: true })
  assert.equal(htmlLang, 'added')
  assert.match(content, /app: \{ head: \{ htmlAttrs: \{ lang: "en" \} \} \}/)
  assert.match(content, /plugins: \[tw\(\), azionUi\(\)\]/)
  assert.match(content, /^import azionUi from "@aziontech\/ui\/vite-plugin"$/m)
  assert.match(content, /noExternal: \["@aziontech\/ui"\]/)
  assert.equal(content.match(/@tailwindcss\/vite/g).length, 1)
  assert.ok(parses(content))
})

test('a config the text edit cannot read safely is refused with the reason', () => {
  const refusals = [
    ['export default defineNuxtConfig({ ...base })\n', /a spread, a shorthand or a method/],
    ['export default defineNuxtConfig({ ssr })\n', /a spread, a shorthand or a method/],
    ['export default defineNuxtConfig({ vite: { plugins: [] } })\n', /already has a `vite`/],
    ['export default defineNuxtConfig({ css: list })\n', /`css` is not an array literal/],
    ['export default defineNuxtConfig(config)\n', /no single `export default/],
    ['export default defineNuxtConfig({ a: 4 / 2 })\n', /division or a regular expression/],
    ['export default defineNuxtConfig({}, extra)\n', /more than one plain object/],
    ['export default defineNuxtConfig({})\nconsole.log(1)\n', /code follows/],
    ["export default defineNuxtConfig({ a: 'open })\n", /string literal is not closed/]
  ]
  for (const [src, reason] of refusals) {
    const result = patchNuxtConfig(src)
    assert.equal(result.content, undefined, src)
    assert.match(result.refused, reason, src)
  }
})

test('a config that already loads Azion UI is left as it is', () => {
  const src =
    "import azionUi from '@aziontech/ui/vite-plugin'\nexport default defineNuxtConfig({ ...base, css: ['~/azion-ui.css'] })\n"
  assert.equal(patchNuxtConfig(src).content, src)
})

test('the page language is added once, kept when set, and advised when an app entry exists', () => {
  const set =
    "export default defineNuxtConfig({\n  app: { head: { htmlAttrs: { lang: 'pt-BR' } } }\n})\n"
  const kept = patchNuxtConfig(set)
  assert.equal(kept.htmlLang, 'kept')
  assert.equal(kept.content.match(/htmlAttrs/g).length, 1)
  assert.ok(parses(kept.content))

  const head = "export default defineNuxtConfig({\n  app: { head: { title: 'Acme' } }\n})\n"
  const advised = patchNuxtConfig(head)
  assert.equal(advised.htmlLang, 'advise')
  assert.doesNotMatch(advised.content, /htmlAttrs/)
  assert.ok(parses(advised.content))
})
