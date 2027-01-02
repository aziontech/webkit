import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const read = (path) => readFileSync(join(REPO, path), 'utf8')
const load = (path) => import(pathToFileURL(join(REPO, path)).href)

const AGENT_TEXTS = ['rules/*.md', 'agents/*.md', 'fragments/*.md']
const PACKAGE_DOCS = [
  'packages/ui/docs/*.md',
  'packages/ui/docs/toolkit/*.md',
  'packages/ui/docs/generative-ui/*.md'
]
const files = (globs) => globs.flatMap((glob) => globSync(glob, { cwd: REPO })).sort()

const MAINTAINER_NOTES = {
  'a decision code':
    /\b(?!SD-)[A-Z]{2,5}\d*-[A-Z]{1,4}-\d+\b|\b[A-Z]\d{1,2}-[A-Z]{1,4}-\d+\b|\bASSET-\d+\b/,
  'a decision note': /\((?:owner )?decision [A-Z]|\bowner decision\b/i,
  'a repository command': /\bpnpm (?:--filter|sync:base)/,
  'a link out of the package': /\]\((?:\.\.\/)+(?:contributing|\.specs|\.github|apps)\//,
  'a pull request note': /\bthis PR\b/i
}
const REPOSITORY_PATH =
  /(?<!\/main\/)(?:contributing\/|\.specs\/|packages\/ui\/|apps\/(?:docs|demos|visual)\/)/

export function notesIn(text, checks = MAINTAINER_NOTES) {
  return Object.entries(checks).flatMap(([name, pattern]) => {
    const line = text.split('\n').findIndex((part) => pattern.test(part))
    return line === -1 ? [] : [`${line + 1}: ${name}`]
  })
}

test('the rules, agents and docs an app reads carry no maintainer note', () => {
  const found = files([...AGENT_TEXTS, ...PACKAGE_DOCS]).flatMap((file) =>
    notesIn(read(file)).map((note) => `${file}:${note}`)
  )
  assert.deepEqual(found, [])
})

test('a skill carries no decision code and no link out of the package', () => {
  const checks = Object.fromEntries(
    ['a decision code', 'a decision note', 'a link out of the package'].map((name) => [
      name,
      MAINTAINER_NOTES[name]
    ])
  )
  const found = files(['skills/**/*.md']).flatMap((file) =>
    notesIn(read(file), checks).map((note) => `${file}:${note}`)
  )
  assert.deepEqual(found, [])
})

test('the rules, agents and the AGENTS.md block name no path of this repository', () => {
  const found = files(AGENT_TEXTS).flatMap((file) =>
    notesIn(read(file), { 'a repository path': REPOSITORY_PATH }).map((note) => `${file}:${note}`)
  )
  assert.deepEqual(found, [])
})

test('the lint rule lists every plugin rule at its level and names real files', async () => {
  const { default: plugin, HEURISTIC_RULES } = await load('packages/ui/src/eslint-plugin/index.js')
  const guide = read('rules/azion-ui-lint.md')
  const levels = Object.fromEntries(
    [...guide.matchAll(/^\| `([a-z-]+)` \| ([^|]+) \|/gm)].map(([, name, level]) => [
      name,
      level.trim().startsWith('warn') ? 'warn' : 'error'
    ])
  )
  const expected = Object.fromEntries(
    Object.keys(plugin.rules).map((name) => [
      name,
      [...HEURISTIC_RULES].includes(name) ? 'warn' : 'error'
    ])
  )
  assert.deepEqual(
    Object.entries(levels).sort(),
    Object.entries(expected).sort(),
    'rules/azion-ui-lint.md lists each rule once, at the level of the presets'
  )
  const names = [...guide.matchAll(/\b(rule|skill) `(azion-ui-[a-z-]+)`/g)].map(([, kind, name]) =>
    kind === 'rule' ? `rules/${name}.md` : `skills/${name}/SKILL.md`
  )
  assert.ok(names.length > 20)
  assert.deepEqual(
    names.filter((file) => globSync(file, { cwd: REPO }).length === 0),
    []
  )
})

test('the plugin page lists every rule once', async () => {
  const { default: plugin } = await load('packages/ui/src/eslint-plugin/index.js')
  const page = read('packages/ui/docs/toolkit/ESLINT_PLUGIN.md')
  const section = page.split(/^## Rules$/m)[1].split(/^## /m)[0]
  const listed = [...section.matchAll(/^- \*\*`([a-z-]+)`\*\*: /gm)].map(([, name]) => name)
  assert.deepEqual(listed.sort(), Object.keys(plugin.rules).sort())
})

test('the CLI pages describe every command, and the help every heuristic level', () => {
  const cli = read('packages/ui/src/cli/cli.js')
  const commands = [
    .../const COMMANDS = new Set\(\[([\s\S]*?)\]\)/.exec(cli)[1].matchAll(/'(\w+)'/g)
  ]
  const page = ['CLI.md', 'CLI_SETUP.md']
    .map((file) => read(`packages/ui/docs/toolkit/${file}`))
    .join('\n')
  const headings = page.match(/^## .*$/gm).join('\n')
  assert.ok(commands.length > 10)
  assert.deepEqual(
    commands.map(([, name]) => name).filter((name) => !headings.includes(`\`${name}\``)),
    []
  )
  for (const flag of ['--claude', '--no-ci', '--allow-host', '--timeout', '--from'])
    assert.ok(page.includes(`\`${flag}`), `a CLI page names ${flag}`)
  for (const file of [
    ...files(PACKAGE_DOCS),
    'packages/ui/README.md',
    'packages/ui/src/cli/cli.js'
  ])
    assert.doesNotMatch(
      read(file),
      /every (?:rule|one) (?:is|at)(?: still)?(?: an)? `?error`?(?! except|, except)[.,;)*]/,
      `${file}: ten heuristics warn`
    )
})

test('the Stylelint page lists what the config bans', async () => {
  const { default: config } = await load('packages/ui/src/stylelint-config.js')
  const page = read('packages/ui/docs/toolkit/STYLELINT_CONFIG.md')
  for (const name of [...Object.keys(config.rules), 'cubic-bezier()', 'transition: all'])
    assert.ok(page.includes(`\`${name}\``), name)
  const { peerDependencies } = JSON.parse(read('packages/ui/package.json'))
  assert.ok(page.includes(`(${peerDependencies.stylelint})`), 'the peer range of stylelint')
})

test('the config snippets of the docs use the names they import', () => {
  const broken = files([...PACKAGE_DOCS, 'packages/ui/README.md', ...AGENT_TEXTS]).flatMap((file) =>
    [...read(file).matchAll(/```m?js\n([\s\S]*?)```/g)]
      .filter(([, code]) => /\.configs\./.test(code))
      .flatMap(([, code]) =>
        [...code.matchAll(/\b(\w+)\.configs\./g)]
          .filter(([, name]) => !new RegExp(`import (?:\\* as )?${name}\\b`).test(code))
          .map(([, name]) => `${file}: ${name} is not imported`)
      )
  )
  assert.deepEqual(broken, [])
})

test('the adopter agent names the MCP server init registers', async () => {
  const { MCP_SERVER_NAME } = await load('packages/ui/src/cli/init/mcp.js')
  assert.ok(read('agents/azion-ui-adopter.md').includes(`\`${MCP_SERVER_NAME}\``))
})

test('a category an agent is told to ask the MCP for exists in the catalog', () => {
  const categories = new Set(
    globSync('packages/ui/src/components/*/', { cwd: REPO }).map((dir) => dir.split(/[\\/]/).at(-1))
  )
  const asked = files([...AGENT_TEXTS, 'skills/**/*.md']).flatMap((file) =>
    [...read(file).matchAll(/list_components`[^`]{0,40}\bcategory\s+`([a-z-]+)`/g)].map(
      ([, name]) => [file, name]
    )
  )
  assert.ok(categories.has('section') && asked.length > 0)
  assert.deepEqual(
    asked.filter(([, name]) => !categories.has(name)),
    []
  )
})

test('every folder the package guide draws exists', () => {
  const tree = /packages\/ui\/src\/\n([\s\S]*?)```/.exec(read('packages/ui/AGENTS.md'))[1]
  const top = tree
    .split('\n')
    .filter((line) => /^[├└]/.test(line))
    .flatMap((line) => line.split('  ').map((part) => part.replace(/^[├└─ ]+/, '').trim()))
    .filter((part) => /^[\w-]+(?:\/|\.js)$/.test(part))
  assert.ok(top.length > 8)
  assert.deepEqual(
    top.filter((name) => !existsSync(join(REPO, 'packages/ui/src', name))),
    []
  )
})

test('the checks see each kind of maintainer note', () => {
  assert.deepEqual(notesIn('ok\nfine (decision F12-PV-12).'), [
    '2: a decision code',
    '2: a decision note'
  ])
  assert.deepEqual(notesIn('Run `pnpm --filter @aziontech/ui test`.'), ['1: a repository command'])
  assert.deepEqual(notesIn('See [it](../../../contributing/rules/).'), [
    '1: a link out of the package'
  ])
  assert.deepEqual(notesIn('Rule SD-14, UTF-8, WCAG 2.1, CVE-2024-1.'), [])
})
