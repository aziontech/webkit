import { cpSync, existsSync, readFileSync, rmSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Plugin } from 'vite'

import { repoContent } from './paths.ts'

const DEMOS_PATH = 'demos'

const DEMOS_BUILD = repoContent('apps/demos/dist-docs/')
const DIST_DIR = fileURLToPath(new URL('../dist', import.meta.url))

export function copyDemos(dist = DIST_DIR, build = DEMOS_BUILD): boolean {
  if (!existsSync(join(build, 'index.html'))) return false
  const target = join(dist, DEMOS_PATH)
  rmSync(target, { recursive: true, force: true })
  cpSync(build, target, { recursive: true })
  return true
}

const DEMOS_URL = /^\/demos(\/|$)/

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
}

export function demosDevServer(build = DEMOS_BUILD): Plugin {
  return {
    name: 'docs-demos-dev-server',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '').split(/[?#]/, 1)[0] ?? ''
        if (!DEMOS_URL.test(pathname) || !existsSync(join(build, 'index.html'))) return next()
        const asked = normalize(join(build, decodeURIComponent(pathname.replace(DEMOS_URL, '/'))))
        const isFile = asked.startsWith(build) && existsSync(asked) && statSync(asked).isFile()
        if (!isFile && extname(pathname)) return next()
        const file = isFile ? asked : join(build, 'index.html')
        res.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream')
        res.end(readFileSync(file))
      })
    }
  }
}
