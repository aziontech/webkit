import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { MANIFEST } from '../blocks/manifest.js'
import { ESLINT_CONFIG_CANDIDATES, firstExisting } from '../init/project-files.js'

const PAGE_DIRS = ['src/pages', 'src/views', 'pages', 'app/pages', 'src/app/pages']

const ROUTER_FILES = [
  'src/router/index.ts',
  'src/router/index.js',
  'src/router/routes.ts',
  'src/router/routes.js',
  'src/router.ts',
  'src/router.js'
]

const ROUTE_PATH = /\bpath\s*:\s*['"`]/g

function countVue(dir) {
  let entries = []
  try {
    entries = readdirSync(dir, { withFileTypes: true })
  } catch {
    return 0
  }
  let count = 0
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    if (entry.isDirectory()) count += countVue(join(dir, entry.name))
    else if (entry.name.endsWith('.vue')) count++
  }
  return count
}

function routerRoutes(projectDir) {
  const file = firstExisting(projectDir, ROUTER_FILES)
  if (!file) return 0
  try {
    return (readFileSync(join(projectDir, file), 'utf8').match(ROUTE_PATH) || []).length
  } catch {
    return 0
  }
}

/** @returns {number} */
export function routedPageCount(projectDir) {
  const pages = PAGE_DIRS.reduce((sum, dir) => sum + countVue(join(projectDir, dir)), 0)
  return Math.max(pages, routerRoutes(projectDir))
}

/** @returns {{ present: boolean, count: number, invalid: boolean }} */
export function recordedBlocks(projectDir) {
  const path = join(projectDir, MANIFEST)
  if (!existsSync(path)) return { present: false, count: 0, invalid: false }
  try {
    const parsed = JSON.parse(readFileSync(path, 'utf8'))
    return { present: true, count: Object.keys(parsed.blocks || {}).length, invalid: false }
  } catch {
    return { present: true, count: 0, invalid: true }
  }
}

const START_FROM_BLOCKS =
  'start every screen from a block: `npx @aziontech/ui search <screen>`, then ' +
  '`npx @aziontech/ui add <block-id>`, which records it'

function blocksDetail(routes, blocks) {
  if (blocks.invalid) return `${MANIFEST} is not valid JSON: ${START_FROM_BLOCKS}.`
  if (!blocks.present)
    return `${routes} routed page(s) and no ${MANIFEST}: no screen came from a block. Run \`npx @aziontech/ui init\`, then ${START_FROM_BLOCKS}.`
  return `${routes} routed page(s) and ${MANIFEST} records no block: ${START_FROM_BLOCKS}.`
}

export function blocksFileCheck({ projectDir, add }) {
  const routes = routedPageCount(projectDir)
  if (!routes) return
  const blocks = recordedBlocks(projectDir)
  if (blocks.count > 0) {
    add('blocks file', 'ok', `${blocks.count} block(s) recorded in ${MANIFEST}`)
    return
  }
  add('blocks file', 'fail', blocksDetail(routes, blocks))
}

/** @returns {string[]} */
export function devSetupWarnings(projectDir) {
  const warnings = []
  if (routedPageCount(projectDir) && recordedBlocks(projectDir).count === 0)
    warnings.push(
      `no block is recorded in ${MANIFEST}: ${START_FROM_BLOCKS}. \`npx @aziontech/ui doctor\` fails until one is.`
    )
  if (!firstExisting(projectDir, ESLINT_CONFIG_CANDIDATES))
    warnings.push(
      'no ESLint config: the azion-ui lint preset does not run. Run `npx @aziontech/ui init` to wire it.'
    )
  return warnings
}
