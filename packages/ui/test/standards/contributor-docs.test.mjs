import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { EXAMPLE_AGGREGATE_STEMS } from '../../scripts/lib/naming-rules.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const agents = readFileSync(join(ROOT, 'contributing/AGENTS.md'), 'utf8')
const WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve'
]

test('contributing/AGENTS.md states the Node version of .nvmrc and engines.node', () => {
  const nvmrc = readFileSync(join(ROOT, '.nvmrc'), 'utf8').trim()
  const engines = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).engines.node
  assert.equal(engines, `>=${nvmrc}`)
  assert.match(agents, new RegExp(`Node\\.js: \`>= ${nvmrc}\``))
})

test('contributing/AGENTS.md counts and lists every hook', () => {
  const hooks = readdirSync(join(ROOT, 'contributing/hooks')).filter((file) =>
    file.endsWith('.mjs')
  )
  const word = WORDS[hooks.length]
  assert.match(
    agents,
    new RegExp(`${word[0].toUpperCase()}${word.slice(1)} hooks in`),
    `${hooks.length} hooks`
  )
  for (const hook of hooks) assert.ok(agents.includes(`contributing/hooks/${hook}`), hook)
})

test('contributing/AGENTS.md names only part words the components have', () => {
  for (const retired of ['Portal + Overlay', 'Card composto', 'Sheet/Drawer'])
    assert.ok(!agents.includes(retired), retired)
})

const HISTORY =
  /^contributing\/docs\/(?:DECISIONS|CONSOLE_REVIEW_FOLLOWUPS(?:_STATUS)?|API_V6_GAPS(?:_PAGES)?|KNOWN_FAILURES)\.md$|^contributing\/docs\/reviews\//

const guides = [
  'CONTRIBUTING.md',
  'AGENTS.md',
  ...readdirSync(join(ROOT, 'contributing'), { recursive: true })
    .filter((file) => file.endsWith('.md'))
    .map((file) => `contributing/${file.replaceAll('\\', '/')}`)
    .filter((file) => !HISTORY.test(file))
].map((file) => ({ file, text: readFileSync(join(ROOT, file), 'utf8') }))

const scriptsOf = (dir) =>
  Object.keys(JSON.parse(readFileSync(join(ROOT, dir, 'package.json'), 'utf8')).scripts ?? {})

const workspaces = ['apps', 'packages'].flatMap((folder) =>
  readdirSync(join(ROOT, folder), { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && existsSync(join(ROOT, folder, entry.name, 'package.json'))
    )
    .map((entry) => `${folder}/${entry.name}`)
)
const scripts = new Set(['.', ...workspaces].flatMap(scriptsOf))
const workflows = new Set(readdirSync(join(ROOT, '.github/workflows')))
const hookFiles = new Set(
  ['contributing/hooks', 'contributing/hooks/lib'].flatMap((dir) => readdirSync(join(ROOT, dir)))
)

const SCRIPT_CALL =
  /\bpnpm (?:--filter @aziontech\/[\w-]+ |-C [\w/]+ )?(?:run )?([a-z]+(?::[a-z0-9-]+)+)(?![\w:<*{…-])/g
const WORKFLOW_FILE = /\.github\/workflows\/([\w-]+\.yml)/g
const HOOK_FILE = /contributing\/hooks\/(?:lib\/)?([\w-]+\.mjs)/g

function unknownNames(text) {
  const names = (re) => [...text.matchAll(re)].map((match) => match[1])
  return [
    ...names(SCRIPT_CALL).filter((name) => !scripts.has(name)),
    ...names(WORKFLOW_FILE).filter((name) => !workflows.has(name)),
    ...names(HOOK_FILE).filter((name) => !hookFiles.has(name))
  ]
}

test('unknownNames reports a script, a workflow and a hook that do not exist', () => {
  assert.deepEqual(unknownNames('`pnpm check:nothing` in .github/workflows/none.yml'), [
    'check:nothing',
    'none.yml'
  ])
  assert.deepEqual(unknownNames('contributing/hooks/none.mjs'), ['none.mjs'])
  assert.deepEqual(
    unknownNames('`pnpm --filter @aziontech/ui check:naming`, .github/workflows/governance.yml'),
    []
  )
})

test('every script, workflow and hook a contributor guide names exists', () => {
  const missing = guides.flatMap(({ file, text }) =>
    unknownNames(text).map((name) => `${file}: ${name}`)
  )
  assert.deepEqual(missing, [])
})

test('contributing/hooks/README.md has a section for every wired hook', () => {
  const settings = readFileSync(join(ROOT, '.claude/settings.json'), 'utf8')
  const readme = readFileSync(join(ROOT, 'contributing/hooks/README.md'), 'utf8')
  const headings = readme.split('\n').filter((line) => line.startsWith('#'))
  const wired = [...settings.matchAll(HOOK_FILE)].map((match) => match[1])
  assert.ok(wired.length > 0)
  for (const hook of wired)
    assert.ok(
      headings.some((heading) => heading.includes(hook)),
      `${hook} has no heading in contributing/hooks/README.md`
    )
})

test('only the text that retires them names the aggregate example files', () => {
  const allowed = new Set([
    'contributing/rules/naming.md',
    'contributing/docs/BUILD_GUIDE.md',
    'contributing/commands/component-create.md'
  ])
  const found = guides
    .filter(({ file }) => !allowed.has(file))
    .filter(({ text }) =>
      Object.keys(EXAMPLE_AGGREGATE_STEMS).some((stem) => text.includes(`\`${stem}.vue\``))
    )
    .map(({ file }) => file)
  assert.deepEqual(found, [])
})

test('TYPOGRAPHY.md lists every text style and TOKENS.md every animation', async () => {
  const doc = (name) => readFileSync(join(ROOT, 'contributing/docs', name), 'utf8')
  const source = join(ROOT, 'packages/theme/src/tokens')
  const { typography } = await import(join(source, 'semantic/typography.js'))
  const { animate } = await import(join(source, 'primitives/animations/animate.js'))
  const inRange = /^text-(?:heading-(?:3xl|2xl|xl|lg|md|sm)|body-(?:lg|md|sm|xs|2xs))$/
  const styles = Object.keys(typography).filter((name) => !inRange.test(name))
  const animations = Object.keys(animate).map((name) => `animate-${name}`)
  const unlisted = (names, text) => names.filter((name) => !text.includes(`\`${name}\``))
  assert.ok(styles.length + animations.length > 40)
  assert.deepEqual(unlisted(styles, doc('TYPOGRAPHY.md')), [])
  assert.deepEqual(unlisted(animations, doc('TOKENS.md')), [])
})
