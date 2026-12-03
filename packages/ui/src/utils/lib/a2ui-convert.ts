import { safeHref } from '../safe-href'
import { A2UI_AZION_CATALOG_ID, a2uiComponentMap } from './a2ui-map'
import {
  type A2uiSurfaceState,
  assembleA2uiSurface,
  pointerTokens,
  readPointer
} from './a2ui-surface'
import type { A2uiComponent, A2uiInput, A2uiMapping, A2uiOptions } from './a2ui-types'
import type {
  GenerativeAction,
  GenerativeCatalog,
  GenerativeCatalogEntry,
  GenerativeIssue,
  GenerativeNode,
  GenerativeTree
} from './generative-types'

/** What `fromA2ui` returns: the tree to draw and every part it could not map. */
export interface A2uiConversion {
  /** The generated view. */
  tree: GenerativeTree
  /** What was left out, and why; a path such as `components.submit_button.action` names the A2UI part. */
  issues: GenerativeIssue[]
}

type Piece = GenerativeNode | string

interface Scope {
  pointer: string[]
  keySuffix: string
}

interface Context {
  surface: A2uiSurfaceState
  catalog?: GenerativeCatalog
  azionCatalogId: string
  maxDepth: number
  maxNodes: number
  nodes: number
  capped: boolean
  issues: GenerativeIssue[]
  unknownCatalogs: Set<string>
}

interface ConvertedAction {
  action?: GenerativeAction
  href?: string
}

const ROOT_SCOPE: Scope = { pointer: [], keySuffix: '' }
const STRUCTURAL = new Set(['id', 'component', 'children', 'child', 'action'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toText(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return JSON.stringify(value)
}

function plainText(markdown: string): string {
  return markdown
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/\*([^*\s][^*]*)\*/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
}

function pathTokens(path: string, scope: Scope): string[] {
  return path.startsWith('/')
    ? pointerTokens(path)
    : [...scope.pointer, ...pointerTokens(`/${path}`)]
}

function readPath(ctx: Context, path: string, scope: Scope, where: string): unknown {
  const value = readPointer(ctx.surface.dataModel, pathTokens(path, scope))
  if (value === undefined) ctx.issues.push({ path: where, message: `No value at ${path} yet.` })
  return value
}

function interpolate(ctx: Context, template: string, scope: Scope, where: string): string {
  let out = ''
  let index = 0
  while (index < template.length) {
    if (template.startsWith('\\${', index)) {
      out += '${'
      index += 3
      continue
    }
    if (!template.startsWith('${', index)) {
      out += template[index]
      index += 1
      continue
    }
    let depth = 1
    let end = index + 2
    while (end < template.length && depth > 0) {
      if (template.startsWith('${', end)) {
        depth += 1
        end += 1
      } else if (template[end] === '}') depth -= 1
      end += 1
    }
    if (depth > 0) {
      out += template.slice(index)
      break
    }
    const expression = template.slice(index + 2, end - 1).trim()
    if (expression.includes('(') || expression.includes('${')) {
      ctx.issues.push({ path: where, message: `formatString function ${expression} is not run.` })
    } else {
      out += toText(readPath(ctx, expression, scope, where))
    }
    index = end
  }
  return out
}

function resolveValue(ctx: Context, value: unknown, scope: Scope, where: string): unknown {
  if (Array.isArray(value)) return value.map((item) => resolveValue(ctx, item, scope, where))
  if (!isRecord(value)) return value
  if (typeof value['@path'] === 'string') return readPath(ctx, value['@path'], scope, where)
  if (typeof value['@call'] === 'string') {
    const args = isRecord(value['args']) ? value['args'] : {}
    if (value['@call'] === 'formatString') {
      const template = resolveValue(ctx, args['value'], scope, where)
      return typeof template === 'string' ? interpolate(ctx, template, scope, where) : undefined
    }
    ctx.issues.push({ path: where, message: `Function ${value['@call']} is not run.` })
    return undefined
  }
  const out: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value)) {
    const resolved = resolveValue(ctx, item, scope, `${where}.${key}`)
    if (resolved !== undefined) out[key] = resolved
  }
  return out
}

function convertAction(
  ctx: Context,
  action: unknown,
  scope: Scope,
  where: string
): ConvertedAction | undefined {
  const event = isRecord(action) ? action['event'] : undefined
  if (isRecord(event) && typeof event['name'] === 'string' && event['name']) {
    const context = isRecord(event['context'])
      ? (resolveValue(ctx, event['context'], scope, `${where}.event.context`) as Record<
          string,
          unknown
        >)
      : {}
    return {
      action: Object.keys(context).length
        ? { name: event['name'], args: context }
        : { name: event['name'] }
    }
  }
  const call = isRecord(action) ? action['functionCall'] : undefined
  if (isRecord(call) && call['@call'] === 'openUrl') {
    const args = isRecord(call['args']) ? call['args'] : {}
    const href = safeHref(toText(resolveValue(ctx, args['url'], scope, `${where}.functionCall`)))
    if (href) return { href }
    ctx.issues.push({ path: where, message: 'openUrl has no safe link; the control is left out.' })
    return undefined
  }
  ctx.issues.push({
    path: where,
    message: isRecord(call)
      ? `Local function ${String(call['@call'])} is not run; the control is left out.`
      : 'The control has no event action; it is left out.'
  })
  return undefined
}

function entryOf(ctx: Context, name: string): GenerativeCatalogEntry | undefined {
  return ctx.catalog?.components[name]
}

function pickTarget(
  ctx: Context,
  targets: string[] = [],
  requiresCatalog = false
): string | undefined {
  if (ctx.catalog) return targets.find((name) => entryOf(ctx, name))
  return requiresCatalog ? undefined : targets[0]
}

function textOf(pieces: Piece[]): string {
  return pieces
    .map((piece) => (typeof piece === 'string' ? piece : textOf(piece.children ?? [])))
    .filter(Boolean)
    .join(' ')
}

function place(ctx: Context, pieces: Piece[], parent: string | undefined, where: string): Piece[] {
  const entry = parent ? entryOf(ctx, parent) : undefined
  const keepsText = parent !== undefined && (!ctx.catalog || entry?.children === 'text')
  const textTarget = pickTarget(ctx, a2uiComponentMap['Text']?.targets)
  const children = entry?.children
  const takesTextTarget =
    textTarget !== undefined &&
    (!children || (typeof children === 'object' && children.components.includes(textTarget)))
  return pieces.flatMap((piece): Piece[] => {
    if (typeof piece !== 'string' || keepsText) return [piece]
    if (textTarget && takesTextTarget) return [{ component: textTarget, children: [piece] }]
    ctx.issues.push({
      path: where,
      message: `Text has no place in ${parent ?? 'the view'}; it is left out.`
    })
    return []
  })
}

function childrenOf(
  ctx: Context,
  component: A2uiComponent,
  slots: string[],
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[] {
  const inner = new Set(ancestors).add(component.id)
  const where = `components.${component.id}`
  return slots.flatMap((slot) => {
    const value = component[slot]
    if (typeof value === 'string') return build(ctx, value, scope, depth + 1, inner)
    if (Array.isArray(value)) {
      return value.flatMap((id) =>
        typeof id === 'string' ? build(ctx, id, scope, depth + 1, inner) : []
      )
    }
    if (
      isRecord(value) &&
      typeof value['componentId'] === 'string' &&
      typeof value['path'] === 'string'
    ) {
      const tokens = pathTokens(value['path'], scope)
      const items = readPointer(ctx.surface.dataModel, tokens)
      if (!Array.isArray(items)) {
        ctx.issues.push({ path: `${where}.${slot}`, message: `No list at ${value['path']} yet.` })
        return []
      }
      const template = value['componentId']
      return items.flatMap((_, index) =>
        build(
          ctx,
          template,
          { pointer: [...tokens, String(index)], keySuffix: `${scope.keySuffix}/${index}` },
          depth + 1,
          inner
        )
      )
    }
    return []
  })
}

function nodeOf(
  component: string,
  key: string,
  props: Record<string, unknown>,
  children?: Piece[]
): GenerativeNode {
  const node: GenerativeNode = { component, key }
  if (Object.keys(props).length) node.props = props
  if (children?.length) node.children = children
  return node
}

function mappedProps(
  ctx: Context,
  component: A2uiComponent,
  mapping: A2uiMapping,
  scope: Scope
): Record<string, unknown> | undefined {
  const props: Record<string, unknown> = { ...mapping.fixedProps }
  for (const [from, to] of Object.entries(mapping.props ?? {})) {
    if (component[from] === undefined) continue
    const where = `components.${component.id}.${from}`
    const value = resolveValue(ctx, component[from], scope, where)
    if (value === undefined) continue
    if (mapping.links?.includes(from)) {
      const href = safeHref(toText(value))
      if (!href) {
        ctx.issues.push({ path: where, message: 'The link is not safe; the part is left out.' })
        return undefined
      }
      props[to] = href
      continue
    }
    const values = mapping.values?.[from]
    if (!values) props[to] = value
    else if (typeof value === 'string' && values[value]) props[to] = values[value]
  }
  return props
}

function buildMapped(
  ctx: Context,
  component: A2uiComponent,
  mapping: A2uiMapping,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[] {
  const where = `components.${component.id}`
  const key = component.id + scope.keySuffix
  if (mapping.kind === 'unsupported') {
    ctx.issues.push({
      path: where,
      message: `${component.component} is not drawn in a generated view: ${mapping.reason ?? 'no match'}.`
    })
    return []
  }
  if (mapping.kind === 'text') {
    const text = toText(resolveValue(ctx, component['text'], scope, `${where}.text`))
    const heading = /^\s{0,3}(#{1,6})\s+([^\n]+)$/.exec(text)
    const headingTarget = ctx.catalog ? pickTarget(ctx, mapping.headings) : undefined
    if (heading && headingTarget) {
      return [nodeOf(headingTarget, key, { level: heading[1].length }, [plainText(heading[2])])]
    }
    const plain = plainText(text)
    return plain ? [plain] : []
  }
  const children = mapping.childSlots
    ? childrenOf(ctx, component, mapping.childSlots, scope, depth, ancestors)
    : []
  const target = pickTarget(ctx, mapping.targets, mapping.requiresCatalog)
  if (!target) {
    if (mapping.kind === 'layout') return children
    ctx.issues.push({
      path: where,
      message: mapping.childSlots
        ? `No Azion UI component for ${component.component}; its children are kept in order.`
        : `No Azion UI component for ${component.component}; it is left out.`
    })
    return children
  }
  const props = mappedProps(ctx, component, mapping, scope)
  if (!props) return []
  if (mapping.labelSlot) {
    const label = textOf(childrenOf(ctx, component, [mapping.labelSlot], scope, depth, ancestors))
    if (label) props['label'] = label
    else
      ctx.issues.push({
        path: `${where}.${mapping.labelSlot}`,
        message: 'The control has no label.'
      })
  }
  let action: GenerativeAction | undefined
  if (mapping.actionable) {
    const converted = convertAction(ctx, component['action'], scope, `${where}.action`)
    if (!converted) return []
    action = converted.action
    if (converted.href) props['href'] = converted.href
  }
  const node = nodeOf(target, key, props, place(ctx, children, target, where))
  if (action) node.action = action
  return [node]
}

function buildDirect(
  ctx: Context,
  component: A2uiComponent,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[] {
  const name = component.component
  const where = `components.${component.id}`
  const entry = entryOf(ctx, name)
  if (ctx.catalog && !entry) {
    ctx.issues.push({ path: where, message: `${name} is not in the generative catalog.` })
    return []
  }
  const schema = entry && isRecord(entry.props['properties']) ? entry.props['properties'] : {}
  const textMode = entry ? entry.children === 'text' && !('text' in schema) : false
  const props: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(component)) {
    if (STRUCTURAL.has(key) || key.startsWith('@') || (textMode && key === 'text')) continue
    const resolved = resolveValue(ctx, value, scope, `${where}.${key}`)
    if (resolved !== undefined) props[key] = resolved
  }
  let action: GenerativeAction | undefined
  if (component['action'] !== undefined) {
    const converted = convertAction(ctx, component['action'], scope, `${where}.action`)
    if (!converted) return []
    action = converted.action
    if (converted.href) props['href'] = converted.href
  }
  const text = textMode ? toText(resolveValue(ctx, component['text'], scope, `${where}.text`)) : ''
  const children = textMode
    ? [text].filter(Boolean)
    : place(
        ctx,
        childrenOf(ctx, component, ['child', 'children'], scope, depth, ancestors),
        name,
        where
      )
  const node = nodeOf(name, component.id + scope.keySuffix, props, children)
  if (action) node.action = action
  return [node]
}

function isBasicCatalog(catalogId: string | undefined): boolean {
  return catalogId === undefined || /^https:\/\/a2ui\.org\/.*basic/.test(catalogId)
}

function build(
  ctx: Context,
  id: string,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[] {
  const where = `components.${id}`
  if (ctx.capped) return []
  if (ancestors.has(id)) {
    ctx.issues.push({ path: where, message: `${id} contains itself; the loop is cut.` })
    return []
  }
  if (depth > ctx.maxDepth) {
    ctx.issues.push({ path: where, message: `Deeper than ${ctx.maxDepth} levels; left out.` })
    return []
  }
  const component = ctx.surface.components.get(id)
  if (!component) {
    ctx.issues.push({ path: where, message: `No component with id ${id} yet.` })
    return []
  }
  ctx.nodes += 1
  if (ctx.nodes > ctx.maxNodes) {
    ctx.capped = true
    ctx.issues.push({
      path: where,
      message: `More than ${ctx.maxNodes} components; the rest is left out.`
    })
    return []
  }
  const catalogId =
    typeof component['@catalogId'] === 'string' ? component['@catalogId'] : ctx.surface.catalogId
  if (catalogId === ctx.azionCatalogId) return buildDirect(ctx, component, scope, depth, ancestors)
  if (!isBasicCatalog(catalogId) && catalogId && !ctx.unknownCatalogs.has(catalogId)) {
    ctx.unknownCatalogs.add(catalogId)
    ctx.issues.push({
      path: where,
      message: `Catalog ${catalogId} is not known; components are read by their basic-catalog names.`
    })
  }
  const mapping = a2uiComponentMap[component.component]
  if (!mapping) {
    ctx.issues.push({
      path: where,
      message: `${component.component} is not an A2UI basic component.`
    })
    return []
  }
  return buildMapped(ctx, component, mapping, scope, depth, ancestors)
}

export function fromA2ui(input: A2uiInput, options: A2uiOptions = {}): A2uiConversion {
  const issues: GenerativeIssue[] = []
  const surface = assembleA2uiSurface(input, options.surfaceId, issues)
  if (!surface) return { tree: [], issues }
  if (!surface.components.has('root')) {
    issues.push({ path: 'components.root', message: 'No component with id root yet.' })
    return { tree: [], issues }
  }
  const ctx: Context = {
    surface,
    catalog: options.catalog,
    azionCatalogId: options.catalogId ?? A2UI_AZION_CATALOG_ID,
    maxDepth: options.maxDepth ?? 12,
    maxNodes: options.maxNodes ?? 400,
    nodes: 0,
    capped: false,
    issues,
    unknownCatalogs: new Set()
  }
  const pieces = build(ctx, 'root', ROOT_SCOPE, 1, new Set())
  const tree = place(ctx, pieces, undefined, 'components.root').filter(
    (piece): piece is GenerativeNode => typeof piece !== 'string'
  )
  return { tree, issues }
}
