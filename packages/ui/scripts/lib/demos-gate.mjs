import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { blockDrift } from '../../src/cli/blocks.js'
import { MANIFEST, readManifest } from '../../src/cli/blocks/manifest.js'
import {
  AREAS,
  importSpecifiers,
  readAreaRoutes,
  readFlowDeclarations,
  resolveFlow,
  resolveImport
} from '../../src/cli/demos.js'
import { resolveAzionUi } from '../../src/cli/source.js'
import { readGuideProblems } from './demo-guides.mjs'
import { buildDemosIndex, DEMOS_FILE } from './demos-index.mjs'
import {
  linkTargets,
  routePrefixes,
  loadDemoRouter,
  paramRoutes,
  resolveTarget,
  seedCheckers
} from './demos-links.mjs'

const ALLOWED_FILE = 'demos-allowed.json'
export const EXCEPTIONS_FILE = 'demos-exceptions-must-reach-zero.json'
const BLOCKS_DIR = 'src/blocks/'
const PAGES_DIR = 'src/pages/'
const ROUTE_TABLES = new Set([...AREAS, 'demo'].map((name) => `src/routes/${name}.ts`))
const SKIP = new Set(['node_modules', 'dist', 'dist-docs', '.git'])
const KIT_PREFIX = '@aziontech/'
const UI_PACKAGE = '@aziontech/ui'

const toPosix = (p) => p.split(sep).join('/')

function walk(dir, root, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, root, out)
    else out.push(toPosix(relative(root, full)))
  }
  return out
}

function readJson(path, fallback) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback
}

export function readGateConfig(demosRoot) {
  const allowed = readJson(join(demosRoot, ALLOWED_FILE), {})
  return {
    root: demosRoot,
    entries: allowed.entries ?? [],
    chrome: Object.keys(allowed.chrome ?? {}),
    glue: Object.keys(allowed.glue ?? {}),
    seeds: allowed.seeds ?? {}
  }
}

function finding(rule, key, file, message, extra = {}) {
  return { rule, key, file, message, ...extra }
}

export function copyFindings(demosRoot, ui) {
  const findings = []
  const manifest = readManifest(demosRoot)
  const recorded = new Set()
  for (const [id, entry] of Object.entries(manifest.blocks)) {
    for (const file of entry.files ?? []) {
      recorded.add(file.path)
      const source = String(file.source ?? '')
      const inBlock =
        source.startsWith('blocks/') &&
        !source.split('/').includes('..') &&
        source
          .split('/')
          .some((_, depth, parts) =>
            existsSync(join(ui.root, ...parts.slice(0, depth), 'block.json'))
          )
      if (!inBlock) {
        findings.push(
          finding(
            'copy',
            `copy-source:${file.path}`,
            file.path,
            `${MANIFEST} records ${file.path} from "${source}", which is not a file of a block (blocks/<name>/…): a copy comes from its own block or from the block that owns the shared file.`
          )
        )
      }
      if (!file.path.startsWith(BLOCKS_DIR)) {
        findings.push(
          finding(
            'copy',
            `copy:${file.path}`,
            file.path,
            `${MANIFEST} records a copy of ${id} outside ${BLOCKS_DIR}: block copies live in ${BLOCKS_DIR} only.`
          )
        )
      }
    }
  }
  for (const drift of blockDrift(demosRoot, ui, { strict: true })) {
    findings.push(finding('copy', `copy:${drift.file}`, drift.file, drift.message))
  }
  const dir = join(demosRoot, BLOCKS_DIR)
  const present = existsSync(dir) ? walk(dir, demosRoot) : []
  for (const file of present) {
    if (recorded.has(file)) continue
    findings.push(
      finding(
        'copy',
        `copy:${file}`,
        file,
        `${file} is not a recorded block copy: ${BLOCKS_DIR} holds only files \`npx @aziontech/ui add\` copied (recorded in ${MANIFEST}). Move the code into a block upstream and copy it.`
      )
    )
  }
  return { findings, recorded }
}

function kind(file, config, recorded) {
  if (recorded.has(file) && file.startsWith(BLOCKS_DIR)) return 'copy'
  if (config.entries.includes(file)) return 'entry'
  if (config.chrome.includes(file)) return 'chrome'
  if (config.glue.includes(file)) return 'glue'
  if (file.startsWith(PAGES_DIR) && file.endsWith('.vue')) return 'page'
  if (ROUTE_TABLES.has(file)) return 'routes'
  return null
}

function uiComponentSubpath(spec, uiExports) {
  if (spec !== UI_PACKAGE && !spec.startsWith(`${UI_PACKAGE}/`)) return false
  const target = uiExports[`.${spec.slice(UI_PACKAGE.length)}`]
  const path = typeof target === 'string' ? target : (target?.default ?? '')
  return path.endsWith('.vue') || /\/src\/components\/.+\/index\.ts$/.test(path)
}

function packageOf(spec) {
  const parts = spec.split('/')
  return spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0]
}

function glueFindings(file, text, uiExports) {
  const findings = []
  for (const spec of importSpecifiers(text, { types: false })) {
    const clean = spec.replace(/\?.*$/, '')
    if (clean.endsWith('.vue') && !clean.includes('/pages/')) {
      findings.push(
        finding(
          'glue',
          `glue:${file}:${spec}`,
          file,
          `glue imports the component ${spec}: glue holds data, stores and router wiring, never UI.`
        )
      )
    }
    if (uiComponentSubpath(clean, uiExports)) {
      findings.push(
        finding(
          'glue',
          `glue:${file}:${spec}`,
          file,
          `glue imports the Azion UI component ${spec}: draw UI in a page or a block, never in glue.`
        )
      )
    }
  }
  if (/\b(?:defineComponent|h)\s*\(/.test(text)) {
    findings.push(
      finding(
        'glue',
        `glue:${file}:render`,
        file,
        'glue builds a component (h() or defineComponent): glue never draws UI.'
      )
    )
  }
  return findings
}

export function boundaryFindings(demosRoot, config, recorded, { uiExports, dependencies }) {
  const findings = []
  const files = walk(join(demosRoot, 'src'), demosRoot)
  const allowed = new Set(files.filter((file) => kind(file, config, recorded)))
  for (const file of files) {
    const what = kind(file, config, recorded)
    if (!what) {
      const reason = file.endsWith('.vue')
        ? `${file} is a .vue outside src/pages and src/blocks: a screen is a page built from blocks, and anything it draws comes from a block copy or an Azion UI component.`
        : `${file} is not a page, a route table, a block copy, an entry or glue listed in ${ALLOWED_FILE}.`
      findings.push(finding('boundary', `boundary:${file}`, file, reason))
      continue
    }
    if (what === 'copy' || !/\.(vue|ts|js|mjs)$/.test(file)) continue
    const text = readFileSync(join(demosRoot, file), 'utf8')
    if (what === 'glue') findings.push(...glueFindings(file, text, uiExports))
    for (const spec of importSpecifiers(text)) {
      const clean = spec.replace(/\?.*$/, '')
      if (clean.startsWith('.')) {
        const target = resolveImport(demosRoot, file, clean)
        if (target && allowed.has(target)) continue
        if (target?.startsWith('..') && what === 'entry') continue
        if (!target || target.startsWith('..')) {
          findings.push(
            finding(
              'import',
              `import:${file}->${clean}`,
              file,
              target
                ? `${file} imports ${clean}, outside apps/demos: a demo uses block copies, Azion UI and its own glue, and a flow could not install it.`
                : `${file} imports ${clean}, which resolves to no file.`,
              { target: target ?? clean }
            )
          )
          continue
        }
        findings.push(
          finding(
            'import',
            `import:${file}->${target}`,
            file,
            `${file} imports ${target}, which is not a block copy, a page, glue or an entry.`,
            { target }
          )
        )
      } else if (!clean.startsWith('node:') && !clean.startsWith('virtual:')) {
        const name = packageOf(clean)
        if (name.startsWith(KIT_PREFIX) || dependencies.has(name)) continue
        findings.push(
          finding(
            'import',
            `import:${file}->${name}`,
            file,
            `${file} imports ${name}, which apps/demos/package.json does not declare.`
          )
        )
      }
    }
  }
  return findings
}

const DECLARED_VAR = /(--[A-Za-z0-9-]+)\s*:/g
const USED_VAR = /(--[A-Za-z0-9-]+)/g
const KIT_DECLARED_VAR = /(--[A-Za-z0-9-]+)['"]?\s*:|setProperty\(\s*['"`](--[A-Za-z0-9-]+)/g

function kitVariables(repo) {
  const names = new Set()
  const scan = (dir) => {
    if (!existsSync(dir)) return
    for (const file of walk(dir, dir)) {
      if (!/\.(css|js|mjs|ts|vue|json)$/.test(file) || file.includes('.test.')) continue
      const text = readFileSync(join(dir, file), 'utf8')
      for (const match of text.matchAll(KIT_DECLARED_VAR)) names.add(match[1] ?? match[2])
    }
  }
  for (const dir of [
    'packages/theme/src',
    'packages/theme/dist',
    'packages/ui/src',
    'packages/ui/blocks'
  ]) {
    scan(join(repo, dir))
  }
  return names
}

function cssVariableFindings(demosRoot, repo, recorded) {
  const kit = kitVariables(repo)
  const demoOnly = new Set()
  for (const file of walk(join(demosRoot, 'src'), demosRoot)) {
    if (recorded.has(file) || !/\.(css|vue|ts)$/.test(file)) continue
    for (const match of readFileSync(join(demosRoot, file), 'utf8').matchAll(DECLARED_VAR)) {
      if (!kit.has(match[1])) demoOnly.add(match[1])
    }
  }
  const findings = []
  for (const file of recorded) {
    if (!file.startsWith(BLOCKS_DIR) || !existsSync(join(demosRoot, file))) continue
    const text = readFileSync(join(demosRoot, file), 'utf8')
    for (const name of new Set([...text.matchAll(USED_VAR)].map((m) => m[1]))) {
      if (!demoOnly.has(name)) continue
      findings.push(
        finding(
          'css',
          `css:${file}:${name}`,
          file,
          `block copy uses ${name}, which only the demos app defines: a block reads theme and Azion UI tokens only.`
        )
      )
    }
    for (const spec of importSpecifiers(text)) {
      if (!spec.startsWith('.')) continue
      const target = resolveImport(demosRoot, file, spec)
      if (target && !target.startsWith(BLOCKS_DIR)) {
        findings.push(
          finding(
            'css',
            `copy-import:${file}->${target}`,
            file,
            `block copy imports ${target}, which lives only in the demos app.`
          )
        )
      }
    }
  }
  return findings
}

function catalogFindings(repo, pkg, demosRoot) {
  const findings = []
  const committed = readJson(join(pkg, DEMOS_FILE), null)
  const fresh = buildDemosIndex(repo, pkg)
  if (JSON.stringify(committed) !== JSON.stringify(fresh)) {
    findings.push(
      finding(
        'catalog',
        'catalog:stale',
        DEMOS_FILE,
        `${DEMOS_FILE} is out of date: run \`pnpm --filter @aziontech/ui build:catalog\` and commit it.`
      )
    )
  }
  const records = AREAS.flatMap((area) => readAreaRoutes(demosRoot, area))
  const paths = new Set(records.map((record) => record.path))
  const flows = readFlowDeclarations(demosRoot)
  const owner = new Map()
  const names = new Set()
  for (const flow of flows) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(flow.name ?? '') || names.has(flow.name)) {
      findings.push(
        finding(
          'catalog',
          `flow-name:${flow.name}`,
          'flows.json',
          `flow name "${flow.name}" is not a unique kebab-case name.`
        )
      )
    }
    names.add(flow.name)
    for (const path of flow.routes ?? []) {
      if (!paths.has(path)) {
        findings.push(
          finding(
            'catalog',
            `flow-route:${flow.name}:${path}`,
            'flows.json',
            `flow ${flow.name} lists ${path}, which no route table defines.`
          )
        )
      }
      if (owner.has(path)) {
        findings.push(
          finding(
            'catalog',
            `flow-twice:${path}`,
            'flows.json',
            `${path} belongs to two flows (${owner.get(path)} and ${flow.name}).`
          )
        )
      }
      owner.set(path, flow.name)
    }
  }
  for (const path of paths) {
    if (!owner.has(path)) {
      findings.push(
        finding(
          'catalog',
          `flow-missing:${path}`,
          'flows.json',
          `route ${path} belongs to no flow: add it to one in apps/demos/flows.json.`
        )
      )
    }
  }
  for (const route of fresh.routes) {
    for (const file of route.files) {
      if (!existsSync(join(demosRoot, file))) {
        findings.push(
          finding(
            'catalog',
            `route-file:${route.path}:${file}`,
            DEMOS_FILE,
            `route ${route.path} names ${file}, which does not exist.`
          )
        )
      }
    }
    for (const block of route.blocks) {
      if (!existsSync(join(pkg, 'blocks', block.id, 'block.json'))) {
        findings.push(
          finding(
            'catalog',
            `route-block:${route.path}:${block.id}`,
            DEMOS_FILE,
            `route ${route.path} uses ${block.id}, which is not a block of @aziontech/ui.`
          )
        )
      }
    }
  }
  for (const flow of fresh.flows) {
    if (!flow.pages.length) {
      findings.push(
        finding(
          'catalog',
          `flow-empty:${flow.name}`,
          'flows.json',
          `flow ${flow.name} installs no page.`
        )
      )
    }
  }
  return { findings, flows: fresh.flows }
}

function guideFindings(demosRoot) {
  return readGuideProblems(demosRoot, readFlowDeclarations(demosRoot)).map(({ file, problem }) =>
    finding('guide', `guide:${file}:${problem}`, file, `${file} ${problem}.`)
  )
}

function flowGlueFindings(demosRoot, config) {
  const findings = []
  const allowed = new Set([...config.glue, ...config.chrome])
  for (const flow of readFlowDeclarations(demosRoot)) {
    for (const file of resolveFlow(demosRoot, flow).glue) {
      if (allowed.has(file)) continue
      findings.push(
        finding(
          'flow',
          `flow-glue:${file}`,
          file,
          `flow ${flow.name} needs ${file}, which is not glue listed in ${ALLOWED_FILE}: add flow/${flow.name} would install a file that is not a page, a block copy or glue.`
        )
      )
    }
  }
  return findings
}

async function linkFindings(demosRoot, config) {
  const { router, load, close } = await loadDemoRouter(demosRoot)
  const findings = []
  try {
    const checkers = await seedCheckers(load, config.seeds)
    for (const name of paramRoutes(router)) {
      if (!checkers.has(name)) {
        findings.push(
          finding(
            'link',
            `seed:${name}`,
            ALLOWED_FILE,
            `route ${name} takes a param but has no seed lookup in ${ALLOWED_FILE} "seeds": links to it cannot be checked.`
          )
        )
      }
    }
    const prefixes = routePrefixes(router)
    const routeFiles = new Set(['src/routes/demo.ts'])
    for (const file of walk(join(demosRoot, 'src'), demosRoot)) {
      if (!/\.(vue|ts)$/.test(file) || routeFiles.has(file)) continue
      const text = readFileSync(join(demosRoot, file), 'utf8')
      for (const hit of linkTargets(text, { prefixes })) {
        const result = await resolveTarget(router, checkers, hit.target)
        if (result.ok) continue
        findings.push(
          finding(
            'link',
            `link:${file} ${hit.target}`,
            file,
            `${hit.raw} ${result.reason}: every demo link opens a real page with seeded data.`,
            { line: hit.line, target: hit.target }
          )
        )
      }
    }
  } finally {
    await close()
  }
  return findings
}

export function exceptionFindings(demosRoot) {
  if (!existsSync(join(demosRoot, EXCEPTIONS_FILE))) return []
  return [
    finding(
      'exceptions',
      'exceptions:file',
      EXCEPTIONS_FILE,
      `${EXCEPTIONS_FILE} exists: the demos gate takes no exception list. Fix the demo (re-copy the block, move the code into a block, give the link a real page) and delete the file.`
    )
  ]
}

export async function runDemosGate({ repo, pkg, links = true } = {}) {
  const demosRoot = join(repo, 'apps/demos')
  const config = readGateConfig(demosRoot)
  const ui = resolveAzionUi(demosRoot)
  const own = readJson(join(pkg, 'package.json'), {})
  const demosPkg = readJson(join(demosRoot, 'package.json'), {})
  const dependencies = new Set([
    ...Object.keys(demosPkg.dependencies ?? {}),
    ...Object.keys(demosPkg.devDependencies ?? {})
  ])
  const copies = copyFindings(demosRoot, ui)
  const catalog = catalogFindings(repo, pkg, demosRoot)
  const raw = [
    ...copies.findings,
    ...boundaryFindings(demosRoot, config, copies.recorded, {
      uiExports: own.exports ?? {},
      dependencies
    }),
    ...cssVariableFindings(demosRoot, repo, copies.recorded),
    ...catalog.findings,
    ...guideFindings(demosRoot),
    ...flowGlueFindings(demosRoot, config),
    ...(links ? await linkFindings(demosRoot, config) : [])
  ]
  return [...raw, ...exceptionFindings(demosRoot)]
}
