#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { getSection, parseSpecFile, parseTable } from '../../../contributing/hooks/lib/spec.mjs'
import { CHAT_COMPONENTS, ICON_NAME, isIconField, MEDIA_URL } from './lib/content-channels.mjs'
import { GENERATIVE_FILE, MEDIA_URL_FIELDS, specProps } from './lib/generative-catalog.mjs'

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROOT = resolve(PKG, '../..')
const COMPONENTS_DIR = join(PKG, 'src/components')
const SPECS_DIR = join(ROOT, '.specs')

export const ACTIONABLE_DEFAULT = 'Button'
export const UNSAFE_TYPE = /=>|\bFunction\b|\bComponent\b|\bVNode\b|\bSlots?\b|\bRender\w*\b/
const UNSAFE_MARKUP = /\bv-html\b|\binnerHTML\b|\bouterHTML\b|insertAdjacentHTML|document\.write/
const DESCRIPTION_MAX = 300
const DEFAULT_MAX_ITEMS = 50

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

function typesOf(schema) {
  if (Array.isArray(schema.type)) return schema.type
  return typeof schema.type === 'string' ? [schema.type] : []
}

export function schemaProblems(schema, path) {
  if (!isObject(schema)) return [`${path}: is not a schema object`]
  if (Array.isArray(schema.anyOf)) {
    return schema.anyOf.flatMap((branch, index) =>
      schemaProblems(branch, `${path}.anyOf[${index}]`)
    )
  }
  if ('const' in schema || Array.isArray(schema.enum)) return []
  const types = typesOf(schema)
  if (!types.length) return [`${path}: has no type, enum or const, so it can carry anything`]
  const problems = []
  for (const type of types) {
    if (!['string', 'number', 'integer', 'boolean', 'null', 'array', 'object'].includes(type)) {
      problems.push(`${path}: type "${type}" cannot travel in JSON`)
    }
  }
  if (types.includes('string') && typeof schema.maxLength !== 'number') {
    problems.push(`${path}: a string without maxLength`)
  }
  const field = path
    .split(/[.[\]]/)
    .filter(Boolean)
    .at(-1)
  if (types.includes('string') && MEDIA_URL_FIELDS.includes(field)) {
    if (schema.pattern !== MEDIA_URL.pattern) {
      problems.push(`${path}: a media URL without the https-or-app-path pattern`)
    }
  }
  if (types.includes('string') && isIconField(field) && schema.pattern !== ICON_NAME.pattern) {
    problems.push(`${path}: an icon (bound as a class) without the az icon-name pattern`)
  }
  if (types.includes('array')) {
    if (typeof schema.maxItems !== 'number') problems.push(`${path}: an array without maxItems`)
    if (!isObject(schema.items)) problems.push(`${path}: an array without items`)
    else problems.push(...schemaProblems(schema.items, `${path}[]`))
  }
  if (types.includes('object')) {
    if (!isObject(schema.properties)) problems.push(`${path}: an object without properties`)
    if (schema.additionalProperties !== false) {
      problems.push(`${path}: an object without additionalProperties: false`)
    }
    for (const [key, value] of Object.entries(schema.properties ?? {})) {
      problems.push(...schemaProblems(value, `${path}.${key}`))
    }
  }
  return problems
}

function schemaAt(schema, path) {
  let node = schema
  for (const key of path.split('.')) {
    while (isObject(node) && node.type === 'array') node = node.items
    node = isObject(node) && isObject(node.properties) ? node.properties[key] : undefined
  }
  return node
}

export function capProblems(name, registered, entry) {
  const problems = []
  for (const [path, cap] of Object.entries(registered.caps ?? {})) {
    const schema = schemaAt(entry.props, path)
    if (!isObject(schema) || !typesOf(schema).includes('array') || cap <= DEFAULT_MAX_ITEMS) {
      continue
    }
    if (!registered.capReasons?.[path]) {
      problems.push(
        `${name}.${path}: a cap of ${cap} items, above ${DEFAULT_MAX_ITEMS}, without a capReason`
      )
    }
  }
  return problems
}

function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === 'examples' ? [] : sourceFiles(file)
    return /\.(vue|ts|js)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [file] : []
  })
}

function slotNames(root) {
  const file = join(SPECS_DIR, `${root}.md`)
  if (!existsSync(file)) return null
  return parseTable(getSection(parseSpecFile(file).body, 'Slots') ?? '').map((row) =>
    (row.slot ?? '').replace(/`/g, '')
  )
}

export function checkGenerative({
  registry = CHAT_COMPONENTS,
  catalog = JSON.parse(readFileSync(join(PKG, GENERATIVE_FILE), 'utf8'))
} = {}) {
  const problems = []
  const entries = catalog.components ?? {}
  for (const name of Object.keys(registry)) {
    if (!entries[name]) problems.push(`${name}: in the chat channel but not in ${GENERATIVE_FILE}`)
  }
  for (const name of Object.keys(entries)) {
    if (!registry[name]) problems.push(`${name}: in ${GENERATIVE_FILE} but not in the chat channel`)
  }
  const folders = new Set()
  for (const [name, registered] of Object.entries(registry)) {
    const entry = entries[name]
    const root = registered.folder.split('/')[1]
    folders.add(registered.folder)
    if (!existsSync(join(SPECS_DIR, `${root}.md`))) {
      problems.push(`${name}: no spec .specs/${root}.md`)
      continue
    }
    const props = specProps(registered)
    if (props === null) {
      problems.push(`${name}: its spec does not document ${registered.part ?? root}`)
    } else {
      for (const prop of props.filter((p) => registered.props.includes(p.name))) {
        if (UNSAFE_TYPE.test(prop.type)) {
          problems.push(`${name}.${prop.name}: type ${prop.type} is a function or a component`)
        }
      }
    }
    if (!entry) continue
    if (typeof entry.description !== 'string' || !entry.description.trim()) {
      problems.push(`${name}: no description`)
    } else if (entry.description.length > DESCRIPTION_MAX) {
      problems.push(`${name}: description longer than ${DESCRIPTION_MAX} characters`)
    }
    problems.push(...schemaProblems(entry.props, `${name}.props`))
    problems.push(...capProblems(name, registered, entry))
    if (entry.actionable && name !== ACTIONABLE_DEFAULT && !registered.actionableReason) {
      problems.push(`${name}: actionable without an actionableReason in the chat channel`)
    }
    const kind = entry.children
    if (isObject(kind)) {
      for (const child of kind.components ?? []) {
        if (child !== 'text' && !entries[child]) {
          problems.push(`${name}: child ${child} is not in the catalog`)
        }
      }
    } else if (kind !== 'none' && kind !== 'text') {
      problems.push(`${name}: children must be "none", "text" or { components }`)
    }
    if (!registered.part && kind !== 'none') {
      const slots = slotNames(root)
      if (slots && !slots.includes('default')) {
        problems.push(`${name}: takes children but its spec has no default slot`)
      }
    }
  }
  for (const folder of folders) {
    const dir = join(COMPONENTS_DIR, folder)
    if (!existsSync(dir)) {
      problems.push(`${folder}: no component folder`)
      continue
    }
    for (const file of sourceFiles(dir)) {
      if (UNSAFE_MARKUP.test(readFileSync(file, 'utf8'))) {
        problems.push(`${file.replace(`${PKG}/`, '')}: builds markup from a string`)
      }
    }
  }
  return problems
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const problems = checkGenerative()
  if (problems.length) {
    process.stderr.write(
      `✖ ${problems.length} problem(s) in the chat channel (rules/azion-ui-generative-ready.md):\n  ` +
        problems.join('\n  ') +
        '\n'
    )
    process.exit(1)
  }
  process.stdout.write(
    `✓ ${Object.keys(CHAT_COMPONENTS).length} chat components are generative-ready (static part)\n`
  )
}
