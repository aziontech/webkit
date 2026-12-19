import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ROOTS = ['src', 'blocks', 'examples']
const RENDERER = 'src/components/ai/lib/katex-renderer.ts'
const STYLES = 'src/styles/katex.js'
const FORMULA = 'src/components/ai/lib/math-formula.ts'

const sources = ROOTS.flatMap((root) =>
  readdirSync(join(PKG, root), { recursive: true })
    .map(String)
    .filter((file) => /\.(vue|ts|js|mjs)$/.test(file) && !/\.test\.|\.d\.ts$/.test(file))
    .map((file) => relative(PKG, join(PKG, root, file)))
)

const read = (file) => readFileSync(join(PKG, file), 'utf8')

test('only the lazy renderer imports KaTeX and its stylesheet', () => {
  const importers = sources.filter((file) => /from 'katex'|['"]katex\//.test(read(file)))
  assert.deepEqual(importers.sort(), [RENDERER, STYLES].sort())
  assert.match(read(RENDERER), /import '\.\.\/\.\.\/\.\.\/styles\/katex\.js'/)
})

test('the stylesheet import survives tree-shaking: the package marks src/styles/katex.js as a side effect', () => {
  const { sideEffects } = JSON.parse(read('package.json'))
  assert.ok(
    Array.isArray(sideEffects) && sideEffects.includes(STYLES),
    `package.json sideEffects lists ${STYLES}`
  )
})

test('the renderer is reached through a dynamic import only, from MathFormula', () => {
  const statics = sources.filter((file) =>
    /^\s*import\s[^(]*['"][./]*katex-renderer['"]/m.test(read(file))
  )
  assert.deepEqual(statics, [])
  const dynamics = sources.filter((file) => /import\(['"]\.\/katex-renderer['"]\)/.test(read(file)))
  assert.deepEqual(dynamics, [FORMULA])
})

test('the renderer keeps the MathML output for screen readers and never trusts input', () => {
  const renderer = read(RENDERER)
  assert.match(renderer, /output: 'htmlAndMathml'/)
  assert.match(renderer, /trust: false/)
  assert.match(renderer, /throwOnError: false/)
})
