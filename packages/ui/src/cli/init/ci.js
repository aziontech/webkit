import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { vueTscState } from '../toolchain.js'

export const CI_WORKFLOW_PATH = '.github/workflows/azion-ui.yml'

export const CI_WORKFLOW_NAME = 'Azion UI checks'

const CI_NODE_VERSION = '24'

export const CI_ACTIONS = {
  checkout: 'actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1',
  setupNode: 'actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0',
  setupPnpm: 'pnpm/action-setup@ea17c68df8912ef543352723c149a84f56e3d413 # v6.1.0'
}

const PNPM_FALLBACK_MAJOR = '10'

const LOCKFILES = [
  ['pnpm-lock.yaml', 'pnpm'],
  ['yarn.lock', 'yarn'],
  ['bun.lock', 'bun'],
  ['bun.lockb', 'bun'],
  ['package-lock.json', 'npm'],
  ['npm-shrinkwrap.json', 'npm']
]

const MANAGERS = {
  npm: {
    install: (locked) => (locked ? 'npm ci' : 'npm install'),
    exec: 'npx',
    run: 'npm run'
  },
  pnpm: {
    install: (locked) => (locked ? 'pnpm install --frozen-lockfile' : 'pnpm install'),
    exec: 'pnpm exec',
    run: 'pnpm run'
  },
  yarn: {
    install: () => 'yarn install',
    exec: 'yarn',
    run: 'yarn run'
  },
  bun: {
    install: (locked) => (locked ? 'bun install --frozen-lockfile' : 'bun install'),
    exec: 'bunx',
    run: 'bun run'
  }
}

const NODE_VERSION_FILES = ['.nvmrc', '.node-version']

const run = (name, command) => [`      - name: ${name}`, `        run: ${command}`]

export function detectPackageManager(projectDir, pkg = {}) {
  const declared = /^(npm|pnpm|yarn|bun)@/.exec(String(pkg.packageManager ?? ''))?.[1]
  const lock = LOCKFILES.find(([file]) => existsSync(join(projectDir, file)))
  const name = declared ?? lock?.[1] ?? 'npm'
  return {
    name,
    declared: Boolean(declared),
    locked: Boolean(lock && lock[1] === name),
    ...MANAGERS[name]
  }
}

function gitOutput(projectDir, args) {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))
  )
  const proc = spawnSync('git', args, { cwd: projectDir, encoding: 'utf8', env })
  return proc.status === 0 ? proc.stdout.trim() : ''
}

function defaultBranch(projectDir, git) {
  if (!git?.repo) return 'main'
  const remote = gitOutput(projectDir, ['symbolic-ref', '--short', 'refs/remotes/origin/HEAD'])
  if (remote.startsWith('origin/')) return remote.slice('origin/'.length)
  const current = gitOutput(projectDir, ['symbolic-ref', '--short', 'HEAD'])
  return current === 'master' ? 'master' : 'main'
}

function nodeStep(projectDir) {
  const file = projectDir
    ? NODE_VERSION_FILES.find((name) => existsSync(join(projectDir, name)))
    : null
  const input = file ? `node-version-file: '${file}'` : `node-version: '${CI_NODE_VERSION}'`
  return [
    '      - name: Set up Node.js',
    `        uses: ${CI_ACTIONS.setupNode}`,
    '        with:',
    `          ${input}`
  ]
}

function packageManagerSteps(manager) {
  if (manager.name === 'pnpm') {
    const step = ['      - name: Set up pnpm', `        uses: ${CI_ACTIONS.setupPnpm}`]
    if (!manager.declared) step.push('        with:', `          version: ${PNPM_FALLBACK_MAJOR}`)
    return step
  }
  if (manager.name === 'yarn') return run('Enable Corepack', 'corepack enable')
  if (manager.name === 'bun') return run('Set up Bun', 'npm install --global bun')
  return []
}

function ciWorkflow({
  manager,
  branch = 'main',
  nodeLines = nodeStep(null),
  typeCheck = true,
  typeCheckScript = false,
  build = true
}) {
  const typeCheckCommand = typeCheckScript
    ? `${manager.run} type-check`
    : `${manager.exec} vue-tsc --noEmit`
  const steps = [
    '      - name: Check out the code',
    `        uses: ${CI_ACTIONS.checkout}`,
    '        with:',
    '          persist-credentials: false',
    ...nodeLines,
    ...packageManagerSteps(manager),
    ...run('Install dependencies', manager.install(manager.locked)),
    ...run('Azion UI check', `${manager.exec} azion-ui check --strict`),
    ...(typeCheck ? run('Type-check', typeCheckCommand) : []),
    ...(build ? run('Build', `${manager.run} build`) : [])
  ]
  return [
    `name: ${CI_WORKFLOW_NAME}`,
    '',
    'on:',
    '  pull_request:',
    '  push:',
    `    branches: [${branch}]`,
    '',
    'permissions:',
    '  contents: read',
    '',
    'jobs:',
    '  checks:',
    `    name: ${CI_WORKFLOW_NAME}`,
    '    runs-on: ubuntu-latest',
    '    steps:',
    ...steps,
    ''
  ].join('\n')
}

function nestedRootAdvice(git) {
  return {
    type: 'advise',
    message:
      `This project sits below the repository root ${git.root}, and GitHub runs workflows only ` +
      `from ${git.root}/.github/workflows, so no ${CI_WORKFLOW_PATH} was written. Add the Azion ` +
      'UI checks (azion-ui check --strict, the type-check and the build) to the repository ' +
      'workflow, with this folder as working-directory.'
  }
}

const typeCheckLabel = (script) => (script ? 'the type-check script' : 'vue-tsc')

function typeCheckOf(projectDir, pkg) {
  const typeCheckScript = Boolean(pkg?.scripts?.['type-check'])
  return { typeCheckScript, typeCheck: typeCheckScript || vueTscState(projectDir).typescript }
}

export function ciAction(projectDir, pkg, git) {
  if (existsSync(join(projectDir, CI_WORKFLOW_PATH))) {
    return {
      type: 'report',
      state: 'kept',
      reportResult: 'kept',
      path: CI_WORKFLOW_PATH,
      detail: `${CI_WORKFLOW_PATH} exists, kept as it is`
    }
  }
  if (git?.repo && !git.atRoot) return nestedRootAdvice(git)
  const manager = detectPackageManager(projectDir, pkg)
  const build = Boolean(pkg?.scripts?.build)
  const { typeCheck, typeCheckScript } = typeCheckOf(projectDir, pkg)
  const content = ciWorkflow({
    manager,
    branch: defaultBranch(projectDir, git),
    nodeLines: nodeStep(projectDir),
    typeCheck,
    typeCheckScript,
    build
  })
  const runs = [
    'azion-ui check --strict',
    typeCheck && typeCheckLabel(typeCheckScript),
    build && 'the build'
  ]
    .filter(Boolean)
    .join(', ')
  return {
    type: 'write',
    path: CI_WORKFLOW_PATH,
    content,
    skipIfExists: true,
    note: `runs ${runs} on every pull request, with ${manager.name}`
  }
}
