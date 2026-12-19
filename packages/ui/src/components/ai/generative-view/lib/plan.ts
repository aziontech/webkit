import {
  GENERATIVE_LIMITS,
  type GenerativeCatalog,
  type GenerativeIssue,
  type GenerativeNode,
  generativeNodeState
} from '../../../../utils/generative'
import { generativeViewSources, guardGenerativeProps } from './guard'
import { generativeViewActivation } from './loaders'

export type GenerativeViewNoticeReason = 'invalid' | 'unknown'

export interface GenerativeViewTextItem {
  kind: 'text'
  id: string
  text: string
}

export interface GenerativeViewComponentItem {
  kind: 'component'
  id: string
  name: string
  props: Record<string, unknown>
  children: GenerativeViewItem[]
  node: GenerativeNode
  listener: string
  /** Media URLs the props would fetch on render; the node is held until the reader loads them. */
  sources: string[]
}

export interface GenerativeViewPendingItem {
  kind: 'pending'
  id: string
  name: string
}

export interface GenerativeViewNoticeItem {
  kind: 'notice'
  id: string
  name: string
  reason: GenerativeViewNoticeReason
  prop: string
  issue: string
}

export type GenerativeViewItem =
  | GenerativeViewTextItem
  | GenerativeViewComponentItem
  | GenerativeViewPendingItem
  | GenerativeViewNoticeItem

export type GenerativeViewPlanResult = 'ready' | 'empty' | 'tooLarge'

export interface GenerativeViewPlan {
  result: GenerativeViewPlanResult
  items: GenerativeViewItem[]
}

const NAME_LENGTH = 64

const ISSUE_LENGTH = 300

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isNode = (value: unknown): value is GenerativeNode => isObject(value)

const nameOf = (node: unknown): string =>
  isObject(node) && typeof node['component'] === 'string'
    ? node['component'].slice(0, NAME_LENGTH)
    : ''

function propOf(path: string): string {
  if (!/^props[.[]/.test(path)) return ''
  const segments = [...path.slice(5).matchAll(/\.([A-Za-z_$][\w$]*)|\[("(?:[^"\\]|\\.)*")\]/g)]
  const last = segments.at(-1)
  if (!last) return ''
  if (last[1]) return last[1].slice(0, NAME_LENGTH)
  try {
    const parsed: unknown = JSON.parse(last[2] ?? '""')
    return typeof parsed === 'string' ? parsed.slice(0, NAME_LENGTH) : ''
  } catch {
    return ''
  }
}

function issueText(issue: GenerativeIssue | undefined): string {
  if (!issue) return ''
  const message = issue.message.startsWith('unknown component')
    ? 'unknown component'
    : issue.message.startsWith('repeats')
      ? 'repeats a sibling key'
      : issue.message
  return `${issue.path ? `${issue.path} ` : ''}${message}`.slice(0, ISSUE_LENGTH)
}

function measure(nodes: unknown[], depth: number, count: { nodes: number; depth: number }): void {
  for (const node of nodes) {
    if (!isObject(node)) continue
    count.nodes += 1
    count.depth = Math.max(count.depth, depth)
    if (count.nodes > GENERATIVE_LIMITS.nodes || count.depth > GENERATIVE_LIMITS.depth) return
    const children = node['children']
    if (Array.isArray(children)) measure(children, depth + 1, count)
  }
}

function isTooLarge(tree: unknown[]): boolean {
  const count = { nodes: 0, depth: 0 }
  measure(tree, 1, count)
  return count.nodes > GENERATIVE_LIMITS.nodes || count.depth > GENERATIVE_LIMITS.depth
}

function lastNode(nodes: unknown[]): unknown {
  for (let index = nodes.length - 1; index >= 0; index -= 1) {
    const node = nodes[index]
    if (!isObject(node)) continue
    const children = node['children']
    const inner = Array.isArray(children) ? lastNode(children) : null
    return inner ?? node
  }
  return null
}

function siblingIds(nodes: unknown[]): string[] {
  const counts = new Map<string, number>()
  for (const node of nodes) {
    if (isObject(node) && typeof node['key'] === 'string') {
      counts.set(node['key'], (counts.get(node['key']) ?? 0) + 1)
    }
  }
  return nodes.map((node, index) =>
    isObject(node) && typeof node['key'] === 'string' && counts.get(node['key']) === 1
      ? `k:${node['key']}`
      : `i:${index}`
  )
}

interface PlanContext {
  catalog: GenerativeCatalog
  streaming: boolean
  last: unknown
}

function notice(id: string, node: unknown, catalog: GenerativeCatalog, issues: GenerativeIssue[]) {
  const name = nameOf(node)
  const known =
    isObject(node) &&
    typeof node['component'] === 'string' &&
    Object.prototype.hasOwnProperty.call(catalog.components, node['component'])
  const unknown = isObject(node) && typeof node['component'] === 'string' && !known
  const first = issues[0]
  const item: GenerativeViewNoticeItem = {
    kind: 'notice',
    id,
    name,
    reason: unknown ? 'unknown' : 'invalid',
    prop: first ? propOf(first.path) : '',
    issue: issueText(first)
  }
  return item
}

function componentItem(node: GenerativeNode, id: string, context: PlanContext): GenerativeViewItem {
  const props = node.props ?? {}
  const guarded = guardGenerativeProps(props)
  if (guarded.length) return notice(id, node, context.catalog, guarded)
  const children = node.children ?? []
  const ids = siblingIds(children)
  const actionable = Boolean(node.action && context.catalog.components[node.component]?.actionable)
  return {
    kind: 'component',
    id,
    name: node.component,
    props,
    node,
    listener: actionable ? (generativeViewActivation[node.component] ?? '') : '',
    sources: generativeViewSources(props),
    children: children.map((child, index) => {
      const childId = ids[index] ?? `i:${index}`
      return typeof child === 'string'
        ? { kind: 'text', id: childId, text: child }
        : planNode(child, childId, context)
    })
  }
}

function planNode(node: unknown, id: string, context: PlanContext): GenerativeViewItem {
  if (typeof node === 'string') {
    return notice(id, node, context.catalog, [{ path: '', message: 'must be a node, not text' }])
  }
  const { state, issues } = generativeNodeState(node, context.catalog, context.streaming)
  const cutOff = context.streaming && node === context.last && state !== 'valid'
  if (state === 'pending' || cutOff) return { kind: 'pending', id, name: nameOf(node) }
  if (state === 'invalid' || !isNode(node)) return notice(id, node, context.catalog, issues)
  return componentItem(node, id, context)
}

function planGenerativeTree(
  tree: unknown,
  catalog: GenerativeCatalog,
  streaming: boolean
): GenerativeViewPlan {
  const nodes = Array.isArray(tree) ? tree : []
  if (!nodes.length) {
    return streaming
      ? { result: 'ready', items: [{ kind: 'pending', id: 'i:0', name: '' }] }
      : { result: 'empty', items: [] }
  }
  if (isTooLarge(nodes)) return { result: 'tooLarge', items: [] }
  const ids = siblingIds(nodes)
  const context: PlanContext = { catalog, streaming, last: streaming ? lastNode(nodes) : null }
  return {
    result: 'ready',
    items: nodes.map((node, index) => planNode(node, ids[index] ?? `i:${index}`, context))
  }
}

const EMPTY: GenerativeViewPlan = { result: 'empty', items: [] }

function pendingGenerativeTree(tree: unknown): GenerativeViewPlan {
  const nodes = Array.isArray(tree) && tree.length ? tree : [null]
  const ids = siblingIds(nodes)
  return {
    result: 'ready',
    items: nodes.map((node, index) => ({
      kind: 'pending',
      id: ids[index] ?? `i:${index}`,
      name: nameOf(node)
    }))
  }
}

export function planGenerativeView(
  tree: unknown,
  catalog: GenerativeCatalog | null,
  streaming: boolean,
  catalogFailed: boolean
): GenerativeViewPlan {
  if (catalog) return planGenerativeTree(tree, catalog, streaming)
  const empty = !Array.isArray(tree) || tree.length === 0
  return catalogFailed || (empty && !streaming) ? EMPTY : pendingGenerativeTree(tree)
}
