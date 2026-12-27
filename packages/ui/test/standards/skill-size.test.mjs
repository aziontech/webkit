import test from 'node:test'
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')

const TEXT_LIMIT = 24000
const DESCRIPTION_LIMIT = 1024

const RECORDED = {
  'contributing/rules/naming.md': 44500,
  'contributing/rules/styling.md': 72000
}

const TEXTS = [
  'skills/*/SKILL.md',
  'skills/*/references/**/*.md',
  'contributing/skills/*/SKILL.md',
  'contributing/skills/*/references/**/*.md',
  'rules/*.md',
  'contributing/rules/*.md'
]
const DESCRIBED = [
  'skills/*/SKILL.md',
  'contributing/skills/*/SKILL.md',
  'agents/*.md',
  'contributing/agents/*.md',
  'contributing/commands/*.md'
]

const files = (globs) =>
  globs.flatMap((glob) => globSync(glob, { cwd: ROOT })).map((file) => file.split('\\').join('/'))
const read = (file) => readFileSync(resolve(ROOT, file), 'utf8')

export function descriptionOf(text) {
  const front = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? ''
  const lines = front.split('\n')
  const at = lines.findIndex((line) => line.startsWith('description:'))
  if (at === -1) return ''
  const rest = lines.slice(at + 1)
  const end = rest.findIndex((line) => /^\S/.test(line))
  return [
    lines[at].slice('description:'.length).replace(/^\s*[>|][+-]?\s*$/, ''),
    ...(end === -1 ? rest : rest.slice(0, end))
  ]
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ')
}

const overLimit = (sizes, recorded) =>
  sizes
    .filter(([file, size]) => size > (recorded[file] ?? TEXT_LIMIT))
    .map(([file, size]) => `${file}: ${size} over ${recorded[file] ?? TEXT_LIMIT}`)

test('a skill, a reference and a rule stay under the size an agent can use', () => {
  const sizes = files(TEXTS).map((file) => [file, read(file).length])
  assert.ok(sizes.length > 60, 'the globs find the skills and the rules')
  assert.deepEqual(
    overLimit(sizes, RECORDED),
    [],
    'move the detail of one task to references/<topic>.md (contributing/docs/SKILL_PRACTICES.md)'
  )
})

test('the recorded sizes only shrink', () => {
  const stale = Object.keys(RECORDED).filter((file) => read(file).length <= TEXT_LIMIT)
  assert.deepEqual(stale, [], 'now under the limit: remove it from RECORDED')
})

test('a description fits the 1,024 characters every conversation carries', () => {
  const long = files(DESCRIBED)
    .map((file) => [file, descriptionOf(read(file)).length])
    .filter(([, size]) => size > DESCRIPTION_LIMIT)
  assert.deepEqual(long, [])
})

test('the checks see a long text and a folded description', () => {
  assert.deepEqual(overLimit([['skills/a/SKILL.md', TEXT_LIMIT + 1]], {}), [
    `skills/a/SKILL.md: ${TEXT_LIMIT + 1} over ${TEXT_LIMIT}`
  ])
  assert.deepEqual(overLimit([['skills/a/SKILL.md', TEXT_LIMIT]], {}), [])
  assert.equal(
    descriptionOf('---\nname: a\ndescription: >-\n  One two\n  three\nscope: ui\n---\n'),
    'One two three'
  )
  assert.equal(descriptionOf('---\ndescription: Short one\nscope: ui\n---\n'), 'Short one')
})
