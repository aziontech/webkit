import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { ARMS, installDocs, projectInstructions, removeDocs } from '../../evals/lib/arms.mjs'
import { missingComponents, strictErrors, verdict } from '../../evals/lib/grade.mjs'
import { LIMITS, parseCells, planCells, stopReason } from '../../evals/lib/plan.mjs'
import { publicRun, summarize, wilson } from '../../evals/lib/report.mjs'
import { parseEvents, readSession, sessionArgs, sessionEnv } from '../../evals/lib/session.mjs'
import { main } from '../../evals/run.mjs'
import { TASKS } from '../../evals/tasks.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO = resolve(PKG, '../..')
const pkg = JSON.parse(readFileSync(join(PKG, 'package.json'), 'utf8'))

const put = (root, file, text) => {
  mkdirSync(dirname(join(root, file)), { recursive: true })
  writeFileSync(join(root, file), text)
}

const paid = (costUsd) => ({ session: { costUsd } })

test('the evals never ship', () => {
  assert.ok(!pkg.files.some((entry) => /^(?:\.|\*|evals)/.test(entry)))
})

test('no workflow starts the paid sessions', () => {
  const { scripts } = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8'))
  assert.ok(
    ![...Object.values(scripts), ...Object.values(pkg.scripts)].join().includes('evals/run')
  )
})

test('every task names real components, blocks, a fixture and a grader', () => {
  for (const task of TASKS) {
    const names = task.components.flat().filter((name) => typeof name === 'string')
    for (const name of names) {
      assert.ok(pkg.exports[`./${name}`], `${task.id}: ${name}`)
    }
    for (const id of [task.shell, ...task.blocks]) {
      assert.ok(existsSync(join(PKG, 'blocks', id)), `${task.id}: ${id}`)
    }
    assert.ok(existsSync(join(PKG, 'evals/fixtures', task.id)), task.id)
    assert.ok(existsSync(join(PKG, 'evals/graders', `${task.id}.mjs`)), task.id)
  }
})

test('a prompt never names a component or a block, so the docs do the work', () => {
  for (const { id, prompt } of TASKS) {
    assert.doesNotMatch(prompt, /@aziontech|DataTable|ConfirmDialog|EmptyState|azion-ui/, id)
  }
})

test('the plan covers every task and arm once', () => {
  const cells = planCells(['a', 'b'], ARMS)
  assert.equal(new Set(cells.map(({ task, arm }) => `${task}.${arm}`)).size, 6)
  assert.deepEqual(parseCells('a:now,b:none:2'), [
    { task: 'a', arm: 'now', attempt: 1 },
    { task: 'b', arm: 'none', attempt: 2 }
  ])
})

test('the sessions stop at the run limit and before the cost limit', () => {
  assert.equal(stopReason({ runs: [], running: 0 }), '')
  assert.match(stopReason({ runs: Array(LIMITS.runs).fill(paid(0)), running: 0 }), /runs/)
  assert.match(stopReason({ runs: [paid(38)], running: 0 }), /dollars/)
  assert.match(stopReason({ runs: [paid(33)], running: 2 }), /dollars/)
})

test('a session with no reported cost counts as the most it could cost', () => {
  const runs = Array(13).fill({ session: { costUsd: null } })
  assert.match(stopReason({ runs, running: 0 }), /dollars/)
})

test('run refuses to spend money without --pay', async () => {
  await assert.rejects(main(['run', '--work', tmpdir()]), /--pay/)
})

test('a session reads no user settings, no MCP server and no network tool', () => {
  const args = sessionArgs({ prompt: 'x', model: 'm', budget: 1, instructions: 'read this' })
  assert.equal(args[args.indexOf('--setting-sources') + 1], 'project')
  assert.ok(args.includes('--strict-mcp-config'))
  assert.ok(args.includes('--no-session-persistence'))
  assert.doesNotMatch(args[args.indexOf('--tools') + 1], /Web|Agent/)
  assert.equal(args.at(-1), 'read this')
  const env = sessionEnv({ HOME: '/h', PATH: '/p', CLAUDE_CODE_SESSION_ID: 's', SECRET: 'x' })
  assert.equal(env.SECRET, undefined)
  assert.equal(env.CLAUDE_CODE_SESSION_ID, undefined)
  assert.equal(env.HOME, '/h')
})

test('each arm gets only its own docs', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'evals-arms-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const app = join(root, 'app')
  const installed = join(app, 'node_modules/@aziontech/ui')
  put(app, 'AGENTS.md', 'old')
  put(app, '.claude/skills/a/SKILL.md', 'old')
  put(installed, 'llms/llms.txt', 'old')
  put(installed, 'src/button.vue', 'code')
  removeDocs(app)
  assert.equal(projectInstructions(app), '')
  assert.ok(!existsSync(join(installed, 'llms')) && !existsSync(join(app, '.claude')))
  assert.ok(existsSync(join(installed, 'src/button.vue')))

  const docs = join(root, 'docs')
  for (const name of ['skills', 'rules', 'agents', 'fragments']) put(docs, `${name}/a.md`, 'new')
  put(docs, 'packages/ui/llms/llms.txt', 'new')
  installDocs(app, docs)
  assert.equal(readFileSync(join(installed, 'llms/llms.txt'), 'utf8'), 'new')
  put(app, 'AGENTS.md', 'read the skill')
  assert.match(projectInstructions(app), /read the skill/)
})

test('a log gives the cost, the tokens and the docs that were read', () => {
  const lines = [
    { type: 'system', subtype: 'init', model: 'm' },
    'not json',
    {
      type: 'assistant',
      message: {
        content: [
          {
            type: 'tool_use',
            id: '1',
            name: 'Read',
            input: { file_path: '/a/.agents/skills/x.md' }
          },
          { type: 'tool_use', id: '2', name: 'Read', input: { file_path: '/a/src/App.vue' } }
        ]
      }
    },
    {
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: '1', content: 'abcd' }] }
    },
    {
      type: 'user',
      message: { content: [{ type: 'tool_result', tool_use_id: '2', content: 'zz' }] }
    },
    {
      type: 'result',
      subtype: 'success',
      num_turns: 3,
      total_cost_usd: 0.5,
      duration_ms: 2000,
      usage: { input_tokens: 1, output_tokens: 2 }
    }
  ]
  const text = lines.map((line) => (typeof line === 'string' ? line : JSON.stringify(line)))
  const session = readSession(parseEvents(text.join('\n')))
  assert.equal(session.docsChars, 4)
  assert.equal(session.costUsd, 0.5)
  assert.equal(session.finished, true)
  assert.equal(readSession([]).finished, false)
})

test('a component counts by its root path too, and a missing one is named', () => {
  assert.deepEqual(missingComponents([['drawer'], ['switch']], new Set(['drawer-root'])), [
    ['switch']
  ])
  assert.deepEqual(missingComponents([[/-section$/]], new Set(['hero-section'])), [])
})

test('the arm without docs is not failed for having no docs', () => {
  const findings = [
    { severity: 'error', check: 'agent files' },
    { severity: 'warn', message: 'a' },
    { severity: 'error', message: 'b' }
  ]
  assert.deepEqual(strictErrors({ findings }), [{ severity: 'error', message: 'b' }])
})

test('a page works only when it type-checks, builds and passes every check', () => {
  const good = { pass: true, detail: [] }
  const result = {
    typeCheck: good,
    build: good,
    strict: good,
    components: good,
    axe: good,
    checks: [{ name: 'a', pass: true }]
  }
  assert.equal(verdict(result).works, true)
  assert.equal(verdict({ ...result, checks: [] }).works, false)
  assert.equal(verdict({ ...result, typeCheck: { pass: false } }).works, false)
  assert.equal(verdict({ ...result, axe: { pass: false } }).standard, false)
})

test('few runs give a wide range', () => {
  const [low, high] = wilson(10, 10)
  assert.ok(low > 0.7 && low < 0.75 && high > 0.99)
  assert.equal(summarize([]).runs, 0)
})

test('saved results carry no path, command or text of the session', () => {
  const session = { docsRead: ['/root/x'], denied: ['cat /root/x'], summary: 'text', turns: 1 }
  const saved = JSON.stringify(publicRun({ task: 'a', arm: 'now', session }))
  assert.doesNotMatch(saved, /root|text/)
  const file = join(PKG, 'evals/results/2026-12-28-pilot.json')
  assert.doesNotMatch(readFileSync(file, 'utf8'), /\/root|\/tmp\/|scratchpad/)
})
