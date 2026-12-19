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
const TILES = join(ROOT, 'examples/feature-tiles-section')

const CLOSED = /[.!?…]$/

export const closesSentence = (title) => CLOSED.test(title.trim())

export function mediaTileTitles(source) {
  return [...source.matchAll(/<MediaTile\b[^>]*?\stitle="([^"]*)"/g)].map((match) => ({
    title: match[1],
    index: match.index
  }))
}

export function tileDataTitles(source, file) {
  if (file.endsWith('.json')) {
    const tiles = []
    const visit = (node) => {
      if (Array.isArray(node)) node.forEach(visit)
      else if (node && typeof node === 'object') {
        if (Array.isArray(node.tiles))
          for (const tile of node.tiles) if (typeof tile?.title === 'string') tiles.push(tile.title)
        Object.values(node).forEach(visit)
      }
    }
    visit(JSON.parse(source))
    return tiles.map((title) => ({ title, index: source.indexOf(JSON.stringify(title)) }))
  }
  return [...source.matchAll(/\btitle:\s*'([^']*)'/g)].map((match) => ({
    title: match[1],
    index: match.index
  }))
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist') return []
    if (statSync(path).isDirectory()) return walk(path)
    return /\.vue$/.test(name) && !/\.(?:test|spec)\./.test(name) ? [path] : []
  })

const where = (file, source, index) =>
  `${relative(REPO, file)}:${source.slice(0, Math.max(index, 0)).split('\n').length}`

test('a run-in caption lead closes its sentence, so the description does not run into it', () => {
  const found = []
  for (const dir of DIRS)
    for (const file of walk(dir)) {
      const source = readFileSync(file, 'utf8')
      for (const { title, index } of mediaTileTitles(source))
        if (!closesSentence(title)) found.push(`${where(file, source, index)} "${title}"`)
    }
  for (const name of readdirSync(TILES).filter(
    (n) => /\.(?:vue|json)$/.test(n) && n !== 'examples.json'
  )) {
    const file = join(TILES, name)
    const source = readFileSync(file, 'utf8')
    for (const { title, index } of tileDataTitles(source, file))
      if (!closesSentence(title)) found.push(`${where(file, source, index)} "${title}"`)
  }
  assert.deepEqual(found, [], `End each run-in title with a period:\n${found.join('\n')}`)
})

test('the check fires on an open lead and stays silent on a closed one', () => {
  assert.equal(closesSentence('Stay in control'), false)
  assert.equal(closesSentence('Stay in control.'), true)
  assert.equal(closesSentence('Why wait?'), true)
  assert.deepEqual(
    mediaTileTitles('<MediaTile variant="plain" title="Middleware" />').map(({ title }) => title),
    ['Middleware']
  )
  assert.deepEqual(
    tileDataTitles('{"title":"Band","tiles":[{"title":"Stay in control"}]}', 'x.json').map(
      ({ title }) => title
    ),
    ['Stay in control']
  )
})
