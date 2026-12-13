#!/usr/bin/env node

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { appNode, stylelintRangeFor } from '../src/cli/toolchain.js'
import { buildWorkspace, packWorkspace } from './lib/consumer-app.mjs'
import {
  editJson,
  expect,
  fetchPage,
  freePort,
  gitCommit,
  ROUTED_VIEWS,
  serve,
  STARTER_BLOCKS,
  step,
  StepFailure,
  versionOf,
  writeFiles
} from './lib/starter-e2e.mjs'
import {
  CREATE_VUE_ESLINT_CONFIG,
  NUXT_APP_VUE,
  NUXT_PLUGIN,
  nuxtPages,
  VITE_APP_VUE,
  viteMain,
  viteRouter
} from './lib/starter-e2e-files.mjs'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(SCRIPT_DIR, '..', '..', '..')
const PLAYWRIGHT = JSON.parse(readFileSync(join(ROOT, 'playwright-version.json'), 'utf8')).version

export const SCAFFOLDERS = {
  vite: 'create-vite@9.3.4',
  nuxt: 'create-nuxt@4.1.1',
  eslint9: 'create-vue@3.22.3'
}

const cli = (app, label, args, options) =>
  step(label, 'npx', ['--no-install', 'azion-ui', ...args], app, options)

function installAzionUi(app, tarballs) {
  const tgz = [tarballs.azionUiTgz, tarballs.themeTgz, tarballs.iconsTgz]
  step('install', 'npm', ['install', '--no-audit', '--no-fund', ...tgz], app)
}

function initApp(app) {
  const init = cli(app, 'init', ['init', '--yes'])
  step('install', 'npm', ['install', '--no-audit', '--no-fund'], app)
  return init.output
}

function addBlocks(app) {
  for (const id of STARTER_BLOCKS) {
    const add = cli(app, 'add', ['add', id])
    expect(/all exported/.test(add.output), `add ${id}: an import is not exported`)
  }
  const recorded = JSON.parse(readFileSync(join(app, 'azion-ui.blocks.json'), 'utf8'))
  expect(
    STARTER_BLOCKS.every((id) => JSON.stringify(recorded).includes(`"${id}"`)),
    'azion-ui.blocks.json does not record every added block'
  )
  cli(app, 'diff', ['diff', ROUTED_VIEWS[0]])
}

function initAndAdd(app) {
  const output = initApp(app)
  addBlocks(app)
  return output
}

function verify(app, { srcDir }) {
  const doctor = cli(app, 'doctor', ['doctor'])
  expect(/\b0 fail\b/.test(doctor.output), 'doctor reported a FAIL')
  cli(app, 'check', ['check'])
  step('eslint', 'npx', ['--no-install', 'eslint', '.'], app)
  const styles = `${srcDir === '.' ? '.' : srcDir}/**/*.{css,scss,vue}`
  step('stylelint', 'npx', ['--no-install', 'stylelint', styles, '--allow-empty-input'], app)
  gitCommit(app, 'feat: start from Azion UI blocks')
  hookRejects(app, srcDir)
}

function hookRejects(app, srcDir) {
  const probe = join(app, srcDir, 'e2e-probe.css')
  writeFiles(app, { [join(srcDir, 'e2e-probe.css')]: '.probe {\n  color: #ff0000;\n}\n' })
  const commit = gitCommit(app, 'chore: a raw colour', { allowFail: true })
  rmSync(probe)
  step('git', 'git', ['reset', '-q'], app)
  expect(commit.code !== 0, 'the pre-commit hook let a raw hex colour through')
}

function installPlaywright(app) {
  const args = ['install', '-D', '--no-audit', '--no-fund', `playwright@${PLAYWRIGHT}`]
  step('playwright', 'npm', args, app)
  step('playwright', 'npx', ['--no-install', 'playwright', 'install', 'chromium'], app)
}

async function checkRoutes(app, origin) {
  const urls = ROUTED_VIEWS.map((view) => `${origin}/${view}`).join(',')
  const run = cli(app, 'check --url', ['check', '--url', urls])
  expect(run.output.includes(`${ROUTED_VIEWS.length} route(s)`), 'check --url checked no route')
}

async function renderSpa(app) {
  installPlaywright(app)
  const port = await freePort()
  const args = ['--no-install', 'vite', 'preview', '--port', String(port), '--strictPort']
  const server = await serve('preview', 'npx', [...args, '--host', '127.0.0.1'], app, { port })
  try {
    const { status } = await fetchPage(`http://127.0.0.1:${port}/${ROUTED_VIEWS[0]}`)
    expect(status === 200, `vite preview answered ${status}`)
    await checkRoutes(app, `http://127.0.0.1:${port}`)
  } finally {
    server.stop()
  }
}

function scaffoldVite(work) {
  const create = ['--yes', SCAFFOLDERS.vite, 'vite-app', '--template', 'vue-ts', '--no-interactive']
  step('scaffold', 'npx', create, work)
  const app = join(work, 'vite-app')
  step('git', 'git', ['init', '-q'], app)
  return app
}

async function viteScenario(work, tarballs) {
  const app = scaffoldVite(work)
  installAzionUi(app, tarballs)
  const pkg = JSON.parse(readFileSync(join(app, 'package.json'), 'utf8'))
  const stylelint = stylelintRangeFor(appNode(app, pkg).node)
  const init = initAndAdd(app)
  expect(/devDependencies\.eslint@\^10/.test(init), 'init did not add ESLint 10 to a fresh app')
  expect(init.includes(`stylelint@${stylelint}`), `init did not add stylelint@${stylelint}`)
  step('install', 'npm', ['install', '--no-audit', '--no-fund', 'vue-router@^5'], app)
  rmSync(join(app, 'src/components'), { recursive: true, force: true })
  rmSync(join(app, 'src/assets'), { recursive: true, force: true })
  writeFiles(app, {
    'src/router.ts': viteRouter('./views'),
    'src/App.vue': VITE_APP_VUE,
    'src/main.ts': viteMain('./router')
  })
  cli(app, 'css', ['css'])
  verify(app, { srcDir: 'src' })
  step('build', 'npm', ['run', 'build'], app)
  await renderSpa(app)
}

function scaffoldNuxt(work) {
  const create = [
    '--yes',
    SCAFFOLDERS.nuxt,
    'nuxt-app',
    '--template',
    'minimal',
    '--packageManager',
    'npm',
    '--gitInit',
    '--no-install',
    '--no-modules'
  ]
  step('scaffold', 'npx', create, work)
  return join(work, 'nuxt-app')
}

async function renderNuxt(app) {
  installPlaywright(app)
  const port = await freePort()
  const server = await serve('ssr', 'node', ['.output/server/index.mjs'], app, { port })
  try {
    for (const [i, view] of ROUTED_VIEWS.entries()) {
      const { status, html } = await fetchPage(`http://127.0.0.1:${port}/${view}`)
      expect(status === 200, `SSR /${view} answered ${status}`)
      expect(html.includes(`data-block="${STARTER_BLOCKS[i]}"`), `SSR /${view} has no data-block`)
      expect(/<html[^>]*\blang="en"/.test(html), `SSR /${view} has no <html lang>`)
    }
    await checkRoutes(app, `http://127.0.0.1:${port}`)
  } finally {
    server.stop()
  }
}

async function nuxtScenario(work, tarballs) {
  const app = scaffoldNuxt(work)
  installAzionUi(app, tarballs)
  const init = initAndAdd(app)
  expect(/WRITE {2}nuxt\.config\.ts/.test(init), 'init did not edit nuxt.config.ts')
  expect(!existsSync(join(app, 'postcss.config.mjs')), 'init wrote a PostCSS config in Nuxt')
  expect(existsSync(join(app, 'app/views/view-table.vue')), 'add did not copy into app/views')
  writeFiles(app, {
    'app/app.vue': NUXT_APP_VUE,
    'app/plugins/azion-ui.ts': NUXT_PLUGIN,
    ...nuxtPages('app')
  })
  step('build', 'npm', ['run', 'build'], app)
  verify(app, { srcDir: 'app' })
  await renderNuxt(app)
}

function scaffoldCreateVue(work) {
  const create = [
    '--yes',
    SCAFFOLDERS.eslint9,
    'eslint9-app',
    '--typescript',
    '--router',
    '--eslint'
  ]
  step('scaffold', 'npx', create, work)
  const app = join(work, 'eslint9-app')
  editJson(join(app, 'package.json'), (pkg) => {
    pkg.devDependencies.eslint = '^9.39.0'
  })
  step('git', 'git', ['init', '-q'], app)
  return app
}

function clearCreateVueStarter(app) {
  for (const rel of ['src/components', 'src/assets']) {
    rmSync(join(app, rel), { recursive: true, force: true })
  }
  for (const view of ['HomeView', 'AboutView']) {
    rmSync(join(app, `src/views/${view}.vue`), { force: true })
  }
}

async function eslint9Scenario(work, tarballs) {
  const app = scaffoldCreateVue(work)
  installAzionUi(app, tarballs)
  expect(versionOf(app, 'eslint').startsWith('9.'), 'the app does not run ESLint 9')
  const init = initApp(app)
  const blank = cli(app, 'doctor', ['doctor'], { allowFail: true })
  expect(
    blank.code !== 0 && /FAIL\s+blocks file/.test(blank.output),
    'doctor passed routed pages that came from no block'
  )
  addBlocks(app)
  expect(/eslint@\^9\.39\.0 kept/.test(init), 'init did not keep ESLint 9')
  expect(/ESLint config already exists/.test(init), 'init did not print the merge snippet')
  expect(versionOf(app, 'eslint').startsWith('9.'), 'init moved the app off ESLint 9')
  writeFiles(app, {
    'eslint.config.ts': CREATE_VUE_ESLINT_CONFIG,
    'src/router/index.ts': viteRouter('@/views', 'import.meta.env.BASE_URL'),
    'src/App.vue': VITE_APP_VUE,
    'src/main.ts': viteMain('./router')
  })
  clearCreateVueStarter(app)
  cli(app, 'css', ['css'])
  verify(app, { srcDir: 'src' })
  step('build', 'npm', ['run', 'build'], app)
  await renderSpa(app)
}

const SCENARIOS = { vite: viteScenario, nuxt: nuxtScenario, eslint9: eslint9Scenario }

function parseOptions(argv) {
  const value = (flag) => {
    const at = argv.indexOf(flag)
    return at < 0 ? null : argv[at + 1]
  }
  const only = value('--only')?.split(',') ?? Object.keys(SCENARIOS)
  const unknown = only.filter((name) => !SCENARIOS[name])
  if (unknown.length) throw new StepFailure(`unknown scenario: ${unknown.join(', ')}`)
  return {
    only,
    keep: argv.includes('--keep'),
    skipBuild: argv.includes('--skip-build'),
    workdir: value('--workdir')
  }
}

async function runScenarios(options, work, tarballs) {
  const results = []
  for (const name of options.only) {
    const dir = join(work, name)
    mkdirSync(dir, { recursive: true })
    try {
      await SCENARIOS[name](dir, tarballs)
      results.push({ name, ok: true })
    } catch (error) {
      if (!(error instanceof StepFailure)) throw error
      results.push({ name, ok: false, reason: error.message })
    }
  }
  return results
}

async function main() {
  const options = parseOptions(process.argv.slice(2))
  if (!options.skipBuild) buildWorkspace(ROOT)
  const work = options.workdir
    ? resolve(options.workdir)
    : mkdtempSync(join(tmpdir(), 'azion-ui-starter-e2e-'))
  mkdirSync(work, { recursive: true })
  const tarballs = packWorkspace(ROOT, join(work, 'tarballs'))
  const results = await runScenarios(options, work, tarballs)
  console.log('\nstarter-e2e:')
  for (const r of results)
    console.log(`  ${r.ok ? '✓' : '✖'} ${r.name}${r.ok ? '' : ` — ${r.reason}`}`)
  if (options.keep || results.some((r) => !r.ok)) console.log(`  workdir kept: ${work}`)
  else rmSync(work, { recursive: true, force: true })
  process.exit(results.every((r) => r.ok) ? 0 : 1)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main().catch((error) => {
    console.error(`\n✖ starter-e2e: ${error.message}`)
    process.exit(1)
  })
}
