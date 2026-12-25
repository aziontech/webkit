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
const MARKS = [
  'checkbox.vue',
  'radio-group-item.vue',
  'switch.vue',
  'dropdown-menu-item.vue',
  'flow-diagram-edges.vue',
  'flow-diagram-minimap.vue',
  'table-row.vue'
]

const MUTED = 'border-(--border-muted)'
const SIDE = /(?:^|[\s'"`:])(?:border-(?:[besxytlr]|inline|block)(?=[\s'"`-]|$)|divide-)/
const QUIET = /faded|size-2\b|--size-2\)/

export function mutedFrames(source) {
  const found = []
  for (const match of source.matchAll(/class="[^"]*"|(?:'(?:[^'\n]*)'(?:\s*\+\s*)?)+/g)) {
    const [text] = match
    if (!text.includes(MUTED) || SIDE.test(text) || QUIET.test(text)) continue
    found.push(source.slice(0, match.index + text.indexOf(MUTED)).split('\n').length)
  }
  return found
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist') return []
    if (statSync(path).isDirectory()) return walk(path)
    return /\.(vue|ts)$/.test(name) && !name.includes('.test.') ? [path] : []
  })

const files = DIRS.flatMap(walk)

test('a box is framed in --border-default: --border-muted only rules dividers', () => {
  const found = files.flatMap((file) =>
    mutedFrames(readFileSync(file, 'utf8')).map((line) => `${relative(REPO, file)}:${line}`)
  )
  assert.deepEqual(found, [], `Frame the box in --border-default:\n${found.join('\n')}`)
})

test('--border-mark stays on the small marks and the diagram lines', () => {
  const found = files
    .filter((file) => readFileSync(file, 'utf8').includes('--border-mark)'))
    .filter((file) => !MARKS.some((name) => file.endsWith(`/${name}`)))
    .map((file) => relative(REPO, file))
  assert.deepEqual(found, [], `Frame a field or a card in --border-default:\n${found.join('\n')}`)
})

test('the frame check fires on a muted frame and stays silent on a divider', () => {
  assert.equal(mutedFrames('<div class="rounded border border-(--border-muted) p-2" />').length, 1)
  assert.equal(mutedFrames("const A = 'rounded border ' +\n  'border-(--border-muted)'").length, 1)
  assert.equal(mutedFrames('<div class="border-b border-(--border-muted)" />').length, 0)
  assert.equal(mutedFrames('<div class="border border-(--border-default)" />').length, 0)
})
