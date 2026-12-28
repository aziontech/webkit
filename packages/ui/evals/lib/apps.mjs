import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { installDocs, removeDocs, writeJson } from './arms.mjs'

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), '../fixtures')
const CREATE_VITE = 'create-vite@9.3.4'
const STARTER_LEFTOVERS = ['src/components', 'src/assets', 'README.md', '.vscode']
export const NODE_MEMORY = '--max-old-space-size=3072'
const COPY = ['-a', '--reflink=auto']

export function sh(cmd, args, cwd, env = {}) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, CI: 'true', NODE_OPTIONS: NODE_MEMORY, ...env },
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe']
  })
}

const cli = (app, ...args) => sh('npx', ['--no-install', 'azion-ui', ...args], app)

function commit(app, message) {
  const id = ['-c', 'user.name=Eval', '-c', 'user.email=eval@example.com']
  sh('git', ['add', '-A'], app)
  sh('git', [...id, 'commit', '-q', '--no-verify', '--allow-empty', '-m', message], app)
}

export function createBase(base, tarballs) {
  if (existsSync(base)) return
  mkdirSync(dirname(base), { recursive: true })
  const args = ['--yes', CREATE_VITE, 'app', '--template', 'vue-ts', '--no-interactive']
  sh('npx', args, dirname(base))
  if (join(dirname(base), 'app') !== base) sh('mv', [join(dirname(base), 'app'), base])
  sh('git', ['init', '-q'], base)
  sh('npm', ['install', '--no-audit', '--no-fund', ...tarballs, 'vue-router@^5'], base)
  cli(base, 'init', '--yes')
  sh('npm', ['install', '--no-audit', '--no-fund'], base)
  for (const name of STARTER_LEFTOVERS) rmSync(join(base, name), { recursive: true, force: true })
  removeDocs(base)
  cpSync(join(FIXTURES, 'base'), base, { recursive: true })
  const file = join(base, 'package.json')
  const pkg = JSON.parse(readFileSync(file, 'utf8'))
  pkg.name = 'acme-console'
  pkg.scripts = {
    dev: 'vite',
    'type-check': 'vue-tsc --noEmit -p tsconfig.app.json',
    build: 'vite build'
  }
  writeJson(file, pkg)
}

export function createRunApp({ base, app, task, arm, docs }) {
  if (existsSync(app)) throw new Error(`${app} already exists`)
  mkdirSync(dirname(app), { recursive: true })
  sh('cp', [...COPY, base, app])
  cli(app, 'add', task.shell)
  const fixture = join(FIXTURES, task.id)
  if (existsSync(fixture)) cpSync(fixture, app, { recursive: true })
  if (arm !== 'none') {
    installDocs(app, docs[arm])
    mkdirSync(join(app, '.claude'))
    cli(app, 'init', '--yes')
    cpSync(join(FIXTURES, 'base/src/main.ts'), join(app, 'src/main.ts'))
  }
  cli(app, 'css')
  commit(app, 'chore: start')
}
