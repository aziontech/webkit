import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('../../src/components/', import.meta.url))

const PANEL_FOLDERS = [
  'data/property-filter',
  'input/combobox',
  'input/date-picker',
  'input/date-range-picker',
  'input/multi-select',
  'input/select',
  'navigation/context-menu',
  'navigation/dropdown-menu',
  'overlay/hover-card',
  'overlay/popover',
  'overlay/tooltip'
]

const STRING = /"[^"]*"|'[^'\n]*'/g
const NO_BASIS = /(?:^|[\s"'])(?:flex-1|basis-0)(?=$|[\s"'])/

const collapses = (source) =>
  (source.match(STRING) ?? []).filter(
    (text) => /\bmin-h-0\b/.test(text) && NO_BASIS.test(text) && !/\bflex-row\b/.test(text)
  )

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return files(path)
    return /\.(vue|ts)$/.test(name) && !name.endsWith('.test.ts') ? [path] : []
  })

test('the scrolling body of an anchored panel keeps its own height (Safari on iPhone)', () => {
  const found = PANEL_FOLDERS.flatMap((folder) =>
    files(join(ROOT, folder)).flatMap((file) =>
      collapses(readFileSync(file, 'utf8')).map((text) => `${relative(ROOT, file)}: ${text}`)
    )
  )
  assert.deepEqual(found, [], 'use `min-h-0 flex-auto`, not `flex-1`, in an anchored panel')
})

test('the check fires on a zero basis and stays silent on flex-auto', () => {
  assert.equal(collapses('class="flex min-h-0 flex-1 flex-col"').length, 1)
  assert.equal(collapses("const A = 'min-h-0 grow basis-0'").length, 1)
  assert.equal(collapses('class="flex min-h-0 flex-auto flex-col"').length, 0)
  assert.equal(collapses('class="min-w-0 flex-1 truncate"').length, 0)
})
