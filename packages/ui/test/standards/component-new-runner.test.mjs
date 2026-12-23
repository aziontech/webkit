import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  AGENTS,
  GATES,
  addablePaths,
  agentEnv,
  agentPrompt,
  checkEnv,
  fixPrompt,
  parseArgs,
  parseHandOff,
  parseIssue,
  publishEnv,
  plan,
  refusedChanges
} from '../../../../contributing/scripts/component-new.mjs'
import {
  hookInput,
  isText,
  main as hooksOnDiff,
  removeStaleScratch,
  shadowTree,
  writeHooks
} from '../../../../contributing/scripts/hooks-on-diff.mjs'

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

test('the prompts keep derived files out of the branch and leave pre-existing failures alone', () => {
  for (const prompt of [
    agentPrompt(parseIssue(ISSUE), 'run-1'),
    fixPrompt('run-1', [{ command: 'x', output: 'y' }])
  ]) {
    assert.match(prompt, /Never commit derived files/)
    assert.match(prompt, /MAX_ASSERTIONS/)
    assert.match(prompt, /pnpm sync:base/)
    assert.match(prompt, /Pre-existing failures \(not fixed here\)/)
    assert.match(prompt, /git worktree add/)
  }
})

test('the runner gates run the branch profile', () => {
  assert.deepEqual(GATES, [
    ['pnpm', '--filter', '@aziontech/ui', 'run', 'gates', '--', '--profile', 'branch']
  ])
})

test('the hooks and gates run without a token or key, and the agent without a GitHub token', () => {
  const env = { PATH: '/bin', GH_TOKEN: 'a', GITHUB_TOKEN: 'b', ANTHROPIC_API_KEY: 'c' }
  assert.deepEqual(checkEnv(env), { PATH: '/bin' })
  assert.deepEqual(agentEnv(env), { PATH: '/bin', ANTHROPIC_API_KEY: 'c' })
  assert.deepEqual(publishEnv(env), { PATH: '/bin', GH_TOKEN: 'a', GITHUB_TOKEN: 'b' })
})

test('the runner commits only the paths that are not derived', () => {
  const porcelain = [
    ' M packages/ui/catalog.json',
    '?? .specs/usage-meter.md',
    ' M packages/ui/package.json',
    'R  packages/ui/src/new.vue',
    'packages/ui/src/old.vue',
    ''
  ].join('\0')
  assert.deepEqual(addablePaths(porcelain), [
    '.specs/usage-meter.md',
    'packages/ui/package.json',
    'packages/ui/src/new.vue'
  ])
})

test('the plan runs every step in order and can resume from one', () => {
  const request = parseIssue(ISSUE)
  const full = plan(request, { runId: 'r', agent: 'codex', from: 'read' })
  assert.deepEqual(
    full.steps.map((step) => step.id),
    ['read', 'branch', 'agent', 'hooks', 'gates', 'push', 'usage', 'pr']
  )
  assert.equal(full.branch, 'feat/4242-usage-meter')
  assert.match(full.steps.at(-1).commands.at(-1), /gh pr create --draft/)
  const based = plan(request, {
    runId: 'r',
    agent: 'codex',
    from: 'read',
    base: 'feat/webkit-ai-ready'
  })
  assert.equal(based.base, 'feat/webkit-ai-ready')
  assert.deepEqual(based.steps[1].commands, [
    'git fetch origin feat/webkit-ai-ready',
    'git switch -c feat/4242-usage-meter origin/feat/webkit-ai-ready'
  ])
  assert.match(based.steps.at(-1).commands.at(-1), /--base feat\/webkit-ai-ready /)
  assert.doesNotMatch(JSON.stringify(based.steps), /git add -A/)
  assert.equal(parseArgs(['12', '--base', 'main']).base, 'main')
  const resumed = plan(request, { runId: 'r', agent: 'print', from: 'hooks' })
  assert.equal(resumed.steps[0].id, 'hooks')
  assert.deepEqual(parseArgs(['12', '--agent', 'gemini', '--dry-run']).issue, '12')
})

test('on CI one job builds with a read token and the other publishes without running the change', () => {
  const request = parseIssue(ISSUE)
  const ids = (options) =>
    plan(request, { runId: 'r', agent: 'claude', from: 'read', ...options }).steps.map(
      ({ id }) => id
    )
  assert.deepEqual(ids({ handOff: '/tmp/x' }), ['read', 'branch', 'agent', 'hooks', 'gates'])
  assert.deepEqual(ids({ publish: '/tmp/x' }), ['read', 'branch', 'push', 'usage', 'pr'])

  const workflow = readFileSync(join(ROOT, '.github/workflows/component-new.yml'), 'utf8')
  const [build, publish] = workflow.split(/\n {2}publish:\n/)
  assert.doesNotMatch(build, /: write/)
  assert.match(build, /--hand-off "\$HAND_OFF"/)
  assert.match(publish, /contents: write/)
  assert.match(publish, /--publish "\$HAND_OFF"/)
  assert.doesNotMatch(publish, /ANTHROPIC_API_KEY|pnpm|npm ci|npx/)
})

test('the publish job refuses a patch outside the component, a link, an executable or a derived file', () => {
  const raw = (mode, status, ...paths) =>
    `:000000 ${mode} ${'0'.repeat(40)} ${'a'.repeat(40)} ${status}\0${paths.join('\0')}\0`
  const fine = [
    raw('100644', 'A', '.specs/usage-meter.md'),
    raw('100644', 'M', 'packages/ui/package.json'),
    raw('000000', 'D', 'packages/ui/src/old.vue')
  ].join('')
  assert.deepEqual(refusedChanges(fine), [])
  const bad = [
    raw('100644', 'M', '.github/workflows/publish-ui.yml'),
    raw('100644', 'M', 'contributing/scripts/component-new.mjs'),
    raw('100644', 'M', 'packages/ui/scripts/run-gates.mjs'),
    raw('100644', 'M', 'packages/ui/catalog.json'),
    raw('120000', 'A', 'packages/ui/src/link.vue'),
    raw('100755', 'A', 'packages/ui/src/run.sh'),
    raw('100644', 'R100', 'packages/ui/src/a.vue', 'package.json')
  ].join('')
  assert.deepEqual(refusedChanges(bad), [
    '.github/workflows/publish-ui.yml',
    'contributing/scripts/component-new.mjs',
    'packages/ui/scripts/run-gates.mjs',
    'packages/ui/catalog.json',
    'packages/ui/src/link.vue',
    'packages/ui/src/run.sh',
    'package.json'
  ])
})

test('the publish job reads the hand-off as data: a real commit, plain short text', () => {
  const sha = 'b'.repeat(40)
  const record = parseHandOff(
    JSON.stringify({
      baseSha: sha,
      gates: [{ command: 'pnpm `x`\n@octocat', ok: 'yes' }],
      usagePrompt: 'Show <b>usage</b>'
    })
  )
  assert.deepEqual(record, {
    baseSha: sha,
    gates: [{ command: 'pnpm x octocat', ok: false }],
    usagePrompt: 'Show busage/b'
  })
  assert.throws(() => parseHandOff(JSON.stringify({ baseSha: '--upload-pack=x' })), /base commit/)
  assert.equal(parseHandOff('{"stopped":"@all STOPPED"}').stopped, 'all STOPPED')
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
  assert.equal(steps.steps.length, 8)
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

test('the hook replay shows the pre hooks the base file in a scratch tree, never in the checkout', () => {
  const root = mkdtempSync(join(tmpdir(), 'hooks-root-'))
  const scratch = mkdtempSync(join(tmpdir(), 'hooks-scratch-'))
  try {
    mkdirSync(join(root, 'src/parts'), { recursive: true })
    writeFileSync(join(root, 'package.json'), '{}')
    writeFileSync(join(root, 'src/new.vue'), 'after')
    writeFileSync(join(root, 'src/old.ts'), 'after')
    writeFileSync(join(root, 'src/parts/kept.ts'), 'kept')

    const added = shadowTree(join(scratch, 'a'), 'src/new.vue', null, root)
    assert.equal(existsSync(join(added, 'src/new.vue')), false)
    assert.equal(readFileSync(join(added, 'src/old.ts'), 'utf8'), 'after')
    assert.equal(readFileSync(join(added, 'src/parts/kept.ts'), 'utf8'), 'kept')
    assert.ok(lstatSync(join(added, 'package.json')).isSymbolicLink())

    const edited = shadowTree(join(scratch, 'b'), 'src/old.ts', 'before', root)
    assert.equal(readFileSync(join(edited, 'src/old.ts'), 'utf8'), 'before')
    assert.equal(
      hookInput('src/old.ts', 'before', 'after', null, edited).tool_input.file_path,
      join(edited, 'src/old.ts')
    )

    rmSync(scratch, { recursive: true, force: true })
    assert.equal(readFileSync(join(root, 'src/new.vue'), 'utf8'), 'after')
    assert.equal(readFileSync(join(root, 'src/old.ts'), 'utf8'), 'after')
    assert.equal(readFileSync(join(root, 'src/parts/kept.ts'), 'utf8'), 'kept')
  } finally {
    rmSync(root, { recursive: true, force: true })
    rmSync(scratch, { recursive: true, force: true })
  }
})

test('the hook replay clears the scratch a killed run left, and only that', () => {
  const dir = mkdtempSync(join(tmpdir(), 'hooks-tmp-'))
  try {
    const dead = spawnSync(process.execPath, ['-e', 'process.pid']).pid
    mkdirSync(join(dir, `azion-ui-hooks-${dead}-abc`))
    mkdirSync(join(dir, `azion-ui-hooks-${process.pid}-def`))
    mkdirSync(join(dir, 'other'))
    removeStaleScratch(dir)
    assert.equal(existsSync(join(dir, `azion-ui-hooks-${dead}-abc`)), false)
    assert.ok(existsSync(join(dir, `azion-ui-hooks-${process.pid}-def`)))
    assert.ok(existsSync(join(dir, 'other')))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the hook replay refuses a --timeout that is not a number of seconds', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  assert.equal(await hooksOnDiff(['--timeout', 'soon']), 1)
  assert.equal(await hooksOnDiff(['--timeout', '-5']), 1)
  assert.deepEqual(
    errors.mock.calls.map((call) => call.arguments[0]),
    ['✖ --timeout takes a number of seconds.', '✖ --timeout takes a number of seconds.']
  )
})
