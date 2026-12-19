import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { STANDARDS } from '../../../../contributing/hooks/lib/standards.mjs'
import { GATES } from '../../scripts/run-gates.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const GUIDE = join(ROOT, 'contributing/docs/BUILD_GUIDE.md')
const guide = readFileSync(GUIDE, 'utf8')

const STEPS = [
  'Request',
  'Research and reuse',
  'Spec',
  'Review',
  'Build',
  'Tests',
  'Examples',
  'Gates',
  '`ui-craft` review',
  'Usage check',
  'Pull request'
]

const KINDS = [
  'Component',
  'Composition component',
  'Content component',
  'Page section',
  'Docs component',
  'Block',
  'Page block',
  'Demo flow'
]

const HOOKS = readdirSync(join(ROOT, 'contributing/hooks'))
  .filter((file) => file.endsWith('.mjs'))
  .map((file) => file.replace(/\.mjs$/, ''))

const CHECKS = new Set([
  ...GATES.map((gate) => gate.id),
  ...HOOKS,
  'component-new.mjs',
  'check-usage.mjs',
  'run-gates.mjs',
  'review'
])

const links = (text) =>
  [...text.replace(/```[\s\S]*?```/g, '').matchAll(/\]\(([^)\s#]+)(?:#[^)\s]*)?\)/g)]
    .map((match) => match[1])
    .filter((href) => !/^[a-z][a-z0-9+.-]*:/i.test(href) && !href.startsWith('/'))
    .map((href) => relative(ROOT, resolve(dirname(GUIDE), href)))

const section = (heading, level) => {
  const marker = `${'#'.repeat(level)} ${heading}\n`
  const start = guide.indexOf(marker)
  if (start === -1) return null
  const rest = guide.slice(start + marker.length)
  const next = rest.search(new RegExp(`^#{2,${level}} `, 'm'))
  return next === -1 ? rest : rest.slice(0, next)
}

test('every standard in standards.mjs is linked from the build guide', () => {
  const linked = new Set(links(guide))
  const missing = STANDARDS.map((standard) => `contributing/rules/${standard.id}.md`).filter(
    (path) => !linked.has(path)
  )
  assert.deepEqual(missing, [])
})

test('every file the build guide links exists', () => {
  const broken = links(guide).filter((path) => !existsSync(join(ROOT, path)))
  assert.deepEqual(broken, [])
})

test("the guide runs the eleven steps in order, each with a Do, a Don't and its gate", () => {
  const steps = [...guide.matchAll(/^### (\d+)\. (.+)$/gm)].map((match) => [
    Number(match[1]),
    match[2]
  ])
  assert.deepEqual(
    steps,
    STEPS.map((step, index) => [index + 1, step])
  )
  STEPS.forEach((step, index) => {
    const body = section(`${index + 1}. ${step}`, 3) ?? ''
    assert.match(body, /^- \*\*Do:\*\* /m, `${step}: Do`)
    assert.match(body, /^- \*\*Don't:\*\* /m, `${step}: Don't`)
    const checked = /^\*\*Checked by:\*\*([\s\S]+?)(?:\n\n|$)/m.exec(body)?.[1] ?? ''
    const named = [...checked.matchAll(/`([^`]+)`/g)].map((match) => match[1])
    assert.ok(
      named.some((name) => CHECKS.has(name)) || /\breview\b/.test(checked),
      `${step}: names a gate, a hook or the review that checks it`
    )
  })
})

test('the guide has one checklist per kind of piece', () => {
  const checklists = section('Checklists', 2) ?? ''
  const kinds = [...checklists.matchAll(/^### (.+)$/gm)].map((match) => match[1])
  assert.deepEqual(kinds, KINDS)
})

test('the build commands and the contributor skills link the guide instead of repeating it', () => {
  const files = [
    ...readdirSync(join(ROOT, 'contributing/commands'))
      .filter((file) => file.endsWith('.md'))
      .map((file) => join(ROOT, 'contributing/commands', file)),
    ...readdirSync(join(ROOT, 'contributing/skills')).map((dir) =>
      join(ROOT, 'contributing/skills', dir, 'SKILL.md')
    ),
    ...['AGENTS.md', 'CONTRIBUTING.md', 'contributing/AGENTS.md', 'contributing/README.md'].map(
      (file) => join(ROOT, file)
    )
  ].filter((file) => existsSync(file))
  const missing = files
    .filter((file) => !readFileSync(file, 'utf8').includes('BUILD_GUIDE.md'))
    .map((file) => relative(ROOT, file))
  assert.deepEqual(missing, [])
})

test('the contributor entry points name no retired part or prop', () => {
  const files = [
    GUIDE,
    ...[
      'AGENTS.md',
      'CONTRIBUTING.md',
      'contributing/AGENTS.md',
      'contributing/docs/COMPONENT_REQUIREMENTS.md'
    ].map((file) => join(ROOT, file))
  ]
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const retired of [/\bPortal\b/, /\bOverlay\b/, /\bSheet\b/, /\bkind=/])
      assert.doesNotMatch(text, retired, `${basename(file)} ${retired}`)
  }
})
