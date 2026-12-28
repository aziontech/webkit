import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { freePort, serve } from '../../scripts/lib/starter-e2e.mjs'
import { NODE_MEMORY } from './apps.mjs'
import { axeProblems, chromium, open, sidewaysPixels } from './browser.mjs'

const IMPORT = /@aziontech\/ui\/([a-z0-9/-]+)/g
const DOCS_ONLY = new Set(['agent files', 'husky prepare script', 'mcp server'])

function command(app, cmd, args) {
  const run = spawnSync(cmd, args, {
    cwd: app,
    encoding: 'utf8',
    env: { ...process.env, CI: 'true', NODE_OPTIONS: NODE_MEMORY },
    maxBuffer: 64 * 1024 * 1024
  })
  return { ok: run.status === 0, output: `${run.stdout}${run.stderr}` }
}

export function strictErrors(json) {
  return json.findings.filter(
    (finding) => finding.severity === 'error' && !DOCS_ONLY.has(finding.check)
  )
}

const base = (subpath) => subpath.replace(/-root$/, '')

export function missingComponents(expected, used) {
  const names = [...used].map(base)
  return expected.filter(
    (options) =>
      !options.some((option) =>
        names.some((name) => (option instanceof RegExp ? option.test(name) : name === option))
      )
  )
}

function changedSources(app) {
  const { output } = command(app, 'git', ['status', '--porcelain', '-uall', '--', 'src'])
  return output
    .split('\n')
    .map((line) => line.slice(3).trim())
    .filter((file) => /\.(vue|ts)$/.test(file) && existsSync(join(app, file)))
}

export function gradeCode(app, task) {
  const typeCheck = command(app, 'npm', ['run', 'type-check'])
  const build = command(app, 'npm', ['run', 'build'])
  const strict = command(app, 'npx', ['--no-install', 'azion-ui', 'check', '--strict', '--json'])
  const files = changedSources(app)
  const source = files.map((file) => readFileSync(join(app, file), 'utf8')).join('\n')
  const used = new Set([...source.matchAll(IMPORT)].map(([, subpath]) => subpath))
  const blocks = JSON.parse(readFileSync(join(app, 'azion-ui.blocks.json'), 'utf8'))
  const text = JSON.stringify(blocks)
  let findings
  try {
    findings = strictErrors(
      JSON.parse(
        strict.output.slice(strict.output.indexOf('{\n'), strict.output.lastIndexOf('}') + 1)
      )
    )
  } catch {
    findings = [{ source: 'check', message: strict.output.slice(0, 400) }]
  }
  return {
    typeCheck: { pass: typeCheck.ok, detail: typeCheck.ok ? '' : typeCheck.output.slice(-1200) },
    build: { pass: build.ok, detail: build.ok ? '' : build.output.slice(0, 1200) },
    strict: {
      pass: findings.length === 0,
      detail: findings.map(({ file, line, message }) => `${file ?? ''}:${line ?? ''} ${message}`)
    },
    components: {
      pass: missingComponents(task.components, used).length === 0,
      detail: missingComponents(task.components, used).map(String)
    },
    blocks: task.blocks.filter((id) => text.includes(`"${id}"`)),
    files
  }
}

async function look(page, shots, name) {
  mkdirSync(shots, { recursive: true })
  await page.screenshot({ path: join(shots, `${name}.png`) })
}

async function gradeBehaviour({ browser, origin, task, shots }) {
  const { grade, path } = await import(`../graders/${task.id}.mjs`)
  const checks = []
  const pageErrors = []
  const axe = []
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    colorScheme: 'dark'
  })
  page.setDefaultTimeout(5000)
  page.on('pageerror', (error) => pageErrors.push(error.message))
  const check = (name, pass, detail = '') =>
    checks.push({ name, pass: Boolean(pass), detail: pass ? '' : detail })
  const shoot = async (name) => {
    await look(page, shots, name)
    axe.push(...(await axeProblems(page)).map((problem) => `${name}: ${problem}`))
  }
  try {
    await grade({ page, origin, check, look: shoot })
  } catch (error) {
    check('the grader reached the end', false, String(error.message).slice(0, 400))
  }
  await page.close()

  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    colorScheme: 'light'
  })
  await open(phone, origin, path)
  await look(phone, shots, 'phone')
  const extra = await sidewaysPixels(phone)
  check('fits a phone', extra <= 1, `${extra}px wider`)
  axe.push(...(await axeProblems(phone)).map((problem) => `phone: ${problem}`))
  await phone.close()
  check('no page error', pageErrors.length === 0, pageErrors.join('; ').slice(0, 400))
  return { checks, axe: { pass: axe.length === 0, detail: [...new Set(axe)] } }
}

export async function gradeApp(app, task, shots) {
  const code = gradeCode(app, task)
  if (!code.build.pass) return verdict({ ...code, checks: [], axe: { pass: false, detail: [] } })
  const port = await freePort()
  const vite = join(app, 'node_modules/vite/bin/vite.js')
  const args = [vite, 'preview', '--port', String(port), '--strictPort', '--host', '127.0.0.1']
  const server = await serve('preview', process.execPath, args, app, { port })
  const browser = await chromium().launch()
  try {
    const origin = `http://127.0.0.1:${port}`
    return verdict({ ...code, ...(await gradeBehaviour({ browser, origin, task, shots })) })
  } finally {
    await browser.close()
    server.stop()
  }
}

export function verdict(result) {
  const passed = result.checks.filter(({ pass }) => pass).length
  const works =
    result.typeCheck.pass && result.build.pass && passed > 0 && passed === result.checks.length
  const standard = result.strict.pass && result.components.pass && result.axe.pass
  return { works, standard, passed, total: result.checks.length, ...result }
}
