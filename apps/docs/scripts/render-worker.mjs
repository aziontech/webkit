import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parentPort, workerData } from 'node:worker_threads'

import { transformHtmlTemplate } from '@unhead/vue/server'

import { linkFirstPaint } from './lib/first-paint.mjs'

const { app, template } = workerData
const SHELLS = '/frame/'
const MOUNT = '<div id="app"></div>'

const { renderRoute } = await import(
  pathToFileURL(join(app, '.build/server/entry-server.mjs')).href
)

const docsTemplate = linkFirstPaint(template)

if (!template.includes(MOUNT)) throw new Error(`index.html has no ${MOUNT}`)

async function writePage(route) {
  const { body, head, teleports } = await renderRoute(route)
  const shell = route.startsWith(SHELLS)
  const marker = shell ? '' : ' data-server-rendered="true"'
  const page = (shell ? template : docsTemplate)
    .replace(MOUNT, () => `<div id="app"${marker}>${body}</div>`)
    .replace(/<body([^>]*)>\s*/, (open) => `${open.trimEnd()}${teleports}`)
  const file = join(app, 'dist', route, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, await transformHtmlTemplate(head, page))
}

parentPort.on('message', async (routes) => {
  if (!routes.length) return process.exit(0)
  for (const route of routes) {
    try {
      await writePage(route)
    } catch (cause) {
      throw new Error(`${route} did not render`, { cause })
    }
  }
  parentPort.postMessage('ready')
})
parentPort.postMessage('ready')
