import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const DECISIONS = 'contributing/docs/DECISIONS.md'
const REGISTERS = [
  'ROADMAP.md',
  DECISIONS,
  'contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md',
  'contributing/docs/CONSOLE_REVIEW_FOLLOWUPS_STATUS.md',
  'contributing/docs/API_V6_GAPS.md',
  'contributing/docs/API_V6_GAPS_PAGES.md'
]
const PLAIN_STATUSES = new Set(['done', 'open', 'deferred', 'needs owner'])
const POINTER_STATUS = /^(?:superseded by|done, amended by) ([A-Z][\w-]*(?:, [A-Z][\w-]*)*)$/
const PRIVATE_REFERENCE = /(?<![\w-])\/(?:data|root)\/|claude\.ai\/|memory note|session log/i

const read = (file) => readFileSync(resolve(ROOT, file), 'utf8')

function tableLines(text) {
  const lines = []
  let fence = false
  text.split('\n').forEach((line, index) => {
    if (line.startsWith('```')) fence = !fence
    else if (!fence && line.startsWith('|')) lines.push({ line, number: index + 1 })
  })
  return lines
}

function cellsOf(line) {
  return line
    .split(/(?<!\\)\|/)
    .slice(1, -1)
    .map((cell) => cell.trim())
}

function paddingProblems(text) {
  return tableLines(text)
    .filter(({ line }) => / {2,}|\| *:?-{4,}/.test(line))
    .map(({ line, number }) => `line ${number}: padded table row (${line.slice(0, 40)})`)
}

function registerProblems(text) {
  const problems = []
  const pointers = []
  const seen = new Map()
  let header = null
  for (const { line, number } of tableLines(text)) {
    const cells = cellsOf(line)
    if (cells[0] === 'ID') {
      header = cells
      continue
    }
    if (cells.every((cell) => /^:?-+:?$/.test(cell))) continue
    const [id] = cells
    const status = cells[header?.indexOf('Status') ?? -1]
    if (cells.length !== header?.length) {
      problems.push(`line ${number}: ${id} has ${cells.length} cells, not ${header?.length}`)
      continue
    }
    if (seen.has(id)) problems.push(`line ${number}: ${id} repeats line ${seen.get(id)}`)
    else seen.set(id, number)
    const pointer = POINTER_STATUS.exec(status ?? '')
    if (pointer) pointers.push({ id, number, targets: pointer[1].split(', ') })
    else if (!PLAIN_STATUSES.has(status))
      problems.push(`line ${number}: ${id} has the unknown status "${status}"`)
  }
  for (const { id, number, targets } of pointers)
    for (const target of targets)
      if (target === id || !seen.has(target))
        problems.push(`line ${number}: ${id} points to ${target}, which is not another row`)
  return problems
}

test('every decision has one row, a known status and a pointer that resolves', () => {
  assert.deepEqual(registerProblems(read(DECISIONS)), [])
})

for (const file of REGISTERS) {
  test(`${file} pads no table column`, () => {
    assert.deepEqual(paddingProblems(read(file)), [])
  })

  test(`${file} cites nothing private`, () => {
    const found = read(file)
      .split('\n')
      .flatMap((line, index) => (PRIVATE_REFERENCE.test(line) ? [`line ${index + 1}`] : []))
    assert.deepEqual(found, [])
  })
}

test('no register merges with a union, which keeps both versions of an edited row', () => {
  const union = read('.gitattributes')
    .split('\n')
    .filter((line) => !line.startsWith('#') && line.includes('merge=union'))
    .map((line) => line.split(' ')[0].replace(/^\*\*\//, ''))
  assert.deepEqual(
    REGISTERS.filter((file) => union.some((pattern) => file.endsWith(pattern))),
    []
  )
})

test('the checks fail a bad register and pass a good one', () => {
  const table = (...rows) =>
    ['| ID | Decision | Status | Where |', '| --- | --- | --- | --- |', ...rows].join('\n')
  const good = table(
    '| A-1 | One \\| two. | superseded by A-2 | a.md |',
    '| A-2 | Two. | done | b.md |',
    '| A-3 | Three. | done, amended by A-1, A-2 | - |'
  )
  assert.deepEqual(registerProblems(good), [])
  assert.deepEqual(paddingProblems(good), [])
  const bad = [
    ['| A-1 | One. | done | a |', '| A-1 | One. | open | a |'],
    ['| A-1 | One. | active | a |'],
    ['| A-1 | One. | done (batch) | a |'],
    ['| A-1 | One. | superseded by A-9 | a |'],
    ['| A-1 | One | two. | done | a |']
  ]
  for (const rows of bad) assert.equal(registerProblems(table(...rows)).length, 1, rows.join('\n'))
  assert.equal(paddingProblems('| A   | b |\n| ------ | --- |').length, 2)
  assert.equal(paddingProblems('```\n| A   | b |\n```').length, 0)
  assert.ok(PRIVATE_REFERENCE.test('see `/data/run/a.patch`'))
  assert.ok(!PRIVATE_REFERENCE.test('`src/components/data/table/`'))
})
