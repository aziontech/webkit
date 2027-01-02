import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import { applyPlan } from '../../src/cli/apply.js'
import { createStarter } from '../../src/cli/create.js'
import {
  CI_ACTIONS,
  CI_WORKFLOW_NAME,
  CI_WORKFLOW_PATH,
  detectPackageManager
} from '../../src/cli/init/ci.js'
import { planInit } from '../../src/cli/plan.js'
import { CLI } from './lib/cli-project.mjs'

const hasGit = !spawnSync('git', ['--version']).error

function tempDir(t) {
  const dir = mkdtempSync(join(tmpdir(), 'azion-ui-ci-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function makeApp(t, { pkg = {}, files = {} } = {}) {
  const dir = tempDir(t)
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ name: 'acme-store', version: '1.0.0', ...pkg }, null, 2)
  )
  mkdirSync(join(dir, 'src'))
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true })
    writeFileSync(join(dir, rel), content)
  }
  return dir
}

const ciOf = (plan) => plan.find((action) => action.path === CI_WORKFLOW_PATH)

const TS_APP = {
  pkg: { scripts: { build: 'vite build' }, devDependencies: { 'vue-tsc': '^3.4.1' } },
  files: { 'tsconfig.json': '{}\n' }
}

test('init plans the CI workflow with least privilege and pinned actions', (t) => {
  const dir = makeApp(t, TS_APP)
  const action = ciOf(planInit(dir, {}))
  assert.equal(action.type, 'write')
  assert.equal(action.skipIfExists, true)
  const text = action.content
  assert.match(text, new RegExp(`^name: ${CI_WORKFLOW_NAME}$`, 'm'))
  assert.match(text, /^ {2}pull_request:$/m)
  assert.match(text, /^ {2}push:\n {4}branches: \[main\]$/m)
  assert.match(text, /^permissions:\n {2}contents: read$/m)
  assert.ok(text.includes(`uses: ${CI_ACTIONS.checkout}`))
  assert.ok(text.includes(`uses: ${CI_ACTIONS.setupNode}`))
  assert.match(text, /node-version: '24'/)
  for (const pinned of Object.values(CI_ACTIONS)) assert.match(pinned, /@[0-9a-f]{40} # v\d/)
})

test('init runs the three checks with npm when the app has no other package manager', (t) => {
  const dir = makeApp(t, TS_APP)
  const text = ciOf(planInit(dir, {})).content
  assert.match(text, /run: npm install$/m)
  assert.match(text, /run: npx azion-ui check --strict$/m)
  assert.match(text, /run: npx vue-tsc --noEmit$/m)
  assert.match(text, /run: npm run build$/m)
  assert.doesNotMatch(text, /\b(pnpm|yarn|bunx?)\b/)
})

test('a create-vue app runs its own type-check script, not a vue-tsc that checks nothing', (t) => {
  const dir = makeApp(t, {
    pkg: { scripts: { build: 'vite build', 'type-check': 'vue-tsc --build' } },
    files: { 'tsconfig.json': '{ "files": [], "references": [] }\n' }
  })
  const action = ciOf(planInit(dir, {}))
  assert.match(action.content, /run: npm run type-check$/m)
  assert.doesNotMatch(action.content, /vue-tsc --noEmit/)
  assert.match(action.note, /the type-check script/)
})

const MANAGERS = [
  {
    name: 'pnpm',
    files: { 'pnpm-lock.yaml': "lockfileVersion: '9.0'\n" },
    install: 'pnpm install --frozen-lockfile',
    check: 'pnpm exec azion-ui check --strict',
    typeCheck: 'pnpm exec vue-tsc --noEmit',
    build: 'pnpm run build'
  },
  {
    name: 'yarn',
    files: { 'yarn.lock': '\n' },
    install: 'yarn install',
    check: 'yarn azion-ui check --strict',
    typeCheck: 'yarn vue-tsc --noEmit',
    build: 'yarn run build'
  },
  {
    name: 'bun',
    files: { 'bun.lock': '{}\n' },
    install: 'bun install --frozen-lockfile',
    check: 'bunx azion-ui check --strict',
    typeCheck: 'bunx vue-tsc --noEmit',
    build: 'bun run build'
  },
  {
    name: 'npm',
    files: { 'package-lock.json': '{}\n' },
    install: 'npm ci',
    check: 'npx azion-ui check --strict',
    typeCheck: 'npx vue-tsc --noEmit',
    build: 'npm run build'
  }
]

for (const manager of MANAGERS) {
  test(`init runs the checks with ${manager.name} when its lockfile is there`, (t) => {
    const dir = makeApp(t, { ...TS_APP, files: { ...TS_APP.files, ...manager.files } })
    assert.equal(detectPackageManager(dir, {}).name, manager.name)
    const text = ciOf(planInit(dir, {})).content
    for (const command of [manager.install, manager.check, manager.typeCheck, manager.build]) {
      assert.ok(text.includes(`run: ${command}\n`), `${manager.name}: ${command}`)
    }
  })
}

test('the packageManager field wins over a lockfile, and pnpm then needs no version input', (t) => {
  const dir = makeApp(t, {
    pkg: { ...TS_APP.pkg, packageManager: 'pnpm@10.4.0' },
    files: { ...TS_APP.files, 'package-lock.json': '{}\n' }
  })
  const text = ciOf(planInit(dir, {})).content
  assert.ok(text.includes(`uses: ${CI_ACTIONS.setupPnpm}`))
  assert.doesNotMatch(text, /version: 10/)
  assert.match(text, /run: pnpm install$/m)
})

test('pnpm without a packageManager field gets a pnpm version', (t) => {
  const dir = makeApp(t, { ...TS_APP, files: { ...TS_APP.files, 'pnpm-lock.yaml': '\n' } })
  assert.match(
    ciOf(planInit(dir, {})).content,
    /uses: pnpm\/action-setup@.*\n {8}with:\n {10}version: 10/
  )
})

test('the workflow follows the Node version file of the app', (t) => {
  const dir = makeApp(t, { ...TS_APP, files: { ...TS_APP.files, '.nvmrc': '24\n' } })
  const text = ciOf(planInit(dir, {})).content
  assert.match(text, /node-version-file: '\.nvmrc'/)
  assert.doesNotMatch(text, /node-version: /)
})

test('a JavaScript app without a build script skips the type-check and the build', (t) => {
  const dir = makeApp(t)
  const text = ciOf(planInit(dir, {})).content
  assert.match(text, /run: npx azion-ui check --strict$/m)
  assert.doesNotMatch(text, /vue-tsc/)
  assert.doesNotMatch(text, /run build/)
})

test('init writes the workflow file', (t) => {
  const dir = makeApp(t, TS_APP)
  const results = applyPlan(dir, planInit(dir, {}))
  const result = results.find((r) => r.action.path === CI_WORKFLOW_PATH)
  assert.equal(result.result, 'written')
  assert.match(readFileSync(join(dir, CI_WORKFLOW_PATH), 'utf8'), /azion-ui check --strict/)
})

test('init keeps an existing workflow file and reports it as kept', (t) => {
  const own = 'name: Our checks\n'
  const dir = makeApp(t, { ...TS_APP, files: { ...TS_APP.files, [CI_WORKFLOW_PATH]: own } })
  const action = ciOf(planInit(dir, {}))
  assert.equal(action.type, 'report')
  assert.equal(action.state, 'kept')
  const result = applyPlan(dir, planInit(dir, {})).find((r) => r.action.path === CI_WORKFLOW_PATH)
  assert.equal(result.result, 'kept')
  assert.equal(readFileSync(join(dir, CI_WORKFLOW_PATH), 'utf8'), own)
})

test('init --no-ci plans no workflow', (t) => {
  const dir = makeApp(t, TS_APP)
  assert.equal(ciOf(planInit(dir, { ci: false })), undefined)
  applyPlan(dir, planInit(dir, { ci: false }))
  assert.ok(!existsSync(join(dir, CI_WORKFLOW_PATH)))
})

test(
  'an app below the git root gets a note instead of a workflow GitHub would never run',
  { skip: !hasGit && 'git is not installed' },
  (t) => {
    const root = tempDir(t)
    spawnSync('git', ['init', '-q'], { cwd: root })
    const dir = join(root, 'apps/store')
    mkdirSync(join(dir, 'src'), { recursive: true })
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'store' }))
    const plan = planInit(dir, {})
    assert.equal(ciOf(plan), undefined)
    assert.ok(plan.some((a) => a.type === 'advise' && a.message.includes(CI_WORKFLOW_PATH)))
  }
)

test('init --dry-run lists the workflow; --no-ci drops it', (t) => {
  const dir = makeApp(t, TS_APP)
  const run = (...flags) =>
    spawnSync(process.execPath, [CLI, 'init', '--dry-run', '--yes', ...flags], {
      cwd: dir,
      encoding: 'utf8'
    })
  const planned = run()
  assert.equal(planned.status, 0, planned.stderr)
  assert.match(planned.stdout, /PLAN {3}write \.github\/workflows\/azion-ui\.yml/)
  const skipped = run('--no-ci')
  assert.equal(skipped.status, 0, skipped.stderr)
  assert.doesNotMatch(skipped.stdout, /azion-ui\.yml/)
  mkdirSync(join(dir, '.github/workflows'), { recursive: true })
  writeFileSync(join(dir, CI_WORKFLOW_PATH), 'name: Ours\n')
  assert.match(run().stdout, /PLAN {3}keep \.github\/workflows\/azion-ui\.yml/)
})

test('create writes the workflow with the build and the type-check of the new app', (t) => {
  const target = join(tempDir(t), 'acme-console')
  const created = createStarter(target, 'app')
  assert.ok(
    created.results.some((r) => r.action.path === CI_WORKFLOW_PATH && r.result === 'written')
  )
  const text = readFileSync(join(target, CI_WORKFLOW_PATH), 'utf8')
  assert.match(text, /run: npx azion-ui check --strict$/m)
  assert.match(text, /run: npx vue-tsc --noEmit$/m)
  assert.match(text, /run: npm run build$/m)
})

test('create --no-ci writes no workflow', (t) => {
  const dir = tempDir(t)
  const args = [CLI, 'create', 'acme-site', '--template', 'site', '--no-ci']
  const run = spawnSync(process.execPath, args, { cwd: dir, encoding: 'utf8' })
  assert.equal(run.status, 0, run.stderr)
  assert.ok(existsSync(join(dir, 'acme-site/.mcp.json')))
  assert.ok(!existsSync(join(dir, 'acme-site', CI_WORKFLOW_PATH)))
  assert.doesNotMatch(run.stdout, /azion-ui\.yml/)
})
