import type {
  FlowDiagramEdgeData,
  FlowDiagramGroupData,
  FlowDiagramNodeData,
  FlowDiagramSeverity
} from '../types'
import { rankColumns } from './rank'

export interface MapLane {
  kind: 'lane'
  id: string
}

export interface MapLeaf {
  kind: 'node'
  id: string
  node: FlowDiagramNodeData
  azion: boolean
}

export interface MapFrame {
  kind: 'group'
  id: string
  group: FlowDiagramGroupData
  open: boolean
  total: number
  severity: FlowDiagramSeverity | null
  status: string
  columns: MapItem[][]
}

export type MapItem = MapLane | MapLeaf | MapFrame

export interface MapEdge extends FlowDiagramEdgeData {
  key: string
  lanes: string[]
}

export interface MapTree {
  parents: Map<string, string>
  shown: (id: string) => string
  columns: MapItem[][]
  edges: MapEdge[]
}

const WEIGHT: Record<FlowDiagramSeverity, number> = {
  neutral: 0,
  success: 1,
  info: 2,
  warning: 3,
  danger: 4
}

const worst = (
  a: FlowDiagramSeverity | undefined,
  b: FlowDiagramSeverity | undefined
): FlowDiagramSeverity | undefined => {
  if (!a || !b) return a ?? b
  return WEIGHT[b] > WEIGHT[a] ? b : a
}

type Parents = Map<string, string>

interface Link {
  from: string
  to: string
}

const forward = (links: Link[]): Link[] => {
  const state = new Map<string, 'open' | 'done'>()
  const kept: Link[] = []
  const visit = (id: string): void => {
    state.set(id, 'open')
    for (const link of links) {
      if (link.from !== id) continue
      const seen = state.get(link.to)
      if (seen === 'open') continue
      kept.push(link)
      if (!seen) visit(link.to)
    }
    state.set(id, 'done')
  }
  for (const { from } of links) if (!state.has(from)) visit(from)
  return kept
}

const chainOf = (id: string, parents: Parents): string[] => {
  const chain = [id]
  let next = parents.get(id)
  while (next && !chain.includes(next)) {
    chain.push(next)
    next = parents.get(next)
  }
  return chain
}

const shownIn =
  (parents: Parents, isOpen: (id: string) => boolean) =>
  (id: string): string => {
    const closed = chainOf(id, parents)
      .slice(1)
      .filter((group) => !isOpen(group))
    return closed[closed.length - 1] ?? id
  }

const mergeEdge = (same: MapEdge | undefined, edge: MapEdge): MapEdge =>
  same
    ? {
        ...edge,
        label: same.label || edge.label,
        step: same.step ?? edge.step,
        dashed: Boolean(same.dashed && edge.dashed),
        severity: worst(same.severity, edge.severity)
      }
    : edge

const visibleEdges = (
  edges: FlowDiagramEdgeData[],
  parents: Parents,
  known: Set<string>,
  shown: (id: string) => string
): MapEdge[] => {
  const byKey = new Map<string, MapEdge>()
  for (const edge of edges) {
    if (!known.has(edge.from) || !known.has(edge.to)) continue
    const from = shown(edge.from)
    const to = shown(edge.to)
    if (chainOf(from, parents).includes(to) || chainOf(to, parents).includes(from)) continue
    const key = `${from}>${to}`
    byKey.set(key, mergeEdge(byKey.get(key), { ...edge, key, from, to, lanes: [] }))
  }
  return [...byKey.values()]
}

interface InnerEdge {
  edge: MapEdge
  from: string | undefined
  to: string | undefined
}

const addLanes = (columns: MapItem[][], inner: InnerEdge[], container: string): void => {
  const column = new Map<string, number>()
  columns.forEach((items, index) => items.forEach((item) => column.set(item.id, index)))
  for (const { edge, from, to } of inner) {
    const start = from ? (column.get(from) ?? 0) : -1
    const end = to ? (column.get(to) ?? 0) : columns.length
    for (let index = start + 1; index < end; index += 1) {
      const id = `lane:${container}:${index}:${edge.to}`
      edge.lanes.push(id)
      if (columns[index].some((item) => item.id === id)) continue
      columns[index].push({ kind: 'lane', id })
    }
  }
}

const sortColumns = (columns: MapItem[][], inner: InnerEdge[]): MapItem[][] => {
  const place = new Map<string, number>()
  return columns.map((items, index) => {
    const weigh = (item: MapItem, position: number): number => {
      const own = (position + 0.5) / items.length
      if (index === 0) return own
      const before = inner
        .filter(({ edge, to }) =>
          item.kind === 'lane' ? edge.lanes.includes(item.id) : to === item.id
        )
        .map(({ from }) => (from ? place.get(from) : undefined))
        .filter((value): value is number => value !== undefined)
      if (!before.length) return own
      return before.reduce((sum, value) => sum + value, 0) / before.length
    }
    const sorted = items
      .map((item, position) => ({ item, weight: weigh(item, position) }))
      .sort((a, b) => a.weight - b.weight)
      .map(({ item }) => item)
    sorted.forEach((item, position) => place.set(item.id, (position + 0.5) / sorted.length))
    return sorted
  })
}

interface TreeContext {
  nodes: FlowDiagramNodeData[]
  groups: FlowDiagramGroupData[]
  parents: Parents
  shown: MapEdge[]
  isOpen: (id: string) => boolean
}

const childOf = (ctx: TreeContext, id: string, container: string | undefined) =>
  chainOf(id, ctx.parents).find((entry) => ctx.parents.get(entry) === container)

const inAzion = (ctx: TreeContext, id: string): boolean =>
  chainOf(id, ctx.parents).some((entry) =>
    ctx.groups.some((group) => group.id === entry && group.type === 'azion')
  )

const frameOf = (ctx: TreeContext, group: FlowDiagramGroupData): MapFrame => {
  const inside = ctx.nodes.filter((node) => chainOf(node.id, ctx.parents).includes(group.id))
  const severity = inside.reduce<FlowDiagramSeverity | undefined>(
    (value, node) => worst(value, node.severity),
    undefined
  )
  const open = ctx.isOpen(group.id)
  return {
    kind: 'group',
    id: group.id,
    group,
    open,
    total: inside.reduce((sum, node) => sum + (node.count ?? 1), 0),
    severity: severity ?? null,
    status: inside.find((node) => node.status && node.severity === severity)?.status ?? '',
    columns: open ? columnsOf(ctx, group.id) : []
  }
}

const rankItems = (items: MapItem[], links: Link[]): MapItem[][] => {
  if (!links.length) return [items]
  const byId = new Map(items.map((item) => [item.id, item]))
  return rankColumns(
    items.map(({ id }) => ({ id })),
    links
  ).map((column) =>
    column.flatMap(({ id }) => {
      const item = byId.get(id)
      return item ? [item] : []
    })
  )
}

function columnsOf(ctx: TreeContext, container: string | undefined): MapItem[][] {
  const inner = ctx.shown
    .map((edge) => ({
      edge,
      from: childOf(ctx, edge.from, container),
      to: childOf(ctx, edge.to, container)
    }))
    .filter(({ from, to }) => (from || to) && from !== to)
  const items = [
    ...ctx.groups
      .filter((group) => ctx.parents.get(group.id) === container)
      .map((group): MapItem => frameOf(ctx, group)),
    ...ctx.nodes
      .filter((node) => ctx.parents.get(node.id) === container)
      .map((node): MapItem => ({ kind: 'node', id: node.id, node, azion: inAzion(ctx, node.id) }))
  ]
  const links = forward(inner.flatMap(({ from, to }) => (from && to ? [{ from, to }] : [])))
  const columns = rankItems(items, links)
  addLanes(columns, inner, container ?? '')
  return sortColumns(columns, inner)
}

export const buildMapTree = (
  nodes: FlowDiagramNodeData[],
  groups: FlowDiagramGroupData[],
  edges: FlowDiagramEdgeData[],
  isOpen: (id: string) => boolean
): MapTree => {
  const groupIds = new Set(groups.map((group) => group.id))
  const parents: Parents = new Map()
  for (const entry of [...nodes, ...groups]) {
    if (!entry.group || !groupIds.has(entry.group)) continue
    if (chainOf(entry.group, parents).includes(entry.id)) continue
    parents.set(entry.id, entry.group)
  }
  const shownId = shownIn(parents, isOpen)
  const known = new Set([...nodes, ...groups].map((entry) => entry.id))
  const shown = visibleEdges(edges, parents, known, shownId)
  const columns = columnsOf({ nodes, groups, parents, shown, isOpen }, undefined)
  return { parents, shown: shownId, columns, edges: shown }
}

export const traceFrom = (tree: MapTree, start: string): Set<string> => {
  const id = tree.shown(start)
  const found = new Set<string>()
  const related = (a: string, b: string): boolean =>
    chainOf(a, tree.parents).includes(b) || chainOf(b, tree.parents).includes(a)
  const walk = (near: 'from' | 'to', far: 'from' | 'to'): void => {
    const seen = new Set([id])
    for (const current of seen) {
      found.add(current)
      for (const edge of tree.edges) {
        if (related(edge[near], current)) seen.add(edge[far])
      }
    }
  }
  walk('from', 'to')
  walk('to', 'from')
  return found
}

export const isTraced = (tree: MapTree, trace: Set<string>, id: string): boolean =>
  chainOf(id, tree.parents).some((entry) => trace.has(entry)) ||
  [...trace].some((entry) => chainOf(entry, tree.parents).includes(id))

export const stepEdgesOf = (
  nodes: FlowDiagramNodeData[],
  groups: FlowDiagramGroupData[],
  edges: FlowDiagramEdgeData[]
): FlowDiagramEdgeData[] => {
  if (edges.length || groups.length) return edges
  return nodes.slice(1).flatMap((node, index) => {
    const from = nodes[index]
    return from.terminal ? [] : [{ from: from.id, to: node.id }]
  })
}
