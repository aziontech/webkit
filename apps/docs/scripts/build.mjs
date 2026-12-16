import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Worker } from 'node:worker_threads'

process.env.NODE_ENV = 'production'

const APP = fileURLToPath(new URL('..', import.meta.url))
const VITE = join(APP, 'node_modules/vite/bin/vite.js')
const SERVER_ENTRY = 'src/entry-server.ts'
const BUNDLE_HEAP_MB = 6144
const BATCH = 8
const MAX_WORKERS = 8

const started = performance.now()
const log = (message) =>
  console.log(`[${((performance.now() - started) / 1000).toFixed(1)}s] ${message}`)

const bundles = new Set()

function bundle(name, args = []) {
  return new Promise((done, fail) => {
    const child = spawn(
      process.execPath,
      [`--max-old-space-size=${BUNDLE_HEAP_MB}`, VITE, 'build', '--bypass-lock', ...args],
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
  const count = Math.min(availableParallelism(), MAX_WORKERS, Math.ceil(queue.length / BATCH))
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

await Promise.all([
  bundle('client', ['--logLevel', 'warn']),
  bundle('server', ['--logLevel', 'warn', '--ssr', SERVER_ENTRY])
]).catch((error) => {
  for (const child of bundles) child.kill()
  throw error
})

const { pageRoutes } = await import('../plugins/routes.ts')
const { moveBuildManifests } = await import('../plugins/chunk-graph.ts')
const { copyDemos } = await import('../plugins/demos.ts')

const only = process.env.DOCS_ROUTES?.split(',').filter(Boolean)
const routes = only?.length ? only : [...new Set(pageRoutes())]
await renderPages(routes)
log(`${routes.length} pages written`)

moveBuildManifests()
if (copyDemos()) log('demos copied')
