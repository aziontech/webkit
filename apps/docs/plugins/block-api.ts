import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { babelParse, parse } from 'vue/compiler-sfc'

type Ast = {
  type: string
  start: number
  end: number
  leadingComments?: { type: string; value: string }[]
  [key: string]: unknown
}
type Module = { file: string; code: string; body: Ast[] }
type Member = { node: Ast; code: string }

export type ApiRow = { name: string; type: string; default: string; doc: string }

export type BlockApi = {
  props: ApiRow[]
  models: ApiRow[]
  events: ApiRow[]
  slots: ApiRow[]
}

const node = (value: unknown) => value as Ast | undefined
const nodes = (value: unknown) => (Array.isArray(value) ? (value as Ast[]) : [])

function readModule(file: string): Module | null {
  const path = [file, `${file}.ts`, resolve(file, 'index.ts')].find(
    (candidate) => /\.(ts|vue)$/.test(candidate) && existsSync(candidate)
  )
  if (!path) return null
  const source = readFileSync(path, 'utf8')
  const { scriptSetup, script } = path.endsWith('.vue')
    ? parse(source, { filename: path }).descriptor
    : { scriptSetup: null, script: { content: source } }
  const code = [script?.content, scriptSetup?.content].filter(Boolean).join('\n')
  const { program } = babelParse(code, { sourceType: 'module', plugins: ['typescript'] })
  return { file: path, code, body: program.body as unknown as Ast[] }
}

const text = (code: string, at: Ast | undefined) =>
  at ? code.slice(at.start, at.end).replace(/\s+/g, ' ').trim() : ''

function keyName(code: string, key: Ast | undefined): string {
  if (!key) return ''
  return key.type === 'StringLiteral' ? String(key.value) : text(code, key)
}

function comment(at: Ast): string {
  const last = (at.leadingComments ?? []).findLast(
    (entry) => entry.type === 'CommentBlock' && entry.value.startsWith('*')
  )
  return (last?.value ?? '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*+\s?/, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const declared = (statement: Ast) =>
  statement.type === 'ExportNamedDeclaration' ? node(statement.declaration) : statement

function namedMembers(module: Module, name: string, hops: number): Member[] {
  if (hops < 0) return []
  for (const statement of module.body) {
    const found = declared(statement)
    if (node(found?.id)?.name !== name) continue
    if (found?.type === 'TSInterfaceDeclaration') {
      const inherited = nodes(found.extends).flatMap((parent) =>
        namedMembers(module, text(module.code, node(parent.expression)), hops)
      )
      const own = nodes(node(found.body)?.body).map((member) => ({
        node: member,
        code: module.code
      }))
      return [...inherited, ...own]
    }
    if (found?.type === 'TSTypeAliasDeclaration')
      return typeMembers(module, node(found.typeAnnotation), hops)
  }
  for (const statement of module.body) {
    const from = node(statement.source)
    if (!from || !String(from.value).startsWith('.')) continue
    const specifier = nodes(statement.specifiers).find(
      (entry) => node(entry.local ?? entry.exported)?.name === name
    )
    if (!specifier) continue
    const next = readModule(resolve(dirname(module.file), String(from.value)))
    const original = String(node(specifier.imported ?? specifier.local)?.name ?? name)
    return next ? namedMembers(next, original, hops - 1) : []
  }
  return []
}

function typeMembers(module: Module, type: Ast | undefined, hops = 4): Member[] {
  if (!type) return []
  if (type.type === 'TSTypeLiteral')
    return nodes(type.members).map((member) => ({ node: member, code: module.code }))
  if (type.type === 'TSIntersectionType')
    return nodes(type.types).flatMap((part) => typeMembers(module, part, hops))
  if (type.type === 'TSTypeReference')
    return namedMembers(module, text(module.code, node(type.typeName)), hops)
  return []
}

function calls(module: Module): Map<string, Ast[]> {
  const found = new Map<string, Ast[]>()
  const keep = (call: Ast | undefined) => {
    if (call?.type !== 'CallExpression') return
    const name = String(node(call.callee)?.name ?? '')
    found.set(name, [...(found.get(name) ?? []), call])
    if (name === 'withDefaults') keep(nodes(call.arguments)[0])
  }
  for (const statement of module.body) {
    if (statement.type === 'ExpressionStatement') keep(node(statement.expression))
    if (statement.type === 'VariableDeclaration')
      for (const entry of nodes(statement.declarations)) keep(node(entry.init))
  }
  return found
}

const typeArgument = (call: Ast | undefined) =>
  nodes(node(call?.typeParameters)?.params)[0] as Ast | undefined

const FACTORY = /^\(\)\s*=>\s*\(?([\s\S]*?)\)?$/

function defaultText(code: string, value: Ast | undefined): string {
  const written = text(code, value)
  if (written === 'undefined') return ''
  const factory = value?.type === 'ArrowFunctionExpression' ? FACTORY.exec(written) : null
  return factory?.[1] ?? written
}

function objectEntries(code: string, object: Ast | undefined): Map<string, Ast> {
  return new Map(
    nodes(object?.properties).map((entry) => [
      keyName(code, node(entry.key)),
      (entry.value ?? entry) as Ast
    ])
  )
}

function propRows(module: Module, found: Map<string, Ast[]>): ApiRow[] {
  const defaults = objectEntries(module.code, nodes(found.get('withDefaults')?.[0]?.arguments)[1])
  const rows = typeMembers(module, typeArgument(found.get('defineProps')?.[0])).map(
    (member): ApiRow => {
      const name = keyName(member.code, node(member.node.key))
      return {
        name,
        type:
          member.node.type === 'TSMethodSignature'
            ? text(member.code, member.node).slice(name.length).replace(/^\?/, '')
            : text(member.code, node(node(member.node.typeAnnotation)?.typeAnnotation)),
        default: defaultText(module.code, defaults.get(name)),
        doc: comment(member.node)
      }
    }
  )
  return [...new Map(rows.map((row) => [row.name, row])).values()]
}

function modelRows(module: Module, found: Map<string, Ast[]>): ApiRow[] {
  return (found.get('defineModel') ?? []).map((call) => {
    const [first, second] = nodes(call.arguments)
    const named = first?.type === 'StringLiteral'
    const options = objectEntries(module.code, named ? second : first)
    return {
      name: named ? `v-model:${String(first?.value)}` : 'v-model',
      type: text(module.code, typeArgument(call)),
      default: defaultText(module.code, options.get('default')),
      doc: ''
    }
  })
}

function payloadText(code: string, member: Ast): string {
  const type = node(node(member.typeAnnotation)?.typeAnnotation)
  const written = text(code, type)
  return type?.type === 'TSTupleType' ? `(${written.slice(1, -1).trim()})` : written
}

function scopeText(code: string, member: Ast): string {
  const [parameter] = nodes(member.parameters ?? member.params)
  return text(code, node(node(parameter?.typeAnnotation)?.typeAnnotation))
}

export function readBlockApi(file: string): BlockApi {
  const module = readModule(file)
  if (!module) return { props: [], models: [], events: [], slots: [] }
  const found = calls(module)
  const members = (macro: string, type: (code: string, member: Ast) => string) =>
    typeMembers(module, typeArgument(found.get(macro)?.[0])).map((member): ApiRow => ({
      name: keyName(member.code, node(member.node.key)),
      type: type(member.code, member.node),
      default: '',
      doc: comment(member.node)
    }))
  return {
    props: propRows(module, found),
    models: modelRows(module, found),
    events: members('defineEmits', payloadText),
    slots: members('defineSlots', scopeText)
  }
}

const TABLE_ROW = /^\|\s*`([^`]+)`\s*\|(.*)\|\s*$/
const FIRST_CELL = /^\|\s*([^|]+?)\s*\|/
const API_HEAD = /^(prop|props|prop \/ event|event|events|slot|slots|model|models|v-model)\b/i

export function guidelineApi(markdown: string): Map<string, string> {
  const data = markdown.split(/^## /m).find((part) => /^Data\s*\n/.test(part)) ?? ''
  const rows = new Map<string, string>()
  let inside = false
  const lines = data.split('\n')
  for (const [at, line] of lines.entries()) {
    if (!line.startsWith('|')) inside = false
    else if (/^\|\s*:?-/.test(lines[at + 1] ?? ''))
      inside = API_HEAD.test(FIRST_CELL.exec(line)?.[1]?.replace(/`/g, '') ?? '')
    const match = inside ? TABLE_ROW.exec(line) : null
    if (!match?.[1]) continue
    const cells = (match[2] ?? '').split(/(?<!\\)\|/).map((cell) => cell.trim())
    rows.set(match[1], (cells.at(-1) ?? '').replace(/\\\|/g, '|'))
  }
  return rows
}
