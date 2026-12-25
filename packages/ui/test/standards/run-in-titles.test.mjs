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

const WIDGETS = join(ROOT, 'examples/feature-widgets-section')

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

export function itemDataTitles(source, file) {
  if (file.endsWith('.json')) {
    const items = JSON.parse(source).props?.items ?? []
    return items.map(({ title }) => ({ title, index: source.indexOf(JSON.stringify(title)) }))
  }
  const start = source.search(/\bitems\s*=\s*"?\[/)
  if (start < 0) return []
  return [...source.slice(start).matchAll(/\btitle:\s*'([^']*)'/g)].map((match) => ({
    title: match[1],
    index: start + match.index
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
  for (const [dir, titles] of [
    [TILES, tileDataTitles],
    [WIDGETS, itemDataTitles]
  ])
    for (const name of readdirSync(dir).filter(
      (n) => /\.(?:vue|json)$/.test(n) && n !== 'examples.json'
    )) {
      const file = join(dir, name)
      const source = readFileSync(file, 'utf8')
      for (const { title, index } of titles(source, file))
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
  assert.deepEqual(
    itemDataTitles('{"props":{"title":"Band","items":[{"title":"Ship it"}]}}', 'x.json').map(
      ({ title }) => title
    ),
    ['Ship it']
  )
  assert.deepEqual(
    itemDataTitles(
      `const band = { title: 'Band' }\nconst items = [{ title: 'Ship it' }]`,
      'x.vue'
    ).map(({ title }) => title),
    ['Ship it']
  )
})
