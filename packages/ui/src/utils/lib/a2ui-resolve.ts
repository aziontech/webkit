import { safeHref } from '../safe-href'
import { A2UI_OPEN_URL_ACTION } from './a2ui-map'
import { type A2uiSurfaceState, pointerTokens, readPointer } from './a2ui-surface'
import type { GenerativeAction, GenerativeCatalog, GenerativeIssue } from './generative-types'

export interface Scope {
  pointer: string[]
  keySuffix: string
}

export interface Context {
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

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function toText(value: unknown): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return JSON.stringify(value)
}

export function plainText(markdown: string): string {
  return markdown
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/\*([^*\s][^*]*)\*/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
}

export function pathTokens(path: string, scope: Scope): string[] {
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

export function resolveValue(ctx: Context, value: unknown, scope: Scope, where: string): unknown {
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

function eventAction(
  ctx: Context,
  event: Record<string, unknown>,
  name: string,
  scope: Scope,
  where: string
): GenerativeAction {
  const resolved = isRecord(event['context'])
    ? resolveValue(ctx, event['context'], scope, `${where}.event.context`)
    : undefined
  const context = isRecord(resolved) ? resolved : {}
  return Object.keys(context).length ? { name, args: context } : { name }
}

function openUrlAction(
  ctx: Context,
  call: Record<string, unknown>,
  scope: Scope,
  where: string
): GenerativeAction | undefined {
  const args = isRecord(call['args']) ? call['args'] : {}
  const href = safeHref(toText(resolveValue(ctx, args['url'], scope, `${where}.functionCall`)))
  if (href) return { name: A2UI_OPEN_URL_ACTION, args: { url: href } }
  ctx.issues.push({ path: where, message: 'openUrl has no safe link; the control is left out.' })
  return undefined
}

export function convertAction(
  ctx: Context,
  action: unknown,
  scope: Scope,
  where: string
): GenerativeAction | undefined {
  if (!isRecord(action)) {
    ctx.issues.push({ path: where, message: 'The control has no event action; it is left out.' })
    return undefined
  }
  const event = action['event']
  if (isRecord(event) && typeof event['name'] === 'string' && event['name']) {
    return eventAction(ctx, event, event['name'], scope, where)
  }
  const call = action['functionCall']
  if (isRecord(call) && call['@call'] === 'openUrl') return openUrlAction(ctx, call, scope, where)
  ctx.issues.push({
    path: where,
    message: isRecord(call)
      ? `Local function ${String(call['@call'])} is not run; the control is left out.`
      : 'The control has no event action; it is left out.'
  })
  return undefined
}
