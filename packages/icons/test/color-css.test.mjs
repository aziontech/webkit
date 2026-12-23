import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const manifest = JSON.parse(readFileSync(join(ROOT, 'src/icons.json'), 'utf8'))
const colorNames = manifest.icons.filter((i) => i.set === 'color').map((i) => `az-${i.name}`)

const built = (() => {
  const dir = mkdtempSync(join(tmpdir(), 'icons-color-css-'))
  try {
    execFileSync('node', [join(ROOT, 'scripts/build-color-css.mjs')], { cwd: dir, stdio: 'ignore' })
    return {
      all: readFileSync(join(dir, 'dist/azionicons-color.css'), 'utf8'),
      utilities: readFileSync(join(dir, 'dist/azionicons-color-utilities.css'), 'utf8')
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})()

const DARK_INK =
  /--az-color-dark-image: var\(--az-color-dark\) url\("data:image\/svg\+xml,[^"]*%23FAFAFA/
const ruleOf = (css, selector) => css.split(`${selector} {`)[1]?.split('}')[0] ?? ''

test('the default entry is the font only; the colour logos are opt-in exports', () => {
  const build = readFileSync(join(ROOT, 'scripts/build-icons.mjs'), 'utf8')
  const barrel = build.match(/const barrelContent = `([^`]*)`/)[1]
  assert.match(barrel, /azionicons\.css/)
  assert.doesNotMatch(barrel, /azionicons-color/)
  assert.equal(pkg.exports['./azionicons-color'].default, './dist/azionicons-color.css')
  assert.equal(
    pkg.exports['./azionicons-color-utilities'].default,
    './dist/azionicons-color-utilities.css'
  )
})

test('every colour logo is one Tailwind utility, so only the used ones compile', () => {
  const utilities = [...built.utilities.matchAll(/^@utility (az-[a-z0-9-]+) \{/gm)].map((m) => m[1])
  assert.deepEqual(utilities.sort(), [...colorNames].sort())
  assert.match(built.utilities, /^\.az-color \{/m)
})

test('the Cursor cube follows the theme, so its shaded faces stay visible in dark', () => {
  const svg = readFileSync(join(ROOT, 'src/svg-raw/az-color/az-cursor.svg'), 'utf8')
  for (const [stop] of svg.matchAll(/<stop\b[^>]*>/g))
    assert.match(stop, /stop-color="currentColor"/)
  assert.match(ruleOf(built.all, '.az-color.az-cursor'), DARK_INK)
})

test('the Datadog symbol is the purple one in light and the official white one in dark', () => {
  const rule = ruleOf(built.all, '.az-color.az-datadog')
  const [dark, light] = [...rule.matchAll(/url\("data:[^"]+"\)/g)].map((match) => match[0])
  assert.match(rule, /--az-color-dark-image: var\(--az-color-dark\) url/)
  assert.match(dark, /%23FFFFFF/)
  assert.doesNotMatch(dark, /%23632CA6/)
  assert.match(light, /%23632CA6/)
})

test('every reversed drawing belongs to a colour logo', () => {
  for (const file of readdirSync(join(ROOT, 'src/svg-dark')))
    assert.ok(colorNames.includes(file.replace('.svg', '')), file)
})

test('a theme-aware logo keeps its dark ink in the utility', () => {
  const inked = colorNames.filter((name) =>
    /currentColor/i.test(readFileSync(join(ROOT, `src/svg-raw/az-color/${name}.svg`), 'utf8'))
  )
  assert.ok(inked.length > 0)
  for (const name of inked) {
    assert.match(ruleOf(built.all, `.az-color.${name}`), DARK_INK, name)
    const utility = built.utilities.split(`@utility ${name} {`)[1].split('\n}\n')[0]
    assert.match(utility, DARK_INK, name)
    assert.equal(utility.match(/url\("data:/g).length, 2, `${name} holds one drawing per ink`)
  }
})

test('the dark ink follows the same scopes as the theme: pinned, system and unpinned', () => {
  const scopes = readFileSync(join(ROOT, '../theme/src/tokens/theme-colors.js'), 'utf8')
  for (const css of [built.all, built.utilities]) {
    for (const scope of ['DARK_SELECTOR', 'SYSTEM_SELECTOR', 'UNPINNED_ROOT', 'LIGHT_SELECTOR']) {
      const selector = scopes.match(new RegExp(`${scope} = '([^']+)'`))[1]
      for (const part of selector.split(', ')) {
        const value = scope === 'LIGHT_SELECTOR' ? 'initial' : ''
        const escaped = part.replace(/[[\]().]/g, '\\$&')
        assert.match(
          css,
          new RegExp(`${escaped}(?:,\\s*[^{]+)? \\{\\s*--az-color-dark: ${value};`),
          part
        )
      }
    }
    assert.match(
      css,
      /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme=light\]\)/
    )
  }
})
