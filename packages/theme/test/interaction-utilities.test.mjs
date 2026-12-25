import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { compile } from 'tailwindcss'

import { interactionUtilities } from '../src/tokens/semantic/interaction.js'

const require = createRequire(import.meta.url)
const tailwindDir = dirname(require.resolve('tailwindcss/package.json'))
const globalsPath = fileURLToPath(new URL('../dist/globals.css', import.meta.url))
const globals = readFileSync(globalsPath, 'utf8')

const build = async (candidates) => {
  const compiler = await compile(globals, {
    base: dirname(globalsPath),
    loadStylesheet: async (id) => {
      const path = `${tailwindDir}/${id === 'tailwindcss' ? 'index.css' : id.replace(/^tailwindcss\//, '')}`
      return { path, base: tailwindDir, content: readFileSync(path, 'utf8') }
    }
  })
  return compiler.build(candidates)
}

const utilitiesLayer = (css) => {
  const start = css.indexOf('@layer utilities {')
  assert.ok(start >= 0, 'no utilities layer')
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}' && --depth === 0) return css.slice(start, i)
  }
  return css.slice(start)
}

const declarations = async (candidates) => {
  const layer = utilitiesLayer(await build(candidates))
  const out = []
  const stack = []
  for (const token of layer.split(/(?<=[{};])/)) {
    const text = token.trim()
    if (text.endsWith('{')) {
      const selector = text.slice(0, -1).trim()
      stack.push(
        selector.startsWith('.') ? selector.replace(/^\.(?:\\.|[^:\s\\])+/, '&') : selector
      )
    } else if (text.endsWith('}')) {
      if (text.length > 1)
        out.push(`${stack.slice(1).sort().join(' > ')} :: ${text.slice(0, -1).trim()}`)
      stack.pop()
    } else if (text.endsWith(';')) {
      out.push(`${stack.slice(1).sort().join(' > ')} :: ${text.slice(0, -1).trim()}`)
    }
  }
  return [...new Set(out.map((line) => line.replace('& > &::', '&::')))].sort()
}

test('every interaction utility is emitted as an @utility in dist/globals.css', () => {
  for (const name of Object.keys(interactionUtilities)) {
    assert.ok(globals.includes(`@utility ${name} {`), `${name} is not in dist/globals.css`)
  }
})

test('each interaction utility compiles to the same declarations as the classes it replaces', async () => {
  for (const [name, { apply }] of Object.entries(interactionUtilities)) {
    const short = await declarations([name])
    assert.ok(short.length > 0, `${name} compiles to nothing`)
    assert.deepEqual(short, await declarations(apply), `${name} differs from ${apply.join(' ')}`)
  }
})

test('every interaction utility has a one-line purpose', () => {
  for (const [name, { purpose }] of Object.entries(interactionUtilities)) {
    assert.match(purpose, /^[A-Z][^\n]{9,119}\.$/, `${name} purpose`)
  }
})
