import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { applyPlan } from './apply.js'
import { rewriteImports } from './blocks/imports.js'
import { checksum } from './blocks/manifest.js'
import { AREAS, importSpecifiers, resolveImport, routeFile } from './demos.js'
import { DEP_VERSIONS } from './init/deps.js'
import { planInit } from './plan.js'
import { TYPESCRIPT_RANGE } from './toolchain.js'

const PACKAGE_ROOT = fileURLToPath(new URL('../..', import.meta.url))
const OWN = JSON.parse(readFileSync(join(PACKAGE_ROOT, 'package.json'), 'utf8'))

export const STARTERS_DIR = 'starters/demos'

export const TEMPLATES = {
  app: ['app', 'auth'],
  site: ['site'],
  docs: ['docs']
}

export const DEMO_ONLY = [
  'src/routes/demo.ts',
  'src/components/demo-bar.vue',
  'src/messages/en.json',
  'src/messages/pt-BR.json'
]
const GENERATED_BY_INIT = ['src/azion-ui.css', 'src/azion-ui.sources.css']
const ENTRIES = ['src/main.ts', 'src/router.ts', 'src/styles/main.css']
const ROOT_FILES = ['index.html', 'vite.config.ts', 'public/theme.js']

const EMPTY_ROUTES = `import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = []

export default routes
`

const TSCONFIG = {
  compilerOptions: {
    target: 'ES2022',
    lib: ['ES2023', 'DOM', 'DOM.Iterable'],
    module: 'ESNext',
    moduleResolution: 'Bundler',
    resolveJsonModule: true,
    isolatedModules: true,
    jsx: 'preserve',
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    types: ['vite/client', 'node']
  },
  include: ['src/**/*', 'vite.config.ts']
}

const GITIGNORE = 'node_modules\ndist\n*.local\n'

const DEMOS_STORAGE = 'azion-ui-demos:'

const TOOLCHAIN = {
  '@types/node': '^24.0.0',
  typescript: TYPESCRIPT_RANGE,
  'vue-tsc': OWN.devDependencies['vue-tsc']
}

export function starterSource(packageRoot = PACKAGE_ROOT) {
  const packaged = join(packageRoot, STARTERS_DIR)
  if (existsSync(join(packaged, 'src/router.ts'))) return packaged
  const repo = resolve(packageRoot, '../../apps/demos')
  if (existsSync(join(repo, 'src/router.ts'))) return repo
  return null
}

function escape(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function dropModule(text, binding) {
  const name = escape(binding)
  return text
    .replace(new RegExp(`^[ \\t]*<${name}\\s*/>[ \\t]*\\n`, 'gm'), '')
    .replace(new RegExp(`\\.\\.\\.${name}\\b,?\\s*`, 'g'), '')
}

function importLines(text) {
  return [...text.matchAll(/^[ \t]*import\s+([^'"\n]*?)\s*from\s+['"]([^'"]+)['"];?[ \t]*\n/gm)]
    .map((match) => ({
      line: match[0],
      binding: match[1].trim(),
      spec: match[2]
    }))
    .concat(
      [...text.matchAll(/^[ \t]*import\s+['"]([^'"]+)['"];?[ \t]*\n/gm)].map((match) => ({
        line: match[0],
        binding: '',
        spec: match[1]
      }))
    )
}

function transformSource(root, file, text, template) {
  const area = AREAS.find((name) => routeFile(name) === file)
  if (area && template && !TEMPLATES[template].includes(area)) return EMPTY_ROUTES
  return adjustConfig(file, dropDemoImports(root, file, text))
}

function dropDemoImports(root, file, text) {
  let out = text
  for (const entry of importLines(text)) {
    if (!entry.spec.startsWith('.')) continue
    const target = resolveImport(root, file, entry.spec) ?? relativeTarget(file, entry.spec)
    const outside = target.startsWith('..')
    const demoOnly = DEMO_ONLY.some(
      (path) => target === path || target === path.replace(/\.\w+$/, '')
    )
    if (!outside && !demoOnly) continue
    out = out.replace(entry.line, '')
    if (demoOnly && /^[A-Za-z_$][\w$]*$/.test(entry.binding)) out = dropModule(out, entry.binding)
  }
  return out
}

function adjustConfig(file, text) {
  if (file === 'vite.config.ts') {
    return text.replace(/^[ \t]*base:\s*process\.env\.DEMOS_BASE[^\n]*\n/m, '')
  }
  if (file === 'src/styles/main.css') {
    return text.replace(/--demo-bar-height:\s*[^;]+;/, '--demo-bar-height: 0;')
  }
  return text
}

function relativeTarget(file, spec) {
  return join(dirname(file), spec).split('\\').join('/')
}

function skipped(files, root, file) {
  return (
    files.has(file) ||
    DEMO_ONLY.includes(file) ||
    GENERATED_BY_INIT.includes(file) ||
    !existsSync(join(root, file))
  )
}

function localImports(root, file, text) {
  return importSpecifiers(text)
    .filter((spec) => spec.startsWith('.'))
    .map((spec) => resolveImport(root, file, spec))
    .filter((target) => target && !target.startsWith('..'))
}

function readTransformed(root, file, template) {
  return transformSource(root, file, readFileSync(join(root, file), 'utf8'), template)
}

export function starterFiles(root, template) {
  const files = new Map()
  const queue = [...ENTRIES, ...AREAS.map(routeFile)]
  while (queue.length) {
    const file = queue.shift()
    if (skipped(files, root, file)) continue
    const text = readTransformed(root, file, template)
    files.set(file, text)
    queue.push(...localImports(root, file, text))
  }
  for (const file of ROOT_FILES) {
    if (existsSync(join(root, file))) files.set(file, readTransformed(root, file, template))
  }
  return files
}

function bareImports(files) {
  const found = new Set()
  for (const [file, text] of files) {
    if (!/\.(ts|vue|js)$/.test(file)) continue
    for (const spec of importSpecifiers(text, { types: false })) {
      if (spec.startsWith('.') || spec.startsWith('node:')) continue
      const parts = spec.split('/')
      found.add(spec.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0])
    }
  }
  return found
}

function versionOf(dep, declared) {
  if (dep === '@aziontech/ui') return `^${OWN.version}`
  if (DEP_VERSIONS[dep]) return DEP_VERSIONS[dep]
  if (dep.startsWith('@aziontech/')) return `^${OWN.version.split('.')[0]}`
  return declared
}

function pick(declared = {}, names) {
  return Object.fromEntries(
    Object.keys(declared)
      .filter((dep) => names.has(dep))
      .sort()
      .map((dep) => [dep, versionOf(dep, declared[dep])])
  )
}

function starterPackage(root, name, files) {
  const demos = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  const used = bareImports(files)
  return {
    name,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      preview: 'vite preview',
      typecheck: 'vue-tsc --noEmit',
      lint: 'eslint . --max-warnings 0',
      postinstall: 'azion-ui css'
    },
    dependencies: pick(demos.dependencies, used),
    devDependencies: sorted({
      ...pick(demos.devDependencies, new Set(Object.keys(demos.devDependencies ?? {}))),
      ...TOOLCHAIN
    })
  }
}

function sorted(deps) {
  return Object.fromEntries(Object.entries(deps).sort(([a], [b]) => a.localeCompare(b)))
}

function canonicalChecksum(packageRoot, copied) {
  const path = join(packageRoot, copied.source)
  if (!existsSync(path)) return copied.checksum
  return checksum(rewriteImports(readFileSync(path, 'utf8'), copied.imports))
}

function starterManifest(root, files, packageRoot = PACKAGE_ROOT) {
  const file = join(root, 'azion-ui.blocks.json')
  if (!existsSync(file)) return null
  const manifest = JSON.parse(readFileSync(file, 'utf8'))
  const blocks = {}
  for (const [id, entry] of Object.entries(manifest.blocks ?? {})) {
    const kept = (entry.files ?? [])
      .filter((copied) => files.has(copied.path))
      .map((copied) => ({
        ...copied,
        checksum: canonicalChecksum(packageRoot, copied)
      }))
    if (kept.length) blocks[id] = { ...entry, version: OWN.version, files: kept }
  }
  return { ...manifest, blocks }
}

function retitle(html, name) {
  return html.replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`)
}

function renameForApp(file, text, name) {
  const renamed = text.split(DEMOS_STORAGE).join(`${name}:`)
  return file === 'index.html' ? retitle(renamed, name) : renamed
}

export function appName(projectDir) {
  const path = join(projectDir, 'package.json')
  const declared = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')).name : null
  return typeof declared === 'string' && declared ? declared : basename(resolve(projectDir))
}

export function appVersion(source, file, text, name) {
  return renameForApp(file, transformSource(source, file, text, null), name)
}

function isEmptyDir(dir) {
  return !existsSync(dir) || readdirSync(dir).length === 0
}

export function validName(name) {
  return /^[a-z0-9][a-z0-9._-]*$/.test(name ?? '')
}

function assertStarter(target, template, source) {
  if (!TEMPLATES[template]) {
    throw new Error(`Unknown template "${template}": use ${Object.keys(TEMPLATES).join(', ')}.`)
  }
  if (!source) throw new Error('No starter pages in this @aziontech/ui install.')
  if (!isEmptyDir(target)) throw new Error(`${target} already exists and is not empty.`)
}

export function createStarter(
  target,
  template,
  { source = starterSource(), init = true, ci = true } = {}
) {
  assertStarter(target, template, source)
  const name = basename(target)
  const files = starterFiles(source, template)
  files.set('index.html', files.get('index.html') ?? '')
  for (const [rel, text] of files) files.set(rel, renameForApp(rel, text, name))
  const written = []
  const write = (rel, content) => {
    mkdirSync(dirname(join(target, rel)), { recursive: true })
    writeFileSync(join(target, rel), content)
    written.push(rel)
  }
  for (const [rel, content] of files) write(rel, content)
  write('package.json', `${JSON.stringify(starterPackage(source, name, files), null, 2)}\n`)
  write('tsconfig.json', `${JSON.stringify(TSCONFIG, null, 2)}\n`)
  write('.gitignore', GITIGNORE)
  const manifest = starterManifest(source, files)
  if (manifest) write('azion-ui.blocks.json', `${JSON.stringify(manifest, null, 2)}\n`)
  const results = init
    ? applyPlan(
        target,
        planInit(target, { icons: true, wireEntry: true, ci, surfaces: [template] })
      )
    : []
  return { name, template, files: written.sort(), results }
}
