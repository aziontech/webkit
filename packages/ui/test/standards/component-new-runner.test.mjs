import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  AGENTS,
  agentPrompt,
  parseArgs,
  parseIssue,
  plan
} from '../../../../contributing/scripts/component-new.mjs'
import { hookInput, isText, writeHooks } from '../../../../contributing/scripts/hooks-on-diff.mjs'

const RUNNER = fileURLToPath(
  new URL('../../../../contributing/scripts/component-new.mjs', import.meta.url)
)
const ROOT = fileURLToPath(new URL('../../../../', import.meta.url))

const ISSUE = {
  number: 4242,
  url: 'https://github.com/aziontech/webkit/issues/4242',
  body: [
    '### Proposed name',
    '',
    'usage-meter',
    '',
    '### Figma URL',
    '',
    '_No response_',
    '',
    '### Intent',
    '',
    'Show storage used against the plan limit.',
    '',
    '### Benchmark links',
    '',
    'https://cloudscape.design/components/progress-bar/',
    '',
    '### Where it is used',
    '',
    'Console storage and billing pages.',
    '',
    '### Surface',
    '',
    'Console',
    '',
    '### Acceptance criteria',
    '',
    '- Announced as a meter'
  ].join('\n')
}

test('parses the New component issue form and validates the name', () => {
  const request = parseIssue(ISSUE)
  assert.deepEqual(request.errors, [])
  assert.equal(request.fields.name, 'usage-meter')
  assert.equal(request.fields.figma, undefined)
  const bad = parseIssue({ ...ISSUE, body: ISSUE.body.replace('usage-meter', 'UsageMeter') })
  assert.match(bad.errors.join(), /not kebab-case/)
  const missing = parseIssue({ number: 1, body: '### Proposed name\n\nx' })
  assert.ok(missing.errors.includes('missing field: intent'))
})

test('the agent prompt is the same for every agent and leaves step 9 to the runner', () => {
  const prompt = agentPrompt(parseIssue(ISSUE), 'run-1')
  assert.match(prompt, /contributing\/commands\/component-new\.md/)
  assert.match(prompt, /AGENTS\.md/)
  assert.match(prompt, /Do not commit, push/)
  for (const name of ['claude', 'codex', 'gemini', 'cursor', 'copilot']) {
    assert.ok(AGENTS[name]('P').includes('P'), `${name} receives the prompt`)
  }
  assert.equal(AGENTS.print, null)
})

test('the plan runs every step in order and can resume from one', () => {
  const request = parseIssue(ISSUE)
  const full = plan(request, { runId: 'r', agent: 'codex', from: 'read' })
  assert.deepEqual(
    full.steps.map((step) => step.id),
    ['read', 'branch', 'agent', 'hooks', 'gates', 'usage', 'pr']
  )
  assert.equal(full.branch, 'feat/4242-usage-meter')
  assert.match(full.steps.at(-1).commands.at(-1), /gh pr create --draft/)
  const resumed = plan(request, { runId: 'r', agent: 'print', from: 'hooks' })
  assert.equal(resumed.steps[0].id, 'hooks')
  assert.deepEqual(parseArgs(['12', '--agent', 'gemini', '--dry-run']).issue, '12')
})

test('a dry run calls no agent, git or gh and prints the plan', () => {
  const dir = mkdtempSync(join(tmpdir(), 'component-new-'))
  const file = join(dir, 'issue.json')
  writeFileSync(file, JSON.stringify(ISSUE))
  const before = spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout
  const result = spawnSync(
    process.execPath,
    [
      RUNNER,
      '--issue-file',
      file,
      '--agent',
      'cursor',
      '--dry-run',
      '--json',
      '--run-id',
      'dry-test'
    ],
    { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PATH: '' } }
  )
  rmSync(dir, { recursive: true, force: true })
  assert.equal(result.status, 0, result.stderr)
  const steps = JSON.parse(result.stdout)
  assert.equal(steps.steps.length, 7)
  assert.match(steps.steps[2].commands[0], /^cursor-agent -p/)
  const after = spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout
  assert.equal(after, before)
  const prompt = readFileSync(join(ROOT, 'contributing/logs/dry-test.prompt.md'), 'utf8')
  assert.match(prompt, /issue #4242/)
})

test('the write-time gates replay the hooks Claude Code runs, for any agent', () => {
  const hooks = writeHooks()
  assert.ok(hooks.pre.includes('node contributing/hooks/validate-tokens.mjs'))
  assert.ok(hooks.post.includes('node contributing/hooks/validate-spec-compliance.mjs'))
  assert.equal(hookInput('a.vue', null, 'x').tool_name, 'Write')
  const edit = hookInput('a.vue', 'old', 'new', '/t')
  assert.equal(edit.tool_name, 'Edit')
  assert.equal(edit.tool_input.old_string, 'old')
  assert.equal(edit.transcript_path, '/t')
})

test('the hook replay leaves images and other binary files alone', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d])
  assert.equal(isText(png), false)
  assert.equal(isText(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x41])), false)
  assert.equal(isText(Buffer.from('const a = "olá"\n', 'utf8')), true)
})
