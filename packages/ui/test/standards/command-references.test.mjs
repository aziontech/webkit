import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const COMMANDS = join(ROOT, 'contributing/commands')
const SKILLS = join(ROOT, 'contributing/skills')
const AGENTS = join(ROOT, 'contributing/agents')

const skillNames = readdirSync(SKILLS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
const agentNames = readdirSync(AGENTS)
  .filter((file) => file.endsWith('.md') && !file.startsWith('_'))
  .map((file) => file.slice(0, -'.md'.length))

const commands = readdirSync(COMMANDS)
  .filter((file) => file.endsWith('.md'))
  .map((file) => ({ file, text: readFileSync(join(COMMANDS, file), 'utf8') }))

const SKILL_PATH = /contributing\/skills\/([\w.-]+)\/SKILL\.md/g
const AGENT_PATH = /contributing\/agents\/([\w.-]+)\.md/g
const RELATIVE_PATH = /\]\((\.\.\/(?:skills\/[\w.-]+\/SKILL|agents\/[\w.-]+)\.md)(?:#[^)]*)?\)/g
const BACKTICKED = /`([^`\n]+)`/g

function missingPaths(text, root = ROOT, from = COMMANDS) {
  const missing = []
  for (const re of [SKILL_PATH, AGENT_PATH]) {
    for (const m of text.matchAll(re)) {
      if (!existsSync(join(root, m[0]))) missing.push(m[0])
    }
  }
  for (const m of text.matchAll(RELATIVE_PATH)) {
    if (!existsSync(resolve(from, m[1]))) missing.push(m[1])
  }
  return [...new Set(missing)]
}

function namesWithoutPath(text, skills = skillNames, agents = agentNames) {
  const named = new Set([...text.matchAll(BACKTICKED)].map((m) => m[1].trim()))
  const out = []
  for (const name of skills) {
    if (named.has(name) && !text.includes(`contributing/skills/${name}/SKILL.md`)) {
      out.push(`skill \`${name}\` → contributing/skills/${name}/SKILL.md`)
    }
  }
  for (const name of agents) {
    if (named.has(name) && !text.includes(`contributing/agents/${name}.md`)) {
      out.push(`agent \`${name}\` → contributing/agents/${name}.md`)
    }
  }
  return out
}

test('the skill and agent lists are not empty', () => {
  assert.ok(commands.length > 0)
  assert.ok(skillNames.length > 0)
  assert.ok(agentNames.length > 0)
})

test('every skill or agent path a command names exists', () => {
  const problems = commands.flatMap(({ file, text }) =>
    missingPaths(text).map((path) => `contributing/commands/${file}: ${path} does not exist`)
  )
  assert.deepEqual(problems, [])
})

test('every skill or agent a command names carries its full path in that command', () => {
  const problems = commands.flatMap(({ file, text }) =>
    namesWithoutPath(text).map((line) => `contributing/commands/${file}: ${line}`)
  )
  assert.deepEqual(problems, [])
})

test('a missing path and a bare name are reported', () => {
  assert.deepEqual(missingPaths('see `contributing/skills/no-such-skill-x/SKILL.md`'), [
    'contributing/skills/no-such-skill-x/SKILL.md'
  ])
  assert.deepEqual(missingPaths('see `contributing/agents/no-such-agent-x.md`'), [
    'contributing/agents/no-such-agent-x.md'
  ])
  assert.deepEqual(missingPaths('see [it](../skills/no-such-skill-x/SKILL.md)'), [
    '../skills/no-such-skill-x/SKILL.md'
  ])
  assert.deepEqual(namesWithoutPath('run `token-map`', ['token-map'], ['token-mapper']), [
    'skill `token-map` → contributing/skills/token-map/SKILL.md'
  ])
  assert.deepEqual(namesWithoutPath('spawn `token-mapper`', ['token-map'], ['token-mapper']), [
    'agent `token-mapper` → contributing/agents/token-mapper.md'
  ])
  assert.deepEqual(
    namesWithoutPath(
      'run `token-map` (`contributing/skills/token-map/SKILL.md`)',
      ['token-map'],
      ['token-mapper']
    ),
    []
  )
  assert.deepEqual(namesWithoutPath('run /token-map', ['token-map'], []), [])
})

const rootScripts = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts

const missingScripts = (text) =>
  [...text.matchAll(/(?<![\w-])pnpm (?:run )?([a-z][\w-]*(?::[\w-]+)+)/g)]
    .map((m) => m[1])
    .filter((name) => !(name in rootScripts))

test('every root script the README and the contributor docs name exists', () => {
  const CONTRIBUTOR_DOCS = ['CI', 'CI_CHECKS', 'GATES', 'TESTING', 'AFTER_A_CHANGE'].map(
    (name) => `contributing/docs/${name}.md`
  )
  const files = ['README.md', 'contributing/commands/pr-open.md', ...CONTRIBUTOR_DOCS]
  const problems = files.flatMap((file) =>
    missingScripts(readFileSync(join(ROOT, file), 'utf8')).map((name) => `${file}: pnpm ${name}`)
  )
  assert.deepEqual(problems, [])
  assert.deepEqual(missingScripts('run `pnpm test:no-such-suite`'), ['test:no-such-suite'])
})
