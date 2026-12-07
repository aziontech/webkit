import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

// Parts that still simulate their own request; each is a follow-up of A7-R6-3. Remove a file from
// this list when it takes the request state as props and emits the request instead.
const KNOWN = new Set(['blocks/detail/detail-resource/parts/application-build-page.vue'])

function partFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return partFiles(path)
    return /\/parts\/[^/]+-(page|drawer)\.vue$/.test(path) ? [path] : []
  })
}

function timerBodies(source) {
  const bodies = []
  let from = 0
  for (;;) {
    const start = source.indexOf('setTimeout(', from)
    if (start === -1) return bodies
    let depth = 0
    let end = start + 'setTimeout'.length
    for (; end < source.length; end += 1) {
      if (source[end] === '(') depth += 1
      else if (source[end] === ')' && --depth === 0) break
    }
    bodies.push(source.slice(start, end))
    from = end
  }
}

// A part is what `azion-ui add` copies into an app: props in, events out. A part that announces a
// success from a timer claims a save it never made, so the copied screen lies (A7-R6-3,
// contributing/rules/blocks.md). The simulated request and its toast belong in the variant.
test('no block page or drawer part announces a success from a timer', () => {
  const offenders = partFiles(join(ROOT, 'blocks'))
    .map((file) => relative(ROOT, file))
    .filter((file) => !KNOWN.has(file))
    .filter((file) =>
      timerBodies(readFileSync(join(ROOT, file), 'utf8')).some((body) =>
        /toast\.success\(/.test(body)
      )
    )
  assert.deepEqual(
    offenders,
    [],
    `Emit the request and let the variant (the app) simulate it and toast:\n${offenders.join('\n')}`
  )
})
