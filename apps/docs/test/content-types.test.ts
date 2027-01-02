import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Writable } from 'node:stream'
import { test } from 'node:test'

import type { Connect, ViteDevServer } from 'vite'

import { docsPlugin } from '../plugins/docs-plugin.ts'
import { CATALOG_DIR } from '../plugins/paths.ts'
import { contentType } from '../scripts/lib/content-types.mjs'

const MARKDOWN = 'text/markdown; charset=utf-8'
const JSON_TYPE = 'application/json'

test('every Markdown and JSON path the site serves, split pages included, keeps its type', () => {
  for (const path of [
    'components/button.md',
    'components/data-table/api.md',
    'components/data-table/examples.md',
    'blocks/view/view-table.md',
    'blocks/view/view-table/code.md',
    'foundations/icons.md',
    'foundations/icons/glyphs.md'
  ])
    assert.equal(contentType(path), MARKDOWN, path)
  for (const path of [
    'catalog.json',
    'catalog/components/button.json',
    'catalog/blocks/view/view-table.json',
    'components/button.json'
  ])
    assert.equal(contentType(path), JSON_TYPE, path)
  assert.equal(contentType('llms.txt'), 'text/plain; charset=utf-8')
})

type Reply = { type: string; body: string; passed: boolean }

function devServer(): Connect.NextHandleFunction {
  let handler: Connect.NextHandleFunction | undefined
  const server = {
    middlewares: {
      use: (fn: Connect.NextHandleFunction) => {
        handler = fn
      }
    }
  } as unknown as ViteDevServer
  const plugin = docsPlugin()
  const hook = plugin.configureServer
  const run = typeof hook === 'function' ? hook : hook?.handler
  run?.call({} as never, server)
  assert.ok(handler, 'the docs plugin adds a dev middleware')
  return handler
}

function request(handler: Connect.NextHandleFunction, url: string): Promise<Reply> {
  return new Promise((resolve) => {
    const headers: Record<string, string> = {}
    const chunks: Buffer[] = []
    const res = Object.assign(
      new Writable({
        write(chunk: Buffer, _encoding, done) {
          chunks.push(Buffer.from(chunk))
          done()
        }
      }),
      {
        setHeader: (key: string, value: string) => {
          headers[key.toLowerCase()] = value
        }
      }
    )
    res.on('finish', () =>
      resolve({
        type: headers['content-type'] ?? '',
        body: Buffer.concat(chunks).toString('utf8'),
        passed: false
      })
    )
    handler({ url } as Connect.IncomingMessage, res as never, () =>
      resolve({ type: '', body: '', passed: true })
    )
  })
}

test('the dev server serves the catalog folder at /catalog/ as JSON, as the build does', async () => {
  const handler = devServer()
  const name = readdirSync(join(CATALOG_DIR, 'components')).find((file) => file.endsWith('.json'))
  assert.ok(name, 'the package catalog has component files')
  const reply = await request(handler, `/catalog/components/${name}`)
  assert.equal(reply.type, JSON_TYPE)
  assert.equal(reply.body, readFileSync(join(CATALOG_DIR, 'components', name), 'utf8'))
  assert.equal((await request(handler, '/catalog.json')).type, JSON_TYPE)
  assert.equal((await request(handler, '/llms.txt')).type, 'text/plain; charset=utf-8')
  assert.ok((await request(handler, '/catalog/../package.json')).passed)
  assert.ok((await request(handler, '/catalog/missing.json')).passed)
})
