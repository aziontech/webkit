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

const LOGICAL_INSET = /(?:^|\s)(?:[\w-[\]=&:]+:)*-?(?:start|end)-(?!auto\b)\S+/
const PHYSICAL_SHIFT = /(?:^|\s)((?:[\w-[\]=&:]+:)*)-?translate-x-(?!0(?:\s|$))\S+/g
const PHYSICAL_ORIGIN =
  /(?:^|\s)((?:[\w-[\]=&:]+:)*)origin-(?:(?:top|bottom)-)?(?:left|right)(?=\s|$)/g
const DIRECTION_PAIR = /(?:^|\s|:)(?:rtl|ltr):(?:[\w-[\]=&:]+:)*-?translate-x-/
const ORIGIN_PAIR = /(?:^|\s|:)(?:rtl|ltr):(?:[\w-[\]=&:]+:)*origin-/

const unpaired = (classes, pattern) =>
  [...classes.matchAll(pattern)].some(([, chain]) => !/(?:^|:)(?:rtl|ltr):/.test(chain))

export function findPhysicalTransform(classes) {
  const found = []
  if (
    LOGICAL_INSET.test(classes) &&
    unpaired(classes, PHYSICAL_SHIFT) &&
    !DIRECTION_PAIR.test(classes)
  )
    found.push('translate-x')
  if (unpaired(classes, PHYSICAL_ORIGIN) && !ORIGIN_PAIR.test(classes)) found.push('origin')
  return found
}

const LITERAL = /'([^'\\\n]*)'|"([^"\\\n]*)"|`([^`\\]*)`/g

export function classExpressions(source) {
  const out = []
  let run = null
  let end = -1
  for (const match of source.matchAll(LITERAL)) {
    const text = match[1] ?? match[2] ?? match[3] ?? ''
    const between = end < 0 ? '' : source.slice(end, match.index)
    if (run !== null && /^\s*\+\s*$/.test(between)) run.text += ` ${text}`
    else {
      if (run) out.push(run)
      run = { text, index: match.index }
    }
    end = match.index + match[0].length
  }
  if (run) out.push(run)
  return out
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === 'node_modules' || name === 'dist') return []
    if (statSync(path).isDirectory()) return walk(path)
    return /\.(?:vue|ts|js)$/.test(name) && !/\.(?:test|spec)\./.test(name) ? [path] : []
  })

test('a horizontal shift on a logical side, and a physical transform origin, mirror in right-to-left', () => {
  const found = []
  for (const dir of DIRS) {
    for (const file of walk(dir)) {
      const source = readFileSync(file, 'utf8')
      for (const { text, index } of classExpressions(source)) {
        const kinds = findPhysicalTransform(text)
        if (kinds.length === 0) continue
        const line = source.slice(0, index).split('\n').length
        found.push(`${relative(REPO, file)}:${line} ${kinds.join(', ')}`)
      }
    }
  }
  assert.deepEqual(
    found,
    [],
    `Pair the physical shift with its rtl: counterpart (rtl:translate-x-1/2, rtl:origin-top-right), or place the element with left/right:\n${found.join('\n')}`
  )
})

test('the check fires on an unpaired shift or origin and stays silent on a paired or physical one', () => {
  assert.deepEqual(findPhysicalTransform('absolute start-3.5 top-7 -translate-x-1/2'), [
    'translate-x'
  ])
  assert.deepEqual(findPhysicalTransform('absolute end-0 data-[open]:translate-x-full'), [
    'translate-x'
  ])
  assert.deepEqual(findPhysicalTransform('absolute start-0 origin-top-left'), ['origin'])
  assert.deepEqual(
    findPhysicalTransform('absolute start-3.5 -translate-x-1/2 rtl:translate-x-1/2'),
    []
  )
  assert.deepEqual(findPhysicalTransform('absolute left-1/2 -translate-x-1/2'), [])
  assert.deepEqual(findPhysicalTransform('absolute start-0 translate-x-0'), [])
  assert.deepEqual(
    findPhysicalTransform('absolute start-0 origin-top-left rtl:origin-top-right'),
    []
  )
  assert.deepEqual(findPhysicalTransform('justify-start translate-x-2 rtl:-translate-x-2'), [])
  assert.deepEqual(findPhysicalTransform('block w-full origin-top-left'), ['origin'])
  assert.deepEqual(findPhysicalTransform('size-4 ltr:origin-top-left'), [])
  const joined = classExpressions(
    "const a = 'absolute start-0 -translate-x-1/2 ' +\n  'rtl:translate-x-1/2'"
  )
  assert.deepEqual(joined.map(({ text }) => findPhysicalTransform(text)).flat(), [])
})
