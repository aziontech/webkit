import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { dirname, join } from 'node:path'

export const STARTER_BLOCKS = ['view/view-table', 'detail/detail-resource', 'create/create-drawer']

export const ROUTED_VIEWS = STARTER_BLOCKS.map((id) => id.split('/')[1])

export class StepFailure extends Error {}

const QUIET_ENV = { npm_config_update_notifier: 'false', npm_config_fund: 'false', CI: 'true' }

export function step(label, cmd, args, cwd, { env = {}, allowFail = false } = {}) {
  process.stdout.write(`\n[${label}] $ ${cmd} ${args.join(' ')}\n`)
  const run = spawnSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, ...QUIET_ENV, ...env },
    maxBuffer: 256 * 1024 * 1024
  })
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}`
  process.stdout.write(output.split('\n').slice(-40).join('\n'))
  if (run.error) throw new StepFailure(`${label}: ${run.error.message}`)
  if (run.status !== 0 && !allowFail) {
    throw new StepFailure(`${label}: \`${cmd} ${args.join(' ')}\` exited ${run.status}`)
  }
  return { code: run.status, output }
}

export function expect(condition, message) {
  if (!condition) throw new StepFailure(message)
}

export function writeFiles(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true })
    writeFileSync(join(dir, rel), content)
  }
}

export function editJson(path, edit) {
  const json = JSON.parse(readFileSync(path, 'utf8'))
  edit(json)
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`)
}

export function gitCommit(app, message, options = {}) {
  const id = ['-c', 'user.name=Azion UI e2e', '-c', 'user.email=e2e@example.com']
  step('git', 'git', ['add', '-A'], app)
  return step('git', 'git', [...id, 'commit', '-q', '-m', message], app, options)
}

export function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

async function waitFor(url, child, timeoutMs) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new StepFailure(`the server exited ${child.exitCode}`)
    try {
      const res = await fetch(url)
      if (res.status < 500) return
    } catch {
      await new Promise((r) => setTimeout(r, 500))
    }
  }
  throw new StepFailure(`the server at ${url} did not answer in ${timeoutMs} ms`)
}

export async function serve(label, cmd, args, cwd, { port, env = {} }) {
  process.stdout.write(`\n[${label}] $ ${cmd} ${args.join(' ')} (port ${port})\n`)
  const child = spawn(cmd, args, {
    cwd,
    env: { ...process.env, ...QUIET_ENV, PORT: String(port), ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: true
  })
  const logs = []
  child.stdout.on('data', (chunk) => logs.push(String(chunk)))
  child.stderr.on('data', (chunk) => logs.push(String(chunk)))
  const stop = () => {
    try {
      process.kill(-child.pid, 'SIGTERM')
    } catch {
      child.kill('SIGTERM')
    }
  }
  try {
    await waitFor(`http://127.0.0.1:${port}/`, child, 60_000)
  } catch (error) {
    stop()
    throw new StepFailure(`${label}: ${error.message}\n${logs.join('')}`)
  }
  return { stop, logs }
}

export async function fetchPage(url) {
  const res = await fetch(url)
  return { status: res.status, html: await res.text() }
}

export function versionOf(app, name) {
  const pkg = join(app, 'node_modules', name, 'package.json')
  return JSON.parse(readFileSync(pkg, 'utf8')).version
}
