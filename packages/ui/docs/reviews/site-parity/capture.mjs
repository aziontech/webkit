import { existsSync, mkdtempSync, rmSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = resolve(import.meta.dirname, '../../../../..')
const UI = join(ROOT, 'packages/ui')
const esbuild = createRequire(join(UI, 'package.json'))('esbuild')

const SECTION_IDS = {
  Heroes: 'hero-band',
  QuoteBand: 'logo-wall-quote',
  CompareCompetitors: 'competitor-comparison',
  FaqSection: 'faq-section',
  NetworkSection: 'network-section'
}

const RENAMES = {
  quotes: 'items',
  illustrationLabel: 'illustrationAriaLabel',
  audiencesLabel: 'audiencesAriaLabel',
  pickerLabel: 'pickerAriaLabel',
  sortLabel: 'sortAriaLabel',
  storyLabel: 'linkLabel',
  stackLabel: 'marqueeLabel',
  stackMarks: 'marqueeMarks',
  formLabel: 'formAriaLabel',
  files: 'codeTabs',
  action: 'primaryAction',
  more: 'primaryAction'
}

const FORM_BUILDER = ['labels', 'country', 'optional', 'roles', 'questions', 'contactOnly', 'kind']

const GLOB_STUB =
  "globalThis.__glob=(p)=>Array.isArray(p)?({}):new Proxy({},{get:(_,k)=>typeof k==='string'?(()=>Promise.resolve('')):undefined});"

const VUE_STUB =
  'export const markRaw=(x)=>x;export const ref=(v)=>({value:v});export const computed=(f)=>({get value(){return f()}});export const defineAsyncComponent=()=>({});export const h=()=>null;export default {}'

function stubPlugin(registry) {
  const named = (_, contents) => ({ contents, loader: 'js' })
  return {
    name: 'parity-stubs',
    setup(build) {
      build.onResolve({ filter: /\.vue$/ }, (a) => ({ path: a.path, namespace: 'scene' }))
      build.onLoad({ filter: /.*/, namespace: 'scene' }, (a) =>
        named('scene', `export default { __scene: ${JSON.stringify(basename(a.path, '.vue'))} }`)
      )
      build.onResolve(
        { filter: /\.(png|jpe?g|svg|webp|avif|gif|mp4|webm|css|md)(\?.*)?$/ },
        (a) => ({
          path: a.path,
          namespace: 'asset'
        })
      )
      build.onLoad({ filter: /.*/, namespace: 'asset' }, (a) =>
        named('asset', `export default ${JSON.stringify(`asset:${a.path}`)}`)
      )
      build.onResolve({ filter: /^@aziontech\// }, (a) =>
        a.path.endsWith('client-registry') ? { path: registry } : { path: a.path, namespace: 'kit' }
      )
      build.onLoad({ filter: /.*/, namespace: 'kit' }, () =>
        named('kit', 'export default { __scene: "ProductWidget" }')
      )
      build.onResolve({ filter: /^vue$/ }, () => ({ path: 'vue', namespace: 'vue' }))
      build.onLoad({ filter: /.*/, namespace: 'vue' }, () => named('vue', VUE_STUB))
    }
  }
}

function pageModules(pagesDir) {
  const list = (dir) => readdirSync(dir).filter((f) => /\.(js|ts)$/.test(f) && f !== 'index.ts')
  const top = list(pagesDir).map((f) => ({
    key: basename(f).replace(/\.(js|ts)$/, ''),
    file: join(pagesDir, f)
  }))
  const lp = list(join(pagesDir, 'lp')).map((f) => ({
    key: `lp/${f.replace(/\.(js|ts)$/, '')}`,
    file: join(pagesDir, 'lp', f)
  }))
  return [...top, ...lp]
}

async function bundle(sampleSrc, out) {
  const pagesDir = join(sampleSrc, 'site/data/pages')
  const modules = pageModules(pagesDir)
  const entry = join(out, 'entry.js')
  writeFileSync(
    entry,
    modules.map((m, i) => `export * as m${i} from ${JSON.stringify(m.file)}`).join('\n')
  )
  const areas = ['shared', 'site', 'hub', 'console', 'preview']
  const common = {
    bundle: true,
    platform: 'node',
    format: 'esm',
    logLevel: 'error',
    plugins: [stubPlugin(join(UI, 'src/assets/logos/clients/registry.ts'))],
    banner: { js: GLOB_STUB },
    define: { 'import.meta.glob': 'globalThis.__glob', 'import.meta.env.DEV': 'false' },
    alias: Object.fromEntries(areas.map((a) => [`@${a}`, join(sampleSrc, a)]))
  }
  await esbuild.build({ ...common, entryPoints: [entry], outfile: join(out, 'pages.mjs') })
  const sections = join(UI, 'src/components/marketing/site-page/site-page-sections.ts')
  await esbuild.build({ ...common, entryPoints: [sections], outfile: join(out, 'kit.mjs') })
  return modules
}

function pagesOf(modules, loaded) {
  const pages = {}
  modules.forEach((m, i) => {
    for (const [name, value] of Object.entries(loaded[`m${i}`])) {
      if (Array.isArray(value) && value.length && value.every((s) => s && s.section))
        pages[m.key] = value
      else if (name === 'default' && Array.isArray(value?.sections)) pages[m.key] = value.sections
    }
  })
  return pages
}

function catalogEntry(id) {
  const file = join(UI, 'catalog/components', `${id}.json`)
  if (!existsSync(file)) return null
  const entry = JSON.parse(readFileSync(file, 'utf8'))
  return {
    props: new Set((entry.props ?? []).map((p) => p.name)),
    slots: new Set((entry.slots ?? []).map((p) => p.name)),
    types: Object.fromEntries((entry.props ?? []).map((p) => [p.name, p.type]))
  }
}

function sourceText() {
  const files = []
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, e.name)
      if (e.isDirectory()) walk(path)
      else if (/\.(vue|ts)$/.test(e.name) && !e.name.includes('.test.')) files.push(path)
    }
  }
  walk(join(UI, 'src'))
  return files.map((f) => readFileSync(f, 'utf8')).join('\n')
}

function typeFields(source, name) {
  const match = source.match(
    new RegExp(`export (?:type|interface) ${name}\\b[^{=]*=?\\s*\\{([\\s\\S]*?)\\n\\s{0,4}\\}`)
  )
  if (!match) return null
  const keys = new Set()
  let depth = 0
  let line = ''
  for (const ch of `${match[1]}\n`) {
    if ('{(['.includes(ch)) depth++
    else if ('})]'.includes(ch)) depth--
    else if (ch === '\n') {
      const key = line.match(/^\s*(?:readonly\s+)?([A-Za-z_]\w*)\??\s*:/)
      if (key) keys.add(key[1])
      line = ''
    } else if (depth === 0) line += ch
  }
  return keys
}

const actionOf = (a) => a && { label: a.label, href: a.href, variant: a.variant ?? a.kind }

function renameKeys(props, notes) {
  for (const [from, to] of Object.entries(RENAMES)) {
    if (!(from in props) || to in props) continue
    props[to] = props[from]
    delete props[from]
    notes.push(`rename ${from} → ${to}`)
  }
  for (const [key, map] of [
    ['empty', { title: 'emptyTitle', description: 'emptyDescription', action: 'emptyActionLabel' }],
    [
      'search',
      {
        placeholder: 'searchPlaceholder',
        label: 'searchAriaLabel',
        short: 'searchShortPlaceholder'
      }
    ]
  ]) {
    const value = props[key]
    if (!value || typeof value !== 'object') continue
    delete props[key]
    for (const [k, to] of Object.entries(map)) if (value[k]) props[to] = value[k]
  }
}

function moveActions(props, notes) {
  const { actions, aside } = props
  delete props.actions
  delete props.aside
  if (Array.isArray(actions)) {
    if (actions[0]) props.primaryAction = actionOf(actions[0])
    if (actions[1]) props.secondaryAction = actionOf(actions[1])
    if (actions.length > 2) notes.push(`GAP ${actions.length} actions`)
  }
  if (aside && props.secondaryAction) notes.push('GAP a third action (aside)')
  else if (aside) props.secondaryAction = actionOf(aside)
}

function adaptSection(section, props, notes) {
  if (section === 'HeroForm') {
    if (props.highlights) props.items = props.highlights
    if ('formTitle' in props) props.messages = { ...props.messages, formTitle: props.formTitle }
    const built = FORM_BUILDER.filter((k) => k in props)
    for (const k of [...built, 'highlights', 'formTitle']) delete props[k]
    if (built.length) notes.push(`form builder → fields (${built.join(', ')})`)
  }
  if (section === 'Heroes' && 'art' in props) {
    if (props.art) props.illustration = props.art.name
    if (props.art?.alt) props.illustrationAriaLabel = props.art.alt
    delete props.art
  }
  if (section === 'StickyScrollCode' && Array.isArray(props.samples)) {
    props.items = (props.items ?? []).map((item, i) => ({ ...item, code: props.samples[i] }))
    delete props.samples
  }
  if (section === 'ComparePlans' && props.link === null) delete props.link
}

function routeSection(section, props, scene, notes) {
  let id = SECTION_IDS[section] ?? section.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  if (section === 'ClosingCallToAction' && props.form) {
    id = 'closing-call-to-action-newsletter'
    delete props.kind
  }
  if (section === 'ClosingCallToAction' && props.kind === 'agents')
    id = 'closing-call-to-action-agents'
  if (section === 'ClientMosaic' && props.kind === 'columns') {
    id = 'client-mosaic-columns'
    delete props.kind
  }
  if (section === 'CodeSplit' && props.kind === 'agents') {
    notes.push(`GAP agent code tabs (${(props.agents ?? []).length})`)
    delete props.kind
    delete props.agents
  }
  if (section === 'ArchitectureTabs' && scene?.component?.__scene === 'DiagramSet') {
    const set = scene.props?.diagrams ?? []
    props.tabs = (props.tabs ?? []).map((tab) => {
      const d = set.find((x) => x.value === tab.value)
      return d ? { ...tab, diagram: d.name, diagramAriaLabel: d.ariaLabel } : tab
    })
    return { id, scene: null }
  }
  return { id, scene: scene?.component?.__scene ? scene : null }
}

function itemGaps(props, catalog, source) {
  const gaps = []
  for (const [key, value] of Object.entries(props)) {
    const type = catalog.types[key]
    if (!type || !Array.isArray(value) || typeof value[0] !== 'object') continue
    const fields = typeFields(source, type.replace(/\[\]$/, ''))
    if (!fields) continue
    const extra = new Set(
      value.flatMap((item) => Object.keys(item ?? {}).filter((k) => !fields.has(k)))
    )
    if (extra.size) gaps.push(`${key}[].{${[...extra].join(', ')}}`)
  }
  return gaps
}

function sceneGaps(props, scene, catalog, scenes) {
  const named = []
  const collect = (value) => {
    if (Array.isArray(value)) value.forEach(collect)
    else if (value && typeof value === 'object') {
      if (value.__scene) named.push(value.__scene)
      Object.values(value).forEach(collect)
    }
  }
  collect(props)
  if (scene) named.push(scene.component.__scene)
  const gaps = named
    .filter((name) => !scenes.has(name))
    .map((name) => `scene ${name} not registered`)
  if (scene && !catalog.props.has('scene') && !catalog.slots.has('scene'))
    gaps.push('no scene slot')
  return gaps
}

function analyse(page, entry, kit, scenes, source) {
  const { section, gap, scene, ...rest } = entry
  void gap
  const notes = []
  const props = { ...rest }
  moveActions(props, notes)
  renameKeys(props, notes)
  adaptSection(section, props, notes)
  const route = routeSection(section, props, scene, notes)
  if (!kit.sitePageSections[route.id] && !kit.sitePageSectionAliases[route.id])
    return { page, section, unmapped: true }
  const resolved = kit.resolveSectionEntry(route.id, props)
  const catalog = catalogEntry(resolved.id)
  return {
    page,
    section,
    id: resolved.id,
    unknown: Object.keys(resolved.props).filter((k) => !catalog.props.has(k)),
    items: itemGaps(resolved.props, catalog, source),
    scenes: sceneGaps(resolved.props, route.scene, catalog, scenes),
    gaps: notes.filter((n) => n.startsWith('GAP '))
  }
}

export async function capture(sampleSrc) {
  const out = mkdtempSync(join(tmpdir(), 'site-parity-'))
  process.on('exit', () => rmSync(out, { recursive: true, force: true }))
  const modules = await bundle(sampleSrc, out)
  const loaded = await import(pathToFileURL(join(out, 'pages.mjs')).href)
  const kit = await import(pathToFileURL(join(out, 'kit.mjs')).href)
  const registry = readFileSync(join(UI, 'src/assets/scene-registry.ts'), 'utf8')
  const scenes = new Set([...registry.matchAll(/^ {2}([A-Za-z]+): /gm)].map((m) => m[1]))
  const source = sourceText()
  const pages = pagesOf(modules, loaded)
  const rows = Object.entries(pages).flatMap(([page, entries]) =>
    entries.map((entry) => analyse(page, entry, kit, scenes, source))
  )
  return { pages: Object.keys(pages), rows }
}

function summary(result) {
  const findings = new Map()
  const add = (key, page) => findings.set(key, (findings.get(key) ?? new Set()).add(page))
  for (const row of result.rows) {
    if (row.unmapped) {
      add(`${row.section}: no section`, row.page)
      continue
    }
    for (const k of row.unknown) add(`${row.section} → ${row.id}: prop ${k}`, row.page)
    for (const k of row.items) add(`${row.section} → ${row.id}: item key ${k}`, row.page)
    for (const k of [...row.scenes, ...row.gaps]) add(`${row.section} → ${row.id}: ${k}`, row.page)
  }
  return [...findings].sort(([a], [b]) => a.localeCompare(b))
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const sampleSrc = resolve(process.argv[2] ?? '')
  const result = await capture(sampleSrc)
  if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(result, null, 1))
  console.log(`${result.pages.length} pages, ${result.rows.length} section entries`)
  for (const [finding, pages] of summary(result))
    console.log(
      `${String(pages.size).padStart(3)}  ${finding}  (${[...pages].slice(0, 4).join(', ')})`
    )
}
