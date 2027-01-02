import { A2UI_AZION_CATALOG_ID, a2uiComponentMap } from './a2ui-map'
import {
  directProps,
  entryOf,
  mappedProps,
  mappedText,
  missingTarget,
  nodeOf,
  pickTarget,
  type Piece,
  place,
  takesText,
  textOf,
  withAction
} from './a2ui-nodes'
import {
  type Context,
  convertAction,
  isRecord,
  pathTokens,
  resolveValue,
  type Scope,
  toText
} from './a2ui-resolve'
import { assembleA2uiSurface, readPointer } from './a2ui-surface'
import type { A2uiComponent, A2uiInput, A2uiMapping, A2uiOptions } from './a2ui-types'
import type {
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

const ROOT_SCOPE: Scope = { pointer: [], keySuffix: '' }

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

function addLabel(
  ctx: Context,
  props: Record<string, unknown>,
  component: A2uiComponent,
  slot: string,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): void {
  const label = textOf(childrenOf(ctx, component, [slot], scope, depth, ancestors))
  if (label) props['label'] = label
  else {
    ctx.issues.push({
      path: `components.${component.id}.${slot}`,
      message: 'The control has no label.'
    })
  }
}

const BENTO_MAX = 4

const CARD_GRID_MAX = 5

function childGroups(
  ctx: Context,
  component: A2uiComponent,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[][] {
  const inner = new Set(ancestors).add(component.id)
  const ids = component['children']
  const groups = Array.isArray(ids)
    ? ids.flatMap((id) => (typeof id === 'string' ? [build(ctx, id, scope, depth + 1, inner)] : []))
    : [childrenOf(ctx, component, ['children'], scope, depth, ancestors)]
  return groups.filter((group) => group.length)
}

function buildGrid(
  ctx: Context,
  component: A2uiComponent,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[] {
  const groups = childGroups(ctx, component, scope, depth, ancestors)
  const drawn = groups.filter((group) => group.some((piece) => typeof piece !== 'string'))
  if (drawn.length < 2) return groups.flat()
  const bento = groups.length <= BENTO_MAX && pickTarget(ctx, ['BentoGrid']) === 'BentoGrid'
  const grid = bento ? 'BentoGrid' : pickTarget(ctx, ['CardGrid'])
  const cell = bento ? 'BentoGridCell' : 'CardGridCell'
  if (!grid || (ctx.catalog && !entryOf(ctx, cell))) return groups.flat()
  const key = component.id + scope.keySuffix
  const where = `components.${component.id}`
  const cellProps = bento ? { variant: 'none', padded: false } : { variant: 'none' }
  const cells = groups.map((group, index) =>
    nodeOf(cell, `${key}/${index}`, cellProps, place(ctx, group, cell, where))
  )
  const props = bento
    ? { columns: Math.max(2, groups.length), mobileColumns: 1 }
    : { variant: 'frame', columns: Math.min(CARD_GRID_MAX, groups.length), mobileColumns: 1 }
  return [nodeOf(grid, key, props, cells)]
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
  if (mapping.kind === 'unsupported') {
    ctx.issues.push({
      path: where,
      message: `${component.component} is not drawn in a generated view: ${mapping.reason ?? 'no match'}.`
    })
    return []
  }
  if (mapping.kind === 'text') return mappedText(ctx, component, scope, where)
  if (mapping.grid) return buildGrid(ctx, component, scope, depth, ancestors)
  const children = mapping.childSlots
    ? childrenOf(ctx, component, mapping.childSlots, scope, depth, ancestors)
    : []
  const target = pickTarget(ctx, mapping.targets)
  if (!target) return missingTarget(ctx, component, mapping, children, where)
  const props = mappedProps(ctx, component, mapping, scope)
  if (mapping.labelSlot) {
    addLabel(ctx, props, component, mapping.labelSlot, scope, depth, ancestors)
  }
  const action = mapping.actionable
    ? convertAction(ctx, component['action'], scope, `${where}.action`)
    : undefined
  if (mapping.actionable && !action) return []
  const key = component.id + scope.keySuffix
  return withAction(nodeOf(target, key, props, place(ctx, children, target, where)), action)
}

function directChildren(
  ctx: Context,
  component: A2uiComponent,
  entry: GenerativeCatalogEntry | undefined,
  textMode: boolean,
  scope: Scope,
  depth: number,
  ancestors: Set<string>
): Piece[] {
  const where = `components.${component.id}`
  const text = textMode ? toText(resolveValue(ctx, component['text'], scope, `${where}.text`)) : ''
  const nested =
    entry?.children === 'text'
      ? []
      : place(
          ctx,
          childrenOf(ctx, component, ['child', 'children'], scope, depth, ancestors),
          component.component,
          where
        )
  return text ? [text, ...nested] : nested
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
  const textMode = takesText(entry) && !('text' in schema)
  const props = directProps(ctx, component, textMode, scope, where)
  const hasAction = component['action'] !== undefined
  const action = hasAction
    ? convertAction(ctx, component['action'], scope, `${where}.action`)
    : undefined
  if (hasAction && !action) return []
  const children = directChildren(ctx, component, entry, textMode, scope, depth, ancestors)
  return withAction(nodeOf(name, component.id + scope.keySuffix, props, children), action)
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
