import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  AGENT_LIMIT,
  checkDocs,
  DESCRIPTION_LIMIT,
  descriptionOf,
  DOCUMENT_LIMIT,
  GENERATED,
  kindOf,
  REGISTERS,
  repoDocs,
  sizeFindings
} from '../../../../contributing/hooks/lib/doc-size.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const read = (file) => readFileSync(join(ROOT, file), 'utf8')
const ids = (file, text) => sizeFindings(file, text).map((finding) => finding.id)

test('what an agent follows holds 24,000 characters', () => {
  for (const file of [
    'AGENTS.md',
    'contributing/AGENTS.md',
    'packages/ui/CLAUDE.md',
    'fragments/AGENTS.md',
    'skills/a/SKILL.md',
    'skills/a/references/b.md',
    'contributing/skills/a/SKILL.md',
    'contributing/skills/a/references/deep/b.md',
    'rules/azion-ui-a.md',
    'contributing/rules/a.md',
    'agents/a.md',
    'contributing/agents/a.md',
    'contributing/commands/a.md'
  ]) {
    assert.deepEqual(ids(file, 'x'.repeat(AGENT_LIMIT)), [], file)
    assert.deepEqual(ids(file, 'x'.repeat(AGENT_LIMIT + 1)), ['doc-size'], file)
  }
})

test('every other document holds 40,000 characters, a new one included', () => {
  for (const file of [
    'README.md',
    'NEW_DOCUMENT.md',
    '.specs/button.md',
    '.specs/button/parts.md',
    'packages/ui/blocks/view/view-table/guidelines.md',
    'packages/ui/blocks/view/view-table/notes.md',
    'packages/new-package/docs/new.md',
    'apps/docs/content/brand/new.md',
    'contributing/docs/new.md',
    'release-notes/new.md'
  ]) {
    assert.deepEqual(ids(file, 'x'.repeat(DOCUMENT_LIMIT)), [], file)
    assert.deepEqual(ids(file, 'x'.repeat(DOCUMENT_LIMIT + 1)), ['doc-size'], file)
  }
})

test('a document in a folder no kind covers fails until the folder has a kind', () => {
  assert.equal(kindOf('handbook/intro.md'), null)
  assert.deepEqual(ids('handbook/intro.md', 'short'), ['doc-kind'])
})

test('a description fits the 1,024 characters every conversation carries', () => {
  const doc = (size) => `---\nname: a\ndescription: ${'x'.repeat(size)}\n---\n`
  for (const file of [
    'skills/a/SKILL.md',
    'contributing/agents/a.md',
    'contributing/commands/a.md'
  ]) {
    assert.deepEqual(ids(file, doc(DESCRIPTION_LIMIT)), [])
    assert.deepEqual(ids(file, doc(DESCRIPTION_LIMIT + 1)), ['description-size'])
  }
  assert.equal(
    descriptionOf('---\nname: a\ndescription: >-\n  One two\n  three\nscope: ui\n---\n'),
    'One two three'
  )
  assert.equal(descriptionOf('---\ndescription: Short one\nscope: ui\n---\n'), 'Short one')
})

test('a register and a generated page carry their reason and exist', () => {
  for (const [file, reason] of Object.entries(REGISTERS)) {
    assert.ok(existsSync(join(ROOT, file)), `${file} is gone: remove it from REGISTERS`)
    assert.ok(reason.length > 20, `${file} says why nobody reads it from top to bottom`)
    assert.deepEqual(ids(file, 'x'.repeat(DOCUMENT_LIMIT * 2)), [])
  }
  const scripts = `${read('packages/ui/package.json')}${read('packages/icons/package.json')}`
  for (const [path, check] of Object.entries(GENERATED)) {
    assert.ok(existsSync(join(ROOT, path)), `${path} is gone: remove it from GENERATED`)
    assert.ok(scripts.includes(`"${check}"`), `${path}: ${check} is not a script`)
  }
})

test('every document of the repository has a kind', () => {
  const files = repoDocs(ROOT)
  assert.ok(files.length > 1000, 'the walk finds the documents')
  assert.deepEqual(
    files.filter((file) => !kindOf(file)),
    [],
    'give the folder a kind in contributing/hooks/lib/doc-size.mjs'
  )
})

test('the walk finds a document nobody listed and skips a link and an ignored file', () => {
  const root = mkdtempSync(join(tmpdir(), 'doc-size-'))
  try {
    execFileSync('git', ['init', '-q'], { cwd: root })
    mkdirSync(join(root, 'contributing/docs'), { recursive: true })
    writeFileSync(join(root, '.gitignore'), 'ignored.md\n')
    writeFileSync(join(root, 'ignored.md'), 'x'.repeat(DOCUMENT_LIMIT + 1))
    writeFileSync(join(root, 'contributing/docs/new.md'), 'x'.repeat(DOCUMENT_LIMIT + 1))
    execFileSync('ln', ['-s', 'contributing/docs/new.md', 'linked.md'], { cwd: root })
    assert.deepEqual(
      checkDocs(root).map(({ file, id }) => `${file} ${id}`),
      ['contributing/docs/new.md doc-size']
    )
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('a pull request that changes only a document runs the check, and it blocks', () => {
  const workflow = read('.github/workflows/governance.yml')
  const [trigger, jobs] = workflow.split('\njobs:\n')
  assert.doesNotMatch(trigger, /\n {4}paths(?:-ignore)?:/, 'the workflow runs on every change')
  const job = jobs
    .split(/\n(?= {2}[\w-]+:\n)/)
    .find((text) => text.includes('run check:doc-size\n'))
  assert.ok(job, 'governance.yml runs check:doc-size')
  assert.doesNotMatch(job, /\n {4}if:/, 'the job has no path filter')
  const step = job.split(/\n(?= {6}- )/).find((text) => text.includes('run check:doc-size\n'))
  assert.doesNotMatch(step, /continue-on-error|\n {8}if:/, 'the step always runs and blocks')
  const id = /^ {2}([\w-]+):/.exec(job.trimStart() === job ? job : job.replace(/^\n/, ''))[1]
  const gate = jobs
    .split(/\n(?= {2}[\w-]+:\n)/)
    .find((text) => text.includes('name: Governance Gate'))
  assert.match(gate, new RegExp(`\\n {8}${id},?\\n`), 'the required Governance Gate needs the job')
})
