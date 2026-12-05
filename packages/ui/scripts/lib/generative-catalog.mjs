import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { getSection, parseSpecFile, parseTable2 } from '../../../../contributing/hooks/lib/spec.mjs'
import { CHAT_COMPONENTS, ICON_NAME, isIconField, MEDIA_URL } from './content-channels.mjs'

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO_ROOT = resolve(PKG_ROOT, '../..')
const SPECS_DIR = join(REPO_ROOT, '.specs')
const SRC = join(PKG_ROOT, 'src')

export const GENERATIVE_FILE = 'catalog/generative.json'

const DEFAULT_CAPS = { maxLength: 300, maxItems: 50 }

const LONG_TEXT = { description: 1000, emptyDescription: 1000, label: 500, code: 8000 }

const NESTED_DROP = ['href', 'target', 'copyable', 'copyValue']

export const MEDIA_URL_FIELDS = ['src', 'poster']

const stringRule = (path, cap) => {
  if (MEDIA_URL_FIELDS.includes(leaf(path))) return MEDIA_URL
  if (isIconField(leaf(path))) return ICON_NAME
  return { maxLength: cap(path, LONG_TEXT[leaf(path)] ?? DEFAULT_CAPS.maxLength) }
}

const stringSchema = (path, cap) => ({ type: 'string', ...stringRule(path, cap) })

const unquote = (text) =>
  String(text ?? '')
    .trim()
    .replace(/^`|`$/g, '')
    .trim()

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else if (/\.(ts|vue)$/.test(name) && !/\.test\.ts$/.test(name)) out.push(path)
  }
  return out
}

function closing(text, start, open, close) {
  let depth = 0
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++
    else if (text[i] === close) {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

let typeIndex = null

function sourceTypes() {
  if (typeIndex) return typeIndex
  typeIndex = new Map()
  for (const file of walk(SRC)) {
    const text = readFileSync(file, 'utf8')
    for (const match of text.matchAll(/(?:^|\n)\s*export\s+interface\s+(\w+)[^{]*\{/g)) {
      const open = match.index + match[0].length - 1
      const end = closing(text, open, '{', '}')
      if (end > 0 && !typeIndex.has(match[1])) typeIndex.set(match[1], text.slice(open, end + 1))
    }
    for (const match of text.matchAll(/(?:^|\n)\s*export\s+type\s+(\w+)\s*=\s*/g)) {
      const start = match.index + match[0].length
      let end = start
      let depth = 0
      for (; end < text.length; end++) {
        const ch = text[end]
        if ('({[<'.includes(ch)) depth++
        else if (')}]>'.includes(ch) && text[end - 1] !== '=') depth--
        else if (depth === 0 && ch === '\n') {
          const next = text.slice(end + 1).match(/^\s*(\S)/)
          if (!next || !'|&'.includes(next[1])) break
        }
      }
      if (!typeIndex.has(match[1])) typeIndex.set(match[1], text.slice(start, end).trim())
    }
  }
  return typeIndex
}

function splitTop(text, separator) {
  const parts = []
  let depth = 0
  let quote = null
  let last = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quote) {
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') quote = ch
    else if ('({[<'.includes(ch)) depth++
    else if (')}]>'.includes(ch) && text[i - 1] !== '=') depth--
    else if (depth === 0 && ch === separator) {
      parts.push(text.slice(last, i))
      last = i + 1
    }
  }
  parts.push(text.slice(last))
  return parts.map((part) => part.trim()).filter(Boolean)
}

function wrapped(text) {
  if (!text.startsWith('(') || !text.endsWith(')')) return false
  return closing(text, 0, '(', ')') === text.length - 1
}

function parseType(input, seen = new Set()) {
  const raw = String(input ?? '')
    .replace(/\/\*\*[\s\S]*?\*\//g, '')
    .trim()
  if (raw.startsWith('{') && closing(raw, 0, '{', '}') === raw.length - 1) {
    return parseObject(raw, seen)
  }
  let text = raw
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\|\s*/, '')
  if (!text) return null
  while (wrapped(text)) text = text.slice(1, -1).trim()
  const members = splitTop(text, '|')
  if (members.length > 1) {
    const parsed = members.map((member) => parseType(member, seen))
    if (parsed.some((member) => member === null)) return null
    return { kind: 'union', members: parsed.filter((member) => member.kind !== 'undefined') }
  }
  if (/^readonly\s+/.test(text)) return parseType(text.replace(/^readonly\s+/, ''), seen)
  if (text.endsWith('[]')) {
    const items = parseType(text.slice(0, -2), seen)
    return items && { kind: 'array', items }
  }
  const generic = text.match(/^(\w+)<([\s\S]+)>$/)
  if (generic) {
    const [, name, args] = generic
    if (name === 'Array' || name === 'ReadonlyArray') {
      const items = parseType(args, seen)
      return items && { kind: 'array', items }
    }
    if (name === 'Exclude' || name === 'Extract') {
      const [from, picked] = splitTop(args, ',').map((part) => literals(parseType(part, seen)))
      if (!from || !picked) return null
      const values = from.filter((value) =>
        name === 'Exclude' ? !picked.includes(value) : picked.includes(value)
      )
      return { kind: 'union', members: values.map((value) => ({ kind: 'literal', value })) }
    }
    return null
  }
  if (/^'[^']*'$|^"[^"]*"$/.test(text)) return { kind: 'literal', value: text.slice(1, -1) }
  if (/^-?\d+(\.\d+)?$/.test(text)) return { kind: 'literal', value: Number(text) }
  if (text === 'true' || text === 'false') return { kind: 'literal', value: text === 'true' }
  if (['string', 'number', 'boolean', 'null'].includes(text)) return { kind: text }
  if (text === 'Date') return { kind: 'string' }
  if (text === 'undefined') return { kind: 'undefined' }
  if (text.startsWith('{')) return parseObject(text, seen)
  if (/^\w+$/.test(text)) {
    if (seen.has(text)) return null
    const declared = sourceTypes().get(text)
    if (!declared) return null
    return parseType(declared, new Set([...seen, text]))
  }
  return null
}

function parseObject(text, seen) {
  const body = text.slice(1, closing(text, 0, '{', '}')).replace(/\/\*\*[\s\S]*?\*\//g, '')
  const properties = {}
  for (const line of splitTop(body.replace(/\n/g, ';'), ';').flatMap((part) =>
    splitTop(part, ',')
  )) {
    const field = line.match(/^(?:readonly\s+)?(\w+)(\?)?\s*:\s*([\s\S]+)$/)
    if (!field) continue
    properties[field[1]] = { type: parseType(field[3], seen), optional: Boolean(field[2]) }
  }
  return { kind: 'object', properties }
}

function literals(type) {
  if (!type) return null
  if (type.kind === 'literal') return [type.value]
  if (type.kind !== 'union') return null
  const values = type.members.flatMap((member) => literals(member) ?? [NaN])
  return values.some((value) => Number.isNaN(value)) ? null : values
}

export function specUnion(typeText) {
  return literals(parseType(specTypeText(typeText)))
}

function flatten(type) {
  return type.kind === 'union' ? type.members.flatMap(flatten) : [type]
}

const jsonType = (value) =>
  value === null ? 'null' : typeof value === 'number' ? 'number' : typeof value

function toSchema(type, { path, caps, drop }) {
  const cap = (key, fallback) => caps[path] ?? fallback
  if (!type) return null
  const members = flatten(type)
  if (members.length > 1 || type.kind === 'union') {
    const literals = members.filter((member) => member.kind === 'literal')
    const nulls = members.filter((member) => member.kind === 'null')
    const rest = members.filter((member) => member.kind !== 'literal' && member.kind !== 'null')
    if (!rest.length && literals.length) {
      const values = [...literals.map((member) => member.value), ...(nulls.length ? [null] : [])]
      const types = [...new Set(values.map(jsonType))]
      return { type: types.length === 1 ? types[0] : types, enum: values }
    }
    if (
      !literals.length &&
      rest.every((member) => ['string', 'number', 'boolean'].includes(member.kind))
    ) {
      const types = [...new Set([...rest.map((member) => member.kind), ...nulls.map(() => 'null')])]
      const schema = { type: types.length === 1 ? types[0] : types }
      return types.includes('string') ? { ...schema, ...stringRule(path, cap) } : schema
    }
    const anyOf = []
    if (literals.length) {
      const values = literals.map((member) => member.value)
      const types = [...new Set(values.map(jsonType))]
      anyOf.push({ type: types.length === 1 ? types[0] : types, enum: values })
    }
    for (const member of [...rest, ...nulls]) {
      const schema = toSchema(member, { path, caps, drop })
      if (!schema) return null
      anyOf.push(schema)
    }
    return anyOf.length === 1 ? anyOf[0] : { anyOf }
  }
  switch (type.kind) {
    case 'literal':
      return { type: jsonType(type.value), enum: [type.value] }
    case 'string':
      return stringSchema(path, cap)
    case 'number':
    case 'boolean':
    case 'null':
      return { type: type.kind }
    case 'array': {
      const items = toSchema(type.items, { path, caps: itemCaps(caps, path), drop })
      return items && { type: 'array', maxItems: cap(path, DEFAULT_CAPS.maxItems), items }
    }
    case 'object': {
      const properties = {}
      const required = []
      for (const [name, field] of Object.entries(type.properties)) {
        if (NESTED_DROP.includes(name) || drop.includes(name)) continue
        const schema = toSchema(field.type, { path: `${path}.${name}`, caps, drop })
        if (!schema) {
          if (!field.optional) return null
          continue
        }
        properties[name] = schema
        if (!field.optional) required.push(name)
      }
      return {
        type: 'object',
        properties,
        ...(required.length ? { required } : {}),
        additionalProperties: false
      }
    }
    default:
      return null
  }
}

const leaf = (path) => path.split('.').at(-1)

function itemCaps(caps, path) {
  return Object.fromEntries(Object.entries(caps).filter(([key]) => key !== path))
}

function specTypeText(typeText) {
  const text = unquote(String(typeText ?? '').replace(/\\/g, ''))
  const named = text.match(/^`?(\w+)`?\s*\(`([^`]+)`\)$/)
  return named ? named[2] : text.replace(/`/g, '')
}

const specCache = new Map()

function readSpec(name) {
  if (specCache.has(name)) return specCache.get(name)
  const file = join(SPECS_DIR, `${name}.md`)
  const value = existsSync(file) ? parseSpecFile(file).body : null
  specCache.set(name, value)
  return value
}

function tableProps(section) {
  return parseTable2(section, 'type')
    .map((row) => ({
      name: unquote(row.prop),
      type: specTypeText(row.type),
      required: unquote(row.required) === 'true'
    }))
    .filter((prop) => prop.name && prop.name !== '_none_')
}

function partBlock(body, part) {
  const section = getSection(body, 'Sub-components') ?? ''
  const lines = section.split('\n')
  const start = lines.findIndex(
    (line) => line.startsWith(`- \`${part}/${part}.vue\``) || line.startsWith(`- \`${part}.vue\``)
  )
  if (start < 0) return null
  const block = [lines[start]]
  let end = start + 1
  for (; end < lines.length; end++) {
    if (/^\S/.test(lines[end])) break
    block.push(lines[end])
  }
  return { text: block.join('\n'), after: lines.slice(end).join('\n') }
}

function tableBelow(after) {
  const lines = after.split('\n')
  const start = lines.findIndex((line) => /^\s*\|\s*Prop\s*\|/.test(line))
  if (start < 0) return []
  const end = lines.findIndex((line, index) => index > start && !/^\s*\|/.test(line))
  return tableProps(lines.slice(start, end < 0 ? undefined : end).join('\n'))
}

function partParagraphProps(after) {
  const paragraph = after.split('\n').find((line) => /^\w+ props: `/.test(line)) ?? ''
  const props = []
  for (const match of paragraph.matchAll(/`(\w+)` \(`([^`]+)`(?:, default [^)]*)?\)/g)) {
    if (!props.some((prop) => prop.name === match[1])) {
      props.push({ name: match[1], type: match[2].trim(), required: false })
    }
  }
  return props
}

function firstSentence(text) {
  let code = false
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '`') code = !code
    else if (code) continue
    else if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === '.' && depth === 0 && /^\s+[A-Z]/.test(text.slice(i + 1)))
      return text.slice(0, i)
  }
  return text
}

function proseProps(block) {
  const props = []
  for (const line of block.split('\n')) {
    const at = line.search(/\bProps?\b(?=[\s:])/)
    if (at < 0) continue
    const text = firstSentence(line.slice(at).split(/\b(Emits|Events|Slots?)\b/)[0])
    for (const match of text.matchAll(/`(\w+)(\?)?: ([^`]+)`/g)) {
      if (!props.some((prop) => prop.name === match[1])) {
        props.push({ name: match[1], type: match[3].trim(), required: !match[2] })
      }
    }
  }
  return props
}

export function specProps(entry) {
  const root = entry.folder.split('/')[1]
  const body = readSpec(root)
  if (!body) return null
  if (!entry.part) return tableProps(getSection(body, 'Props') ?? '')
  const block = partBlock(body, entry.part)
  if (block === null) return null
  if (/^\s*\|\s*Prop\s*\|/m.test(block.text)) return tableProps(block.text)
  const prose = proseProps(block.text)
  if (prose.length) return prose
  if (/table below/.test(block.text)) return tableBelow(block.after)
  return partParagraphProps(block.after)
}

export function specModels(entry) {
  const body = readSpec(entry.folder.split('/')[1])
  if (!body || entry.part) return []
  return parseTable2(getSection(body, 'v-model') ?? '', 'type')
    .map((row) => {
      const model = unquote(row.model)
      const name = model === 'v-model' ? 'modelValue' : model.replace(/^v-model:/, '')
      return { name, type: specTypeText(row.type), required: false }
    })
    .filter((model) => /^\w+$/.test(model.name))
}

export function buildGenerativeCatalog(registry = CHAT_COMPONENTS) {
  const components = {}
  const problems = []
  for (const [component, entry] of Object.entries(registry)) {
    const documented = specProps(entry)
    const props = documented && [
      ...documented,
      ...specModels(entry).filter((model) => (entry.models ?? []).includes(model.name))
    ]
    if (!props) {
      problems.push(`${component}: no props found in .specs for ${entry.part ?? entry.folder}`)
      continue
    }
    const properties = {}
    const required = []
    for (const name of [...entry.props, ...(entry.models ?? [])]) {
      const prop = props.find((candidate) => candidate.name === name)
      if (!prop) {
        problems.push(`${component}: the spec has no prop "${name}"`)
        continue
      }
      const schema =
        entry.schemas?.[name] ??
        toSchema(parseType(prop.type), {
          path: name,
          caps: entry.caps ?? {},
          drop: entry.drop ?? []
        })
      if (!schema) {
        problems.push(
          `${component}: cannot derive a schema for ${name} (${prop.type}); write it in schemas`
        )
        continue
      }
      properties[name] = entry.limits?.[name] ? { ...schema, ...entry.limits[name] } : schema
      if (prop.required || entry.require?.includes(name)) required.push(name)
    }
    for (const name of entry.require ?? []) {
      if (!entry.props.includes(name)) {
        problems.push(`${component}: require names "${name}", which is not in the chat props`)
      }
    }
    for (const prop of props) {
      if (prop.required && !entry.props.includes(prop.name)) {
        problems.push(`${component}: required prop "${prop.name}" is not in the chat props`)
      }
    }
    components[component] = {
      name: entry.part ?? entry.folder.split('/')[1],
      description: entry.description,
      props: {
        type: 'object',
        properties,
        ...(required.length ? { required } : {}),
        additionalProperties: false
      },
      children: entry.children,
      ...(entry.actionable ? { actionable: true } : {}),
      ...(entry.capReasons ? { capReasons: entry.capReasons } : {})
    }
  }
  return { catalog: { version: 1, components }, problems }
}
