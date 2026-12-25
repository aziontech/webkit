import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import type {
  GenerativeCatalog,
  GenerativeIssue,
  GenerativeNode
} from '@aziontech/ui/utils/generative'
import { parse } from 'vue/compiler-sfc'

import { oncePerBuild } from './build-cache.ts'
import { AZION_UI, packageContent } from './paths.ts'

const ELEMENT = 1
const TEXT = 2
const COMMENT = 3
const ATTRIBUTE = 6
const COMPONENT = 1
const WRAPPERS = new Set(['div', 'span'])
const IMPORT = /import\s+([A-Z]\w*)\s+from\s+'@aziontech\/ui\/([a-z0-9-]+)'/g

type TemplateNode = {
  type: number
  tag?: string
  tagType?: number
  content?: string
  props?: { type: number; name: string; value?: { content: string } }[]
  children?: TemplateNode[]
}

type Validate = (tree: unknown, catalog: GenerativeCatalog) => GenerativeIssue[]

let validator: Promise<Validate> | null = null

export function generativeValidator(): Promise<Validate> {
  validator ??= import(
    pathToFileURL(packageContent(AZION_UI, 'src/utils/lib/generative-validate.js')).href
  ).then((module: { validateGenerativeTree: Validate }) => module.validateGenerativeTree)
  return validator
}

export const readGenerativeCatalog = oncePerBuild((): GenerativeCatalog | null => {
  const file = packageContent(AZION_UI, 'catalog/generative.json')
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as GenerativeCatalog) : null
})

const pascal = (kebab: string) =>
  kebab.replace(/(^|-)([a-z0-9])/g, (_match, _dash, letter: string) => letter.toUpperCase())

const camel = (kebab: string) =>
  kebab.replace(/-([a-z0-9])/g, (_match, letter: string) => letter.toUpperCase())

const snake = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')

function importedComponents(script: string): Map<string, string> | null {
  const bindings = new Map<string, string>()
  for (const [, binding = '', subpath = ''] of script.matchAll(IMPORT))
    bindings.set(binding, pascal(subpath))
  const rest = script.replace(IMPORT, '').trim()
  return rest ? null : bindings
}

function toNodes(
  nodes: TemplateNode[],
  bindings: Map<string, string>,
  catalog: GenerativeCatalog
): GenerativeNode[] | null {
  const out: GenerativeNode[] = []
  for (const node of nodes) {
    if (node.type === COMMENT) continue
    if (node.type === TEXT) {
      if (node.content?.trim()) return null
      continue
    }
    if (node.type !== ELEMENT || !node.tag) return null
    const attributes = node.props ?? []
    if (node.tagType !== COMPONENT) {
      if (!WRAPPERS.has(node.tag)) return null
      if (
        attributes.some((attribute) => attribute.type !== ATTRIBUTE || attribute.name !== 'class')
      )
        return null
      const inner = toNodes(node.children ?? [], bindings, catalog)
      if (!inner) return null
      out.push(...inner)
      continue
    }
    const component = bindings.get(node.tag)
    const entry = component ? catalog.components[component] : undefined
    if (!component || !entry) return null
    if ((node.children ?? []).some((child) => child.type !== COMMENT)) return null
    const props: Record<string, string | boolean> = {}
    for (const attribute of attributes) {
      if (attribute.type !== ATTRIBUTE) return null
      props[camel(attribute.name)] = attribute.value ? attribute.value.content : true
    }
    const label = typeof props.label === 'string' ? props.label : component
    out.push({
      component,
      ...(Object.keys(props).length ? { props } : {}),
      ...(entry.actionable ? { action: { name: snake(label) } } : {})
    })
  }
  return out
}

export async function exampleTree(dir: string, file: string): Promise<GenerativeNode[] | null> {
  const catalog = readGenerativeCatalog()
  const path = packageContent(AZION_UI, join('examples', dir, file))
  if (!catalog || !existsSync(path)) return null
  const { descriptor, errors } = parse(readFileSync(path, 'utf8'), { filename: path })
  if (errors.length || descriptor.script || !descriptor.template?.ast) return null
  const bindings = importedComponents(descriptor.scriptSetup?.content ?? '')
  if (!bindings?.size) return null
  const tree = toNodes(descriptor.template.ast.children as TemplateNode[], bindings, catalog)
  if (!tree?.length) return null
  const validate = await generativeValidator()
  return validate(tree, catalog).length ? null : tree
}

export function generativeEntry(
  name: string
): { props: string[]; required: string[]; actionable: boolean } | null {
  const entry = readGenerativeCatalog()?.components[pascal(name)]
  if (!entry) return null
  const schema = entry.props as { properties?: Record<string, unknown>; required?: string[] }
  return {
    props: Object.keys(schema.properties ?? {}),
    required: schema.required ?? [],
    actionable: Boolean(entry.actionable)
  }
}
