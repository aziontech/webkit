import { type Context, plainText, resolveValue, type Scope, toText } from './a2ui-resolve'
import type { A2uiComponent, A2uiMapping } from './a2ui-types'
import type { GenerativeAction, GenerativeCatalogEntry, GenerativeNode } from './generative-types'
import { GENERATIVE_TEXT } from './generative-validate.js'

export type Piece = GenerativeNode | string

const STRUCTURAL = new Set(['id', 'component', 'children', 'child', 'action'])

export function entryOf(ctx: Context, name: string): GenerativeCatalogEntry | undefined {
  return ctx.catalog?.components[name]
}

export function pickTarget(ctx: Context, targets: string[] = []): string | undefined {
  if (ctx.catalog) return targets.find((name) => entryOf(ctx, name))
  return targets[0]
}

export function takesText(entry: GenerativeCatalogEntry | undefined): boolean {
  const children = entry?.children
  return (
    children === 'text' ||
    (typeof children === 'object' && children.components.includes(GENERATIVE_TEXT))
  )
}

export function textOf(pieces: Piece[]): string {
  return pieces
    .map((piece) => (typeof piece === 'string' ? piece : textOf(piece.children ?? [])))
    .filter(Boolean)
    .join(' ')
}

export function place(
  ctx: Context,
  pieces: Piece[],
  parent: string | undefined,
  where: string
): Piece[] {
  const keepsText = parent !== undefined && (!ctx.catalog || takesText(entryOf(ctx, parent)))
  return pieces.flatMap((piece): Piece[] => {
    if (typeof piece !== 'string' || keepsText) return [piece]
    ctx.issues.push({
      path: where,
      message: `Text has no place in ${parent ?? 'the view'}; it is left out.`
    })
    return []
  })
}

export function nodeOf(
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

export function mappedProps(
  ctx: Context,
  component: A2uiComponent,
  mapping: A2uiMapping,
  scope: Scope
): Record<string, unknown> {
  const props: Record<string, unknown> = {}
  for (const [from, to] of Object.entries(mapping.props ?? {})) {
    if (component[from] === undefined) continue
    const where = `components.${component.id}.${from}`
    const value = resolveValue(ctx, component[from], scope, where)
    if (value === undefined) continue
    const values = mapping.values?.[from]
    if (!values) props[to] = value
    else if (typeof value === 'string' && values[value]) props[to] = values[value]
  }
  if (!mapping.itemOf) return props
  return Object.keys(props).length ? { [mapping.itemOf]: [props] } : {}
}

export function withAction(node: GenerativeNode, action: GenerativeAction | undefined): Piece[] {
  if (action) node.action = action
  return [node]
}

export function mappedText(
  ctx: Context,
  component: A2uiComponent,
  scope: Scope,
  where: string
): Piece[] {
  const plain = plainText(toText(resolveValue(ctx, component['text'], scope, `${where}.text`)))
  return plain ? [plain] : []
}

export function missingTarget(
  ctx: Context,
  component: A2uiComponent,
  mapping: A2uiMapping,
  children: Piece[],
  where: string
): Piece[] {
  if (mapping.kind === 'layout') return children
  ctx.issues.push({
    path: where,
    message: mapping.childSlots
      ? `No Azion UI component for ${component.component}; its children are kept in order.`
      : `No Azion UI component for ${component.component}; it is left out.`
  })
  return children
}

export function directProps(
  ctx: Context,
  component: A2uiComponent,
  textMode: boolean,
  scope: Scope,
  where: string
): Record<string, unknown> {
  const props: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(component)) {
    if (STRUCTURAL.has(key) || key.startsWith('@') || (textMode && key === 'text')) continue
    const resolved = resolveValue(ctx, value, scope, `${where}.${key}`)
    if (resolved !== undefined) props[key] = resolved
  }
  return props
}
