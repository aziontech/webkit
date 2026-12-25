import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism, totalmem } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker } from 'node:worker_threads'

import { hostFactor, timeProblem } from '../../../scripts/lib/build-budgets.mjs'
import { BUILD_STAMP } from './lib/deploy-guard.mjs'
import { classesOf, FIRST_PAINT_SHEET, firstPaintCss, FULL_SHEET } from './lib/first-paint.mjs'

process.env.NODE_ENV = 'production'

const APP = fileURLToPath(new URL('..', import.meta.url))
const VITE = join(APP, 'node_modules/vite/bin/vite.js')
const SERVER_ENTRY = 'src/entry-server.ts'
const BUNDLE_HEAP_MAX_MB = 6144
const BUNDLE_HEAP_MIN_MB = 3072
const HOST_SHARE = 0.8
const WORKER_MB = 768
const BATCH = 8
const MAX_WORKERS = 8

const hostMemoryMb = Math.floor(
  Math.min(process.constrainedMemory?.() || Infinity, totalmem()) / 2 ** 20
)
const usableMb = Math.floor(hostMemoryMb * HOST_SHARE)
const parallelBundles = usableMb >= 2 * BUNDLE_HEAP_MIN_MB
const bundleHeapMb = Math.max(
  BUNDLE_HEAP_MIN_MB,
  Math.min(BUNDLE_HEAP_MAX_MB, Math.floor(usableMb / (parallelBundles ? 2 : 1)))
)
const memoryWorkers = Math.max(1, Math.floor(usableMb / WORKER_MB))

rmSync(BUILD_STAMP, { force: true })
const startFactor = hostFactor()
const started = performance.now()
const elapsed = () => (performance.now() - started) / 1000
const log = (message) => console.log(`[${elapsed().toFixed(1)}s] ${message}`)
const phases = {}

const bundles = new Set()

function bundle(name, args = []) {
  return new Promise((done, fail) => {
    const child = spawn(
      process.execPath,
      [`--max-old-space-size=${bundleHeapMb}`, VITE, 'build', '--bypass-lock', ...args],
      { cwd: APP, stdio: 'inherit' }
    )
    bundles.add(child)
    child.on('error', fail)
    child.on('exit', (code, signal) => {
      bundles.delete(child)
      if (code !== 0) return fail(new Error(`the ${name} bundle failed (${signal ?? code})`))
      log(`${name} bundle done`)
      done()
    })
  })
}

function renderPages(routes) {
  const template = readFileSync(join(APP, 'dist/index.html'), 'utf8')
  const queue = [...routes]
  const count = Math.min(
    availableParallelism(),
    MAX_WORKERS,
    memoryWorkers,
    Math.ceil(queue.length / BATCH)
  )
  const workers = Array.from(
    { length: count },
    () =>
      new Worker(new URL('./render-worker.mjs', import.meta.url), {
        workerData: { app: APP, template }
      })
  )
  const runs = workers.map(
    (worker) =>
      new Promise((done, fail) => {
        worker.on('error', fail)
        worker.on('exit', (code) => (code === 0 ? done() : fail(new Error('a render worker died'))))
        worker.on('message', () => worker.postMessage(queue.splice(0, BATCH)))
      })
  )
  return Promise.all(runs).catch(async (error) => {
    await Promise.all(workers.map((worker) => worker.terminate()))
    throw error
  })
}

function writeFirstPaintSheet(routes) {
  const pages = routes.filter((route) => !route.startsWith('/frame/'))
  const classes = new Set()
  for (const route of pages)
    for (const name of classesOf(readFileSync(join(APP, 'dist', route, 'index.html'), 'utf8')))
      classes.add(name)
  const css = readFileSync(join(APP, 'dist', FULL_SHEET), 'utf8')
  writeFileSync(join(APP, 'dist', FIRST_PAINT_SHEET), firstPaintCss(css, classes))
}

log(
  `${hostMemoryMb} MB on this host: ${parallelBundles ? 'two bundles side by side' : 'one bundle at a time'}, ${bundleHeapMb} MB heap each`
)
const clientBundle = () => bundle('client', ['--logLevel', 'warn'])
const serverBundle = () => bundle('server', ['--logLevel', 'warn', '--ssr', SERVER_ENTRY])
await (
  parallelBundles
    ? Promise.all([clientBundle(), serverBundle()])
    : clientBundle().then(serverBundle)
).catch((error) => {
  for (const child of bundles) child.kill()
  throw error
})
phases['docs-bundles'] = elapsed()

const { pageRoutes } = await import('../plugins/routes.ts')
const { moveBuildManifests } = await import('../plugins/chunk-graph.ts')
const { copyDemos } = await import('../plugins/demos.ts')

const only = process.env.DOCS_ROUTES?.split(',').filter(Boolean)
const routes = only?.length ? only : [...new Set(pageRoutes())]
const pagesStarted = elapsed()
await renderPages(routes)
phases['docs-pages'] = elapsed() - pagesStarted
log(`${routes.length} pages written`)
writeFirstPaintSheet(routes)
log('first-paint stylesheet written')

moveBuildManifests()
if (copyDemos()) log('demos copied')
phases['docs-build'] = elapsed()

function gitOutput(args) {
  return spawnSync('git', args, { cwd: APP, encoding: 'utf8' }).stdout?.trim() ?? ''
}

if (!only?.length) {
  const factor = Math.max(startFactor, hostFactor())
  const problems = Object.entries(phases)
    .map(([key, seconds]) => timeProblem(key, seconds, { factor }))
    .filter(Boolean)
  for (const problem of problems) console.error(`[budget] ${problem}`)
  if (problems.length) process.exit(1)
  mkdirSync(dirname(BUILD_STAMP), { recursive: true })
  writeFileSync(
    BUILD_STAMP,
    JSON.stringify({
      commit: gitOutput(['rev-parse', 'HEAD']),
      dirty: gitOutput(['status', '--porcelain', '--untracked-files=no']) !== '',
      pages: routes.length,
      factor,
      seconds: phases
    })
  )
  log(`within the build budgets (${Object.keys(phases).join(', ')})`)
}
