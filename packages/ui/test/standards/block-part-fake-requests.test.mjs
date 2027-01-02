import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..')

const TIMERS = ['setTimeout(', 'setInterval(', 'useTimeoutFn(', 'useIntervalFn(']

const REQUEST_FLAGS =
  'loading|saving|pending|running|busy|refreshing|reloading|submitting|deploying|uploading|importing|applying|testing|checking|working'

const FAKE_SIGNS = [
  { name: 'a toast', pattern: /\btoast(?:\.\w+)?\s*\(|\btoast\s*\[/ },
  {
    name: 'a request flag turned off',
    pattern: new RegExp(`(?<![.\\w])(?:${REQUEST_FLAGS})\\w*(?:\\.value)?\\s*=\\s*false\\b`, 'i')
  },
  { name: 'a promise resolved', pattern: /\bresolve\b/ },
  { name: 'a run finished', pattern: /(?<![.\w])(?:finish|complete|settle|respond)\w*\s*\(/ },
  { name: 'an outcome set', pattern: /(?<![.\w])(?:outcome|status|result)\w*(?:\.value)?\s*=(?!=)/ }
]

function blockFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'variants' ? [] : blockFiles(path)
    return /\.(vue|ts)$/.test(entry.name) ? [path] : []
  })
}

function timerBodies(source) {
  const bodies = []
  for (const name of TIMERS) {
    let from = 0
    for (;;) {
      const start = source.indexOf(name, from)
      if (start === -1) break
      let depth = 0
      let end = start + name.length - 1
      for (; end < source.length; end += 1) {
        if (source[end] === '(') depth += 1
        else if (source[end] === ')' && --depth === 0) break
      }
      bodies.push(source.slice(start, end + 1))
      from = end
    }
  }
  return bodies
}

export function fakeRequestSigns(source) {
  return timerBodies(source).flatMap((body) =>
    FAKE_SIGNS.filter((sign) => sign.pattern.test(body)).map((sign) => sign.name)
  )
}

test('the detector fires on a timer that fakes a request', () => {
  const fakes = [
    `saveTimer = setTimeout(() => { saving.value = false }, 900)`,
    `timer = setTimeout(() => { showMore(); loading.value = false }, 420)`,
    `setTimeout(() => toast.success('Saved.'), 800)`,
    `timer = setTimeout(() => { toast[outcome.status](outcome.title) }, RUN_MS)`,
    `await new Promise((resolve) => setTimeout(resolve, 600))`,
    `timer = setTimeout(() => { outcome.value = 'allowed' }, 600)`,
    `globalThis.setTimeout(() => { reloading.value = false }, 600)`,
    `timer = setTimeout(() => void finish(run, current), durationMs)`
  ]
  for (const source of fakes) assert.notDeepEqual(fakeRequestSigns(source), [], source)
})

test('the detector stays silent on a real timer', () => {
  const real = [
    `parseTimer = setTimeout(() => { parsedText.value = text }, 250)`,
    `setTimeout(() => listEl.value?.focus(), 0)`,
    `timer = setInterval(() => (tick.value = Date.now()), 60_000)`,
    `checkTimer = setTimeout(() => { check.pending = false; emit('check-domain', next) }, 900)`,
    `toast.success('Copied.', { duration: 4000 })`,
    `frame = setTimeout(() => { visible.value = true }, 150)`
  ]
  for (const source of real) assert.deepEqual(fakeRequestSigns(source), [], source)
})

// A block is what `azion-ui add` copies into an app: props in, events out. A page, part,
// composable or module that ends a request from a timer claims a save, a refresh or a deploy it
// never made, so the copied screen lies (A7-R6-3, A8-B01..B04, contributing/rules/blocks.md).
// The block emits the request and takes loading and error; a variant plays the app.
test('no block file outside variants fakes a request with a timer', () => {
  const offenders = blockFiles(join(ROOT, 'blocks')).flatMap((file) => {
    const signs = fakeRequestSigns(readFileSync(file, 'utf8'))
    return signs.length ? [`${relative(ROOT, file).split(sep).join('/')}: ${signs.join(', ')}`] : []
  })
  assert.deepEqual(
    offenders,
    [],
    `Emit the request, take loading and error as props, and let the variant (the app) play it:\n${offenders.join('\n')}`
  )
})
