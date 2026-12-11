import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = join(ROOT, '../..')
const DIRS = [
  join(ROOT, 'src'),
  join(ROOT, 'blocks'),
  join(ROOT, 'examples'),
  join(REPO, 'apps/docs/src'),
  join(REPO, 'apps/demos/src')
]

export function staticAutoFields(source) {
  return [...source.matchAll(/<(?:input|textarea)\b[^>]*?\sdir="auto"/g)].map(
    (match) => match.index
  )
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist') return []
    if (statSync(path).isDirectory()) return walk(path)
    return name.endsWith('.vue') ? [path] : []
  })

test('a text field takes dir="auto" only once it holds a value, so an empty field follows the page direction', () => {
  const found = []
  for (const dir of DIRS)
    for (const file of walk(dir)) {
      const source = readFileSync(file, 'utf8')
      for (const index of staticAutoFields(source))
        found.push(`${relative(REPO, file)}:${source.slice(0, index).split('\n').length}`)
    }
  assert.deepEqual(
    found,
    [],
    `Bind the direction to the value (:dir="model ? 'auto' : undefined"): a static dir="auto" puts the placeholder on the physical left in right-to-left:\n${found.join('\n')}`
  )
})

test('the check fires on a static dir="auto" field and stays silent on a bound one', () => {
  assert.equal(staticAutoFields('<input\n  type="search"\n  dir="auto"\n/>').length, 1)
  assert.equal(staticAutoFields('<textarea dir="auto"></textarea>').length, 1)
  assert.equal(staticAutoFields(`<input :dir="query ? 'auto' : undefined" />`).length, 0)
  assert.equal(staticAutoFields('<p dir="auto">Hello</p>').length, 0)
})
