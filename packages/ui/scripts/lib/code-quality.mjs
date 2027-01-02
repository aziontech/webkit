import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'

import { parse } from 'vue/compiler-sfc'

import { parseVueSfc } from '../../../../contributing/hooks/lib/spec.mjs'
import { exportTarget } from './exports.mjs'

export const SECTIONS = {
  'data-slot': '3.5',
  'props-type': '3.5',
  'attrs-forwarding': '3.5',
  'context-export': '3.5',
  'slot-reading': '3.6',
  'vnode-props': '3.6',
  'dom-order': '3.6',
  'list-options': '3.6',
  'list-state': '3.7',
  'live-region': '3.8',
  'disabled-reason': '3.9',
  'native-role': '3.10'
}

export const GATES = {
  extension: ['data-slot', 'props-type', 'attrs-forwarding', 'context-export'],
  'slot-reading': ['slot-reading', 'vnode-props', 'dom-order'],
  contracts: ['list-options', 'list-state', 'live-region', 'disabled-reason', 'native-role']
}

const LIST_COMPONENTS = {
  select: 'input/select',
  'multi-select': 'input/multi-select',
  combobox: 'input/combobox',
  command: 'overlay/command',
  'dropdown-menu': 'navigation/dropdown-menu',
  tree: 'data/tree',
  'transfer-list': 'data/transfer-list',
  table: 'data/table',
  'data-table': 'data/data-table'
}

const PICKERS = [
  'select',
  'multi-select',
  'combobox',
  'command',
  'dropdown-menu',
  'tree',
  'transfer-list'
]

const LIST_STATE_PROPS = [
  'loading',
  'error',
  'moreRows',
  'loadingMore',
  'emptyTitle',
  'emptyDescription',
  'noMatch'
]
const LIST_STATE_EVENTS = ['retry', 'load-more']
const LIST_DATA_PROPS = ['options', 'items', 'data']

const LIVE_ROLES = ['status', 'alert', 'log', 'marquee', 'timer']

const ACTION_CONTROLS = [
  'button',
  'icon-button',
  'split-button',
  'highlight-button',
  'dropdown-menu-item',
  'command-item',
  'table-export-button',
  'table-refresh-button',
  'table-live-button',
  'prompt-input-attach-button',
  'prompt-input-dictate-button'
]

const NATIVE_ROLES = {
  table: ['table'],
  row: ['tr'],
  cell: ['td'],
  columnheader: ['th'],
  rowheader: ['th'],
  rowgroup: ['thead', 'tbody', 'tfoot'],
  button: ['button'],
  link: ['a'],
  list: ['ul', 'ol', 'menu'],
  listitem: ['li'],
  heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  navigation: ['nav'],
  banner: ['header'],
  contentinfo: ['footer'],
  main: ['main'],
  complementary: ['aside'],
  article: ['article'],
  form: ['form']
}

const TABLE_ROLES = ['row', 'cell', 'columnheader', 'rowheader', 'rowgroup']

const ROLE_EXEMPT = {
  'data/data-grid': TABLE_ROLES
}

const VNODE_IMPORTS = ['isVNode', 'Fragment', 'Comment', 'Text', 'Static', 'cloneVNode']
const WALKER_IMPORTS = ['flattenSlot', 'pendingLabelNodes', 'slotPartProps', 'flattenVNode']

const SHARED_SLOT_MODULES = [
  'src/components/overlay/parts/trigger-host.ts',
  'src/composables/',
  'src/utils/'
]

const SOURCE = /\.(vue|ts)$/
const SKIP = [
  /\.(test|spec)\.[^/]+$/,
  /\.figma\.ts$/,
  /\.d\.ts$/,
  /(^|\/)(test|__tests__|fixtures)\//
]

const pascal = (kebab) => kebab.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())
const camel = (kebab) => kebab.replace(/-(\w)/g, (_, c) => c.toUpperCase())
const posix = (path) => path.split(sep).join('/')

function listFiles(pkgDir, roots) {
  const out = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (entry.name !== 'node_modules') walk(full)
        continue
      }
      const file = posix(relative(pkgDir, full))
      if (SOURCE.test(file) && !SKIP.some((re) => re.test(file))) out.push(file)
    }
  }
  for (const root of roots) if (existsSync(join(pkgDir, root))) walk(join(pkgDir, root))
  return out.sort()
}

function exportedComponents(pkgDir) {
  const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'))
  const vue = []
  const compounds = []
  for (const [key, entry] of Object.entries(pkg.exports)) {
    const target = exportTarget(entry).replace(/^\.\//, '')
    if (!target.startsWith('src/components/')) continue
    const name = key.replace(/^\.\//, '')
    if (target.endsWith('.vue')) vue.push({ name, file: target })
    else if (target.endsWith('/index.ts')) compounds.push({ name, file: target })
  }
  return { vue, compounds }
}

const DATA_SLOT = (name) =>
  new RegExp(`(^|[\\s{,])['"]?data-slot['"]?\\s*[=:]\\s*['"]${name}['"]`, 'm')

const baseName = (file) =>
  file
    .split('/')
    .pop()
    .replace(/\.vue$/, '')

const FORWARDS_ATTRS = /v-bind\s*=\s*["'][^"']*\b(\$attrs|attrs|\w+Attrs)\b/

function forwardsAttrs(text) {
  if (/\.\.\.\s*(\$?attrs|useAttrs\(\))\b/.test(text)) return true
  const template = text.match(/<template[^>]*>([\s\S]*)<\/template>/)?.[1]
  if (template === undefined) return true
  if (
    !/<[a-zA-Z]/.test(
      template.replace(/<template\b[^>]*>|<\/template>|<slot\b[^>]*>|<\/slot>/g, '')
    )
  )
    return true
  return FORWARDS_ATTRS.test(template)
}

function compoundMembers(pkgDir, file, read) {
  const text = read(file)
  const dir = dirname(file)
  const imports = new Map()
  for (const m of text.matchAll(/import\s+(\w+)\s+from\s+['"](\.{1,2}\/[^'"]+\.vue)['"]/g)) {
    imports.set(m[1], posix(join(dir, m[2])))
  }
  const members = new Set()
  for (const m of text.matchAll(/Object\.assign\(\s*\w+\s*,\s*\{([\s\S]*?)\}\s*\)/g)) {
    for (const entry of m[1].split(',')) {
      const value = entry.split(':').pop().trim()
      if (imports.has(value)) members.add(imports.get(value))
    }
  }
  for (const m of text.matchAll(/^\s*\w+\.\w+\s*=\s*(\w+)\s*$/gm)) {
    if (imports.has(m[1])) members.add(imports.get(m[1]))
  }
  return [...members].filter((member) => existsSync(join(pkgDir, member)))
}

function extensionFindings(pkgDir, read) {
  const findings = []
  const { vue, compounds } = exportedComponents(pkgDir)
  const exportedFiles = new Set(vue.map((c) => c.file))
  const checked = new Set()
  const slotCheck = (file) => {
    if (checked.has(file)) return
    checked.add(file)
    const own = baseName(file)
    const text = read(file)
    if (!DATA_SLOT(own).test(text)) {
      findings.push({ rule: 'data-slot', key: own, file, detail: `no data-slot="${own}"` })
    }
    if (/inheritAttrs\s*:\s*false/.test(text) && !forwardsAttrs(text)) {
      findings.push({
        rule: 'attrs-forwarding',
        key: own,
        file,
        detail:
          'sets inheritAttrs: false but binds no v-bind of $attrs, so consumer attributes and listeners are dropped'
      })
    }
  }
  for (const { file } of vue) {
    slotCheck(file)
    const own = baseName(file)
    const text = read(file)
    const generic = /<script\s[^>]*\bgeneric=/.test(text)
    const hasProps = /\bdefineProps\s*[<(]/.test(text)
    const exported = new RegExp(`export\\s+(interface|type)\\s+${pascal(own)}Props\\b`).test(text)
    if (hasProps && !generic && !exported) {
      findings.push({
        rule: 'props-type',
        key: own,
        file,
        detail: `no exported ${pascal(own)}Props`
      })
    }
  }
  for (const { file } of compounds) {
    for (const member of compoundMembers(pkgDir, file, read)) {
      if (!exportedFiles.has(member)) slotCheck(member)
    }
  }
  for (const { name, file } of compounds) {
    const text = read(file)
    if (!existsSync(join(pkgDir, dirname(file), 'injection-key.ts'))) continue
    const root = pascal(name)
    const missing = []
    if (!new RegExp(`\\buse${root}Context\\b`).test(text)) missing.push(`use${root}Context`)
    if (
      !new RegExp(`\\b${root}Context\\b(?!InjectionKey)`).test(
        text.replace(/\buse[A-Z]\w*Context\b/g, '')
      )
    )
      missing.push(`${root}Context`)
    if (missing.length) {
      findings.push({
        rule: 'context-export',
        key: name,
        file,
        detail: `index.ts does not export ${missing.join(' or ')}`
      })
    }
  }
  return findings
}

function importedFromVue(text) {
  const names = new Set()
  for (const m of text.matchAll(/import\s*(type\s*)?\{([^}]*)\}\s*from\s*['"]vue['"]/g)) {
    if (m[1]) continue
    for (const part of m[2].split(',')) {
      const clean = part.trim()
      if (!clean || clean.startsWith('type ')) continue
      names.add(clean.split(/\s+as\s+/)[0].trim())
    }
  }
  return names
}

function slotReadingFindings(files, read) {
  const findings = []
  for (const file of files) {
    if (!file.startsWith('src/components/') && !file.startsWith('blocks/')) continue
    if (SHARED_SLOT_MODULES.some((shared) => file.startsWith(shared))) continue
    const text = read(file)
    const fromVue = importedFromVue(text)
    const vnodeNames = VNODE_IMPORTS.filter((n) => fromVue.has(n))
    const walkers = WALKER_IMPORTS.filter((n) =>
      new RegExp(`import[^;]*\\b${n}\\b[^;]*from`).test(text)
    )
    if (vnodeNames.length || walkers.length) {
      findings.push({
        rule: 'slot-reading',
        key: file,
        file,
        detail: `reads vnodes: ${[...vnodeNames, ...walkers].join(', ')}`
      })
    }
    if (/\.compareDocumentPosition\(/.test(text) && /\.(sort|toSorted)\(/.test(text)) {
      findings.push({
        rule: 'dom-order',
        key: file,
        file,
        detail: 'sorts its parts by document position instead of useItemRegistry'
      })
    }
    if (/\bvnode\.props\b/.test(text)) {
      findings.push({
        rule: 'vnode-props',
        key: file,
        file,
        detail: 'reads its own vnode props to learn which listeners are bound'
      })
    }
  }
  return findings
}

function folderSurface(pkgDir, folder, read) {
  const props = new Set()
  const emits = new Set()
  const dir = join(pkgDir, 'src/components', folder)
  for (const file of listFiles(pkgDir, [posix(relative(pkgDir, dir))])) {
    if (!file.endsWith('.vue')) continue
    const parsed = parseVueSfc(read(file))
    for (const p of parsed.props) props.add(p.name)
    for (const e of parsed.emits) emits.add(e.name ?? e)
    for (const m of read(file).matchAll(/defineModel(?:<[^>]*>)?\(\s*['"]([\w-]+)['"]/g))
      props.add(m[1])
  }
  return { props, emits }
}

function contractFindings(pkgDir, files, read) {
  const findings = []
  for (const [name, folder] of Object.entries(LIST_COMPONENTS)) {
    if (!existsSync(join(pkgDir, 'src/components', folder))) continue
    const { props, emits } = folderSurface(pkgDir, folder, read)
    const file = `src/components/${folder}/${name}.vue`
    if (PICKERS.includes(name) && !LIST_DATA_PROPS.some((p) => props.has(p))) {
      findings.push({
        rule: 'list-options',
        key: name,
        file,
        detail: 'takes no options or items data prop'
      })
    }
    for (const prop of LIST_STATE_PROPS) {
      if (!props.has(prop)) {
        findings.push({
          rule: 'list-state',
          key: `${name}:${prop}`,
          file,
          detail: `no ${prop} prop`
        })
      }
    }
    for (const event of LIST_STATE_EVENTS) {
      if (!emits.has(event) && !emits.has(camel(event))) {
        findings.push({
          rule: 'list-state',
          key: `${name}:@${event}`,
          file,
          detail: `no ${event} event`
        })
      }
    }
  }

  const { vue } = exportedComponents(pkgDir)
  const actionFolder = vue
    .filter((c) => c.file.startsWith('src/components/action/') && !c.name.endsWith('-root'))
    .filter((c) => !/\bdefineModel\b/.test(read(c.file)))
    .filter((c) => parseVueSfc(read(c.file)).props.some((p) => p.name === 'disabled'))
    .map((c) => c.name)
  for (const name of new Set([...ACTION_CONTROLS, ...actionFolder])) {
    const entry = vue.find((c) => c.name === name)
    if (!entry) continue
    const parsed = parseVueSfc(read(entry.file))
    if (!parsed.props.some((p) => p.name === 'disabledReason')) {
      findings.push({
        rule: 'disabled-reason',
        key: name,
        file: entry.file,
        detail: 'no disabledReason prop'
      })
    }
  }

  for (const file of files) {
    if (!file.endsWith('.vue')) continue
    const inComponents = file.startsWith('src/components/')
    if (!inComponents && !file.startsWith('blocks/')) continue
    const text = read(file)
    const { descriptor } = parse(text, { filename: file })
    const ast = descriptor.template?.ast
    if (!ast) continue
    const live = new Set()
    const roles = new Map()
    const inGrid = /role=["'](tree)?grid["']/.test(text)
    const exempt = Object.entries(ROLE_EXEMPT).find(([folder]) =>
      file.startsWith(`src/components/${folder}/`)
    )?.[1]
    visitElements(ast, (el) => {
      for (const prop of el.props) {
        const attr = prop.type === 6 ? prop.name : prop.arg?.content
        if (attr === 'aria-live') live.add(el.tag)
        if (attr !== 'role') continue
        const value = prop.type === 6 ? prop.value?.content : literalOf(prop.exp?.content ?? '')
        if (value && LIVE_ROLES.includes(value) && hiddenText(el))
          live.add(`${el.tag}[role=${value}].sr-only`)
        if (!value || !NATIVE_ROLES[value] || exempt?.includes(value)) continue
        if (el.tagType !== 0 || NATIVE_ROLES[value].includes(el.tag)) continue
        if (inGrid && TABLE_ROLES.includes(value)) continue
        roles.set(value, (roles.get(value) ?? 0) + 1)
      }
    })
    if (live.size) {
      findings.push({
        rule: 'live-region',
        key: file,
        file,
        detail: `writes its own live region (${[...live].join(', ')}) instead of useAnnouncer`
      })
    }
    if (!inComponents) continue
    for (const [role, count] of roles) {
      findings.push({
        rule: 'native-role',
        key: `${file}:${role}`,
        file,
        detail: `role="${role}" on ${count} non-native element(s)`
      })
    }
  }
  return findings
}

function hiddenText(el) {
  return el.props.some(
    (prop) =>
      prop.type === 6 &&
      prop.name === 'class' &&
      /(^|\s)sr-only(\s|$)/.test(prop.value?.content ?? '')
  )
}

function literalOf(expression) {
  const m = expression.trim().match(/^['"]([a-z]+)['"]$/)
  return m ? m[1] : null
}

function visitElements(node, visit) {
  for (const child of node.children ?? []) {
    if (child.type === 1) {
      visit(child)
      visitElements(child, visit)
    } else if (child.type === 9) {
      for (const branch of child.branches) visitElements(branch, visit)
    } else if (child.type === 11) visitElements(child, visit)
  }
}

export function measureContracts(pkgDir, rules = Object.keys(SECTIONS)) {
  const cache = new Map()
  const read = (file) => {
    if (!cache.has(file)) cache.set(file, readFileSync(join(pkgDir, file), 'utf8'))
    return cache.get(file)
  }
  const files = listFiles(pkgDir, ['src', 'blocks'])
  const wanted = new Set(rules)
  const findings = []
  if (GATES.extension.some((r) => wanted.has(r))) findings.push(...extensionFindings(pkgDir, read))
  if (GATES['slot-reading'].some((r) => wanted.has(r)))
    findings.push(...slotReadingFindings(files, read))
  if (GATES.contracts.some((r) => wanted.has(r)))
    findings.push(...contractFindings(pkgDir, files, read))
  return findings
    .filter((f) => wanted.has(f.rule))
    .map((f) => ({ ...f, id: `${f.rule}:${f.key}`, section: SECTIONS[f.rule] }))
    .filter((f, index, all) => all.findIndex((other) => other.id === f.id) === index)
    .sort((a, b) => a.id.localeCompare(b.id))
}
