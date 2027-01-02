import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const read = (path) => readFileSync(join(REPO, path), 'utf8')

const FIRST_READ_LIMIT = 60000
const FRAGMENT_LIMIT = 24000
const FRAGMENT = 'fragments/AGENTS.md'
const USAGE = 'skills/azion-ui-usage/SKILL.md'
const PROMPTS = [
  'README.md',
  'packages/ui/README.md',
  'packages/ui/docs/AI.md',
  'apps/docs/src/lib/role-prompts.ts'
]
const READ_EVERYTHING =
  /\bread\b(?:(?!\. |\n).)*?(?:\b(?:all|every|each)(?: the| its)? (?:rules?|skills?)\b|the rules in `\.agents\/rules)/i

const names = (dir, pattern) =>
  readdirSync(join(REPO, dir), { withFileTypes: true })
    .map((entry) => pattern(entry))
    .filter(Boolean)
const skills = names('skills', (entry) =>
  entry.isDirectory() && existsSync(join(REPO, 'skills', entry.name, 'SKILL.md')) ? entry.name : ''
)
const rules = names('rules', (entry) => /^(azion-ui-.+)\.md$/.exec(entry.name)?.[1] ?? '')

export function indexRows(fragment) {
  const section = fragment.split(/^### Index: what to open for each task$/m)[1] ?? ''
  const rows = section
    .split(/^###? /m)[0]
    .split('\n')
    .filter((line) => line.startsWith('| ') && !/^\| (?:Task|---)/.test(line))
  const cells = rows.map((row) => row.split('|').map((cell) => cell.trim()))
  const named = (at) =>
    new Set(
      cells.flatMap((row) =>
        [...(row[at] ?? '').matchAll(/`([a-z0-9-]+)`/g)].map(([, name]) => name)
      )
    )
  return { skills: named(2), rules: named(3) }
}

const missing = (all, indexed) => all.filter((name) => !indexed.has(name.replace(/^azion-ui-/, '')))

test('the first read of an app agent fits its budget', () => {
  const fragment = read(FRAGMENT).length
  const total = fragment + read(USAGE).length
  assert.ok(
    fragment <= FRAGMENT_LIMIT,
    `${FRAGMENT} is ${fragment} characters, over ${FRAGMENT_LIMIT}: move the depth to its rule or skill`
  )
  assert.ok(
    total <= FIRST_READ_LIMIT,
    `${FRAGMENT} and ${USAGE} are ${total} characters, over ${FIRST_READ_LIMIT}`
  )
})

test('the index of the AGENTS.md block names every rule and every skill, and nothing else', () => {
  const index = indexRows(read(FRAGMENT))
  assert.deepEqual(missing(skills, index.skills), [], 'skills the index does not name')
  assert.deepEqual(missing(rules, index.rules), [], 'rules the index does not name')
  const unknown = [
    ...[...index.skills].filter((name) => !skills.includes(`azion-ui-${name}`)),
    ...[...index.rules].filter((name) => !rules.includes(`azion-ui-${name}`))
  ]
  assert.deepEqual(unknown, [], 'names in the index with no file')
})

test('the build prompt sends the agent to the index, never to every rule', () => {
  for (const file of PROMPTS) {
    const step = /^2\. Before writing any UI, .*$/m.exec(read(file))?.[0] ?? ''
    assert.match(step, /AGENTS\.md/, `${file}: step 2 names AGENTS.md`)
    assert.match(step, /azion-ui-usage/, `${file}: step 2 names the usage skill`)
    assert.match(step, /open only the skill and the rules the index/, file)
    assert.doesNotMatch(step, READ_EVERYTHING, file)
  }
  for (const file of [FRAGMENT, USAGE]) assert.doesNotMatch(read(file), READ_EVERYTHING, file)
})

test('the checks see a prompt that reads everything and an index with a gap', () => {
  assert.match(
    'Read `AGENTS.md`, the skill and all the rules in `.agents/rules/`.',
    READ_EVERYTHING
  )
  assert.match('read AGENTS.md and the rules in `.agents/rules/` before you start', READ_EVERYTHING)
  assert.doesNotMatch('read `AGENTS.md` and the `azion-ui-usage` skill', READ_EVERYTHING)
  const index = indexRows(
    '### Index: what to open for each task\n\n| Task | Skill | Rules |\n| --- | --- | --- |\n| A | `usage` | `imports` |\n\n### Next\n| B | `form` | `motion` |\n'
  )
  assert.deepEqual(missing(['azion-ui-usage', 'azion-ui-form'], index.skills), ['azion-ui-form'])
  assert.deepEqual(missing(['azion-ui-imports', 'azion-ui-motion'], index.rules), [
    'azion-ui-motion'
  ])
})
