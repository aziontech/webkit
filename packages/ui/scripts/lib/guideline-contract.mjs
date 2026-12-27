import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join } from 'node:path'

import { babelParse, compileScript, parse, registerTS } from 'vue/compiler-sfc'

const require = createRequire(import.meta.url)
registerTS(() => createRequire(require.resolve('vue-tsc/package.json'))('typescript'))

const TABLE_KINDS = /\b(props?|events?|models?|slots?)\b/i
const FOREIGN_TABLE = /\bAPI\b|\bv6\b|\breview\b|\bMaps to\b|\bRequest\b|\bColumn\b/

const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

function keysOf(node) {
  if (!node) return []
  if (node.type === 'ObjectExpression')
    return node.properties.flatMap((p) =>
      p.type === 'ObjectProperty' ? [p.key.name ?? p.key.value] : keysOf(p.argument)
    )
  if (node.type === 'ArrayExpression')
    return node.elements.map((e) => e.value).filter((v) => typeof v === 'string')
  if (node.type === 'CallExpression') return node.arguments.flatMap(keysOf)
  return []
}

function walk(node, visit) {
  if (!node || typeof node.type !== 'string') return
  visit(node)
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((child) => walk(child, visit))
    else if (value && typeof value === 'object') walk(value, visit)
  }
}

function macros(ast) {
  const models = new Map()
  const payloads = {}
  const slots = []
  walk(ast, (node) => {
    if (node.type !== 'CallExpression') return
    const callee = node.callee.name
    const type = node.typeParameters?.params?.[0]
    if (callee === 'defineModel') {
      const first = node.arguments[0]
      models.set(first?.type === 'StringLiteral' ? first.value : 'modelValue', true)
    }
    if (type?.type !== 'TSTypeLiteral') return
    for (const member of type.members) {
      const name = member.key?.name ?? member.key?.value
      if (!name) continue
      if (callee === 'defineSlots') slots.push(name)
      const tuple = member.typeAnnotation?.typeAnnotation
      if (callee === 'defineEmits' && tuple?.type === 'TSTupleType')
        payloads[name] = {
          min: tuple.elementTypes.filter((e) => !(e.optional || e.type === 'TSOptionalType'))
            .length,
          max: tuple.elementTypes.length
        }
    }
  })
  return { models: [...models.keys()], payloads, slots }
}

export function sfcContract(file) {
  const { descriptor } = parse(readFileSync(file, 'utf8'), { filename: file })
  const empty = { props: [], models: [], events: [], slots: [], payloads: {} }
  if (!descriptor.scriptSetup) return empty
  descriptor.template = null
  const compiled = compileScript(descriptor, {
    id: 'guidelines',
    fs: {
      fileExists: existsSync,
      readFile: (path) => readFileSync(path, 'utf8'),
      realpath: realpathSync
    }
  })
  const parser = { sourceType: 'module', plugins: ['typescript'] }
  const { models, payloads, slots } = macros(
    babelParse(descriptor.scriptSetup.content, parser).program
  )
  const out = { ...empty, models, payloads, slots }
  const program = babelParse(compiled.content, parser).program
  const exported = program.body.find((n) => n.type === 'ExportDefaultDeclaration')?.declaration
  const options = exported?.type === 'CallExpression' ? exported.arguments.at(-1) : exported
  for (const property of options?.properties ?? []) {
    const name = property.key?.name
    if (name === 'props')
      out.props = keysOf(property.value).filter(
        (key) => !models.includes(key) && !/Modifiers$/.test(key)
      )
    if (name === 'emits')
      out.events = keysOf(property.value).filter(
        (key) => !models.some((model) => key === `update:${model}`)
      )
  }
  return out
}

const cellsOf = (line) =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim())

export function contractTables(markdown) {
  const tables = []
  const lines = String(markdown).split('\n')
  let fenced = false
  let lead = []
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*```/.test(lines[i])) fenced = !fenced
    if (fenced) continue
    if (/^#{1,6}\s/.test(lines[i])) lead = []
    if (!/^\|/.test(lines[i])) {
      if (lines[i].trim() && !/^\s*```/.test(lines[i])) lead.push(lines[i])
      continue
    }
    const header = cellsOf(lines[i])
    const first = i + 2
    let end = first
    while (end < lines.length && /^\|/.test(lines[end])) end += 1
    if (TABLE_KINDS.test(header[0]) && !FOREIGN_TABLE.test(header.join(' ')))
      tables.push({
        header,
        lead: lead.at(-1) ?? '',
        rows: lines
          .slice(first, end)
          .map((text, n) => ({ line: first + n + 1, cells: cellsOf(text) }))
      })
    if (lead.length) lead = lead.slice(-1)
    i = end - 1
  }
  return tables
}

export function rowNames(cell) {
  return [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim())
}

export function namedSurface(raw, contract) {
  const name = raw.replace(/^[@#:]/, '')
  if (name === 'v-model') return contract.models.includes('modelValue') ? 'model:modelValue' : null
  if (name.startsWith('v-model:')) {
    const model = camel(name.slice(8))
    return contract.models.includes(model) ? `model:${model}` : null
  }
  if (name.startsWith('update:')) {
    const model = camel(name.slice(7))
    if (contract.models.includes(model)) return `model:${model}`
  }
  if (raw.startsWith('#')) return contract.slots.includes(name) ? `slot:${name}` : null
  return null
}

function resolveName(raw, contract, kinds) {
  const special = namedSurface(raw, contract)
  if (special) return special
  const name = raw.replace(/^[@#:]/, '')
  if ((kinds.event || raw.startsWith('@')) && contract.events.includes(name)) return `event:${name}`
  if (kinds.prop && contract.props.includes(name)) return `prop:${name}`
  if ((kinds.prop || kinds.model) && contract.models.includes(name)) return `model:${name}`
  if (kinds.slot && contract.slots.includes(name)) return `slot:${name}`
  return null
}

function payloadSize(cell) {
  const text = rowNames(cell)[0] ?? ''
  const inner = text.match(/^\(([\s\S]*)\)$/)?.[1]
  if (inner === undefined || /\.\.\.|…/.test(inner)) return null
  if (!inner.trim()) return 0
  let depth = 0
  let count = 1
  for (const [i, char] of [...inner].entries()) {
    if ('({[<'.includes(char)) depth += 1
    if (')}]'.includes(char) || (char === '>' && inner[i - 1] !== '=')) depth -= 1
    if (char === ',' && depth === 0) count += 1
  }
  return count
}

function ownersOf(table, primary, vueFiles) {
  const named = vueFiles.filter((file) =>
    [...table.lead.matchAll(/`([^`]*?\.vue)`/g)].some(
      (m) => file === m[1] || basename(file) === basename(m[1])
    )
  )
  return named.length && !named.includes(primary) ? named : [primary]
}

export function checkContract(id, { markdown, primary, contracts }) {
  const errors = []
  const where = `blocks/${id}/guidelines.md`
  const covered = new Map()
  for (const table of contractTables(markdown)) {
    const kinds = Object.fromEntries(
      ['prop', 'event', 'model', 'slot'].map((k) => [k, new RegExp(k, 'i').test(table.header[0])])
    )
    const owners = ownersOf(table, primary, Object.keys(contracts))
    const payloadColumn = table.header.indexOf('Payload')
    for (const { line, cells } of table.rows) {
      for (const name of rowNames(cells[0])) {
        const hits = owners
          .map((file) => [file, resolveName(name, contracts[file], kinds)])
          .filter(([, hit]) => hit)
        if (!hits.length)
          errors.push(
            `${where}:${line}: \`${name}\` is in the ${table.header[0]} table, but ${owners.join(' or ')} does not declare it`
          )
        for (const [file, hit] of hits) {
          if (!covered.has(file)) covered.set(file, new Set())
          covered.get(file).add(hit)
          const size = payloadColumn > 0 ? payloadSize(cells[payloadColumn] ?? '') : null
          const expected = contracts[file].payloads[name]
          if (hit.startsWith('event:') && size !== null && expected)
            if (size < expected.min || size > expected.max)
              errors.push(
                `${where}:${line}: \`${name}\` carries ${expected.max} argument(s) in ${file}, the table shows ${size}`
              )
        }
      }
    }
  }
  const own = contracts[primary]
  const seen = covered.get(primary) ?? new Set()
  const missing = [
    ...own.props.map((n) => [`prop:${n}`, `prop \`${n}\``]),
    ...own.models.map((n) => [
      `model:${n}`,
      `model \`v-model${n === 'modelValue' ? '' : `:${kebab(n)}`}\``
    ]),
    ...own.events.map((n) => [`event:${n}`, `event \`${n}\``]),
    ...own.slots.map((n) => [`slot:${n}`, `slot \`${n}\``])
  ].filter(([key]) => !seen.has(key))
  for (const [, label] of missing)
    errors.push(`${where}: no table row for the ${label} of ${primary}`)
  return errors
}

export function checkGuidelineContracts(blocks, blocksDir) {
  return Object.entries(blocks).flatMap(([id, block]) => {
    if (!block.guidelines) return []
    const dir = join(blocksDir, id)
    const primary = basename(block.source)
    const files = [
      primary,
      ...Object.keys({ ...block.localSources, ...block.files }).filter(
        (file) => file.endsWith('.vue') && !file.startsWith('variants/')
      )
    ]
    const contracts = Object.fromEntries(
      [...new Set(files)].map((file) => [file, sfcContract(join(dir, file))])
    )
    return checkContract(id, { markdown: block.guidelines, primary, contracts })
  })
}
