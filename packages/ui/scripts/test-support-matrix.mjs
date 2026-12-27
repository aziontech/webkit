#!/usr/bin/env node

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

import { TYPESCRIPT_RANGE, VUE_TSC_KNOWN_GOOD } from '../src/cli/toolchain.js'
import { allExportsModule, APP_VUE, CREATE_VITE, MAIN_TS } from './check-consumer-types.mjs'
import { buildWorkspace, packWorkspace } from './lib/consumer-app.mjs'
import { editJson, expect, step, StepFailure, versionOf } from './lib/starter-e2e.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = resolve(PKG, '..', '..')
const PNPM = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).packageManager

const LOWEST_TYPESCRIPT = '5.8.3'

const MANAGERS = {
  npm: { package: null, bin: 'npm', overrides: 'overrides' },
  pnpm: { package: PNPM, bin: 'pnpm', overrides: null },
  yarn: { package: '@yarnpkg/cli-dist@4.19.0', bin: 'yarn', overrides: 'resolutions' },
  bun: { package: 'bun@1.5.0', bin: 'bun', overrides: 'overrides' }
}

const SERVER_TS = `import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import * as components from './all-components'

export const count = Object.keys(components).length
export const render = () => renderToString(createSSRApp(App))
`

const VITE_CONFIG = `import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({ plugins: [vue()], ssr: { noExternal: [/^@aziontech\\//] } })
`

function allComponentsModule(exportsMap) {
  return `${Object.entries(exportsMap)
    .filter(([, entry]) => /\.vue$/.test(typeof entry === 'string' ? entry : entry?.default))
    .map(([key], i) => `export { default as C${i} } from '@aziontech/ui/${key.slice(2)}'`)
    .join('\n')}\n`
}

function lowestVue(peerRange) {
  const lowest = /^\^(\d+\.\d+\.\d+)$/.exec(peerRange)?.[1]
  if (!lowest) throw new Error(`the vue peer range is not a caret range: ${peerRange}`)
  return lowest
}

function newest(name, range) {
  const out = execFileSync('npm', ['view', `${name}@${range}`, 'version', '--json'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore']
  })
  return [JSON.parse(out)].flat().at(-1)
}

function tarballsIn(dir) {
  const find = (name) => {
    const file = readdirSync(dir).find((f) => f.startsWith(`aziontech-${name}-`))
    expect(file, `no ${name} tarball in ${dir}`)
    return join(dir, file)
  }
  return { azionUiTgz: find('ui'), themeTgz: find('theme'), iconsTgz: find('icons') }
}

function runner(manager) {
  const { package: pkg, bin } = MANAGERS[manager]
  return (label, args, app) =>
    pkg
      ? step(label, 'npx', ['--yes', '--package', pkg, bin, ...args], app)
      : step(label, bin, args, app)
}

function writeApp(app, { manager, vue, typescript, tarballs, exportsMap }) {
  const pins = {
    vue,
    typescript,
    '@aziontech/ui': `file:${tarballs.azionUiTgz}`,
    '@aziontech/theme': `file:${tarballs.themeTgz}`,
    '@aziontech/icons': `file:${tarballs.iconsTgz}`
  }
  editJson(join(app, 'package.json'), (pkg) => {
    const { typescript: _, ...packages } = pins
    pkg.dependencies = { ...pkg.dependencies, ...packages, 'vue-router': '^5.5.0' }
    pkg.devDependencies = { ...pkg.devDependencies, typescript, 'vue-tsc': VUE_TSC_KNOWN_GOOD }
    const field = MANAGERS[manager].overrides
    if (field) pkg[field] = pins
  })
  const overrides = Object.entries(pins).map(([name, spec]) => `  '${name}': '${spec}'`)
  const files = {
    pnpm: { 'pnpm-workspace.yaml': `packages: []\noverrides:\n${overrides.join('\n')}\n` },
    yarn: { '.yarnrc.yml': 'nodeLinker: node-modules\n', 'yarn.lock': '' }
  }[manager]
  const all = {
    ...files,
    'vite.config.ts': VITE_CONFIG,
    'src/App.vue': APP_VUE,
    'src/main.ts': MAIN_TS,
    'src/server.ts': SERVER_TS,
    'src/all-exports.ts': allExportsModule(exportsMap),
    'src/all-components.ts': allComponentsModule(exportsMap)
  }
  for (const [file, content] of Object.entries(all)) writeFileSync(join(app, file), content)
}

async function testApp(work, options) {
  const { manager, vue, typescript } = options
  const run = runner(manager)
  step(
    'create',
    'npx',
    ['--yes', CREATE_VITE, 'app', '--template', 'vue-ts', '--no-interactive'],
    work
  )
  const app = join(work, 'app')
  writeApp(app, options)
  const env = { yarn: ['install', '--no-immutable'], pnpm: ['install', '--no-frozen-lockfile'] }
  const install = env[manager] ?? ['install']
  run('install', install, app)
  step('init', 'node', ['node_modules/@aziontech/ui/src/cli/cli.js', 'init', '--yes'], app)
  run('install', install, app)

  const installed = { vue: versionOf(app, 'vue'), typescript: versionOf(app, 'typescript') }
  expect(
    installed.vue === vue && installed.typescript === typescript,
    `asked for Vue ${vue} and TypeScript ${typescript}, got ${JSON.stringify(installed)}`
  )

  run('build', ['run', 'build'], app)
  step(
    'server build',
    'node',
    ['node_modules/vite/bin/vite.js', 'build', '--ssr', 'src/server.ts'],
    app
  )
  const server = readdirSync(join(app, 'dist')).find((file) => /^server\.m?js$/.test(file))
  const { count, render } = await import(pathToFileURL(join(app, 'dist', server)).href)
  const html = await render()
  expect(html.includes('data-testid="button"'), 'the server render has no button')
  step('doctor', 'node', ['node_modules/@aziontech/ui/src/cli/cli.js', 'doctor'], app)
  return count
}

function readOptions() {
  const { values } = parseArgs({
    options: {
      vue: { type: 'string', default: 'newest' },
      typescript: { type: 'string', default: 'newest' },
      manager: { type: 'string', default: 'npm' },
      tarballs: { type: 'string' },
      pack: { type: 'string' },
      'skip-build': { type: 'boolean', default: false },
      keep: { type: 'boolean', default: false }
    }
  })
  if (!MANAGERS[values.manager]) throw new Error(`unknown package manager: ${values.manager}`)
  return values
}

async function main() {
  const values = readOptions()
  if (!values.tarballs && !values['skip-build']) buildWorkspace(ROOT)
  if (values.pack) {
    mkdirSync(values.pack, { recursive: true })
    packWorkspace(ROOT, resolve(values.pack))
    return
  }
  const { exports: exportsMap, peerDependencies } = JSON.parse(
    readFileSync(join(PKG, 'package.json'), 'utf8')
  )
  const work = mkdtempSync(join(tmpdir(), 'azion-ui-support-'))
  const tarballs = values.tarballs
    ? tarballsIn(resolve(values.tarballs))
    : packWorkspace(ROOT, join(work, 'tarballs'))
  const vue = {
    lowest: () => lowestVue(peerDependencies.vue),
    newest: () => newest('vue', peerDependencies.vue)
  }
  const typescript = {
    lowest: () => LOWEST_TYPESCRIPT,
    newest: () => newest('typescript', TYPESCRIPT_RANGE)
  }
  const options = {
    manager: values.manager,
    vue: vue[values.vue]?.() ?? values.vue,
    typescript: typescript[values.typescript]?.() ?? values.typescript
  }
  const label = `Node ${process.versions.node}, Vue ${options.vue}, TypeScript ${options.typescript}, ${options.manager}`
  try {
    const count = await testApp(work, { ...options, tarballs, exportsMap })
    console.log(
      `\n✓ support-matrix: ${label}: the app installs, type-checks, builds and renders on the server with ${count} components.`
    )
    if (!values.keep) rmSync(work, { recursive: true, force: true })
  } catch (error) {
    if (!(error instanceof StepFailure)) throw error
    console.error(`\n✖ support-matrix: ${label}: ${error.message}\n  workdir kept: ${work}`)
    process.exitCode = 1
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main()
