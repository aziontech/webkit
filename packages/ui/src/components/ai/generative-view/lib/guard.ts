import type { GenerativeIssue } from '../../../../utils/generative'
import { safeHref, safeWebUrl } from '../../../../utils/safe-href'

const BLOCKED = new Set([
  'class',
  'style',
  'ref',
  'key',
  'is',
  'innerhtml',
  'outerhtml',
  'textcontent',
  'srcdoc',
  'formaction',
  'action',
  'xlink:href'
])

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const PROP_NAME = /^[A-Za-z][A-Za-z0-9]*$/

const bare = (name: string): string => name.replace(/^[.^:@#]+/, '')

const isBlockedProp = (name: string): boolean =>
  !PROP_NAME.test(name) || BLOCKED.has(bare(name).toLowerCase()) || /^on/i.test(bare(name))

const isSourceProp = (name: string): boolean =>
  name === 'src' || name === 'poster' || name.endsWith('Src')

const isUrlProp = (name: string): boolean =>
  ['href', 'url'].includes(name) ||
  name.endsWith('Href') ||
  name.endsWith('Url') ||
  isSourceProp(name)

function unsafeUrl(key: string, value: unknown): boolean {
  const name = bare(key)
  if (typeof value !== 'string' || !isUrlProp(name)) return false
  if (!isSourceProp(name)) return safeHref(value) === null
  return safeWebUrl(value) === null && !/^\/[^/\\]/.test(value)
}

const ICON_NAME = /^$|^az az-[a-z0-9-]+$/

const unsafeIcon = (key: string, value: unknown): boolean => {
  const name = bare(key)
  return (
    (name === 'icon' || /[a-z0-9]Icon$/.test(name)) &&
    typeof value === 'string' &&
    !ICON_NAME.test(value)
  )
}

function scan(value: unknown, path: string, issues: GenerativeIssue[], depth: number): void {
  if (depth > 32) return
  if (Array.isArray(value)) {
    value.forEach((item, index) => scan(item, `${path}[${index}]`, issues, depth + 1))
    return
  }
  if (!isObject(value)) return
  for (const [name, item] of Object.entries(value)) {
    const at = `${path}.${name}`
    if (unsafeUrl(name, item)) issues.push({ path: at, message: 'is not a safe URL' })
    if (unsafeIcon(name, item)) issues.push({ path: at, message: 'is not an icon name' })
    scan(item, at, issues, depth + 1)
  }
}

export function guardGenerativeProps(props: Record<string, unknown>): GenerativeIssue[] {
  const issues: GenerativeIssue[] = []
  for (const name of Object.keys(props)) {
    const path = PROP_NAME.test(name) ? `props.${name}` : `props[${JSON.stringify(name)}]`
    if (isBlockedProp(name)) issues.push({ path, message: 'is never bound' })
  }
  scan(props, 'props', issues, 0)
  return issues
}

const SOURCE_LIMIT = 50

function collect(value: unknown, sources: Set<string>, depth: number): void {
  if (depth > 32 || sources.size >= SOURCE_LIMIT) return
  if (Array.isArray(value)) {
    for (const item of value) collect(item, sources, depth + 1)
    return
  }
  if (!isObject(value)) return
  for (const [name, item] of Object.entries(value)) {
    if (isSourceProp(bare(name)) && typeof item === 'string' && item.trim()) sources.add(item)
    else collect(item, sources, depth + 1)
  }
}

/** Every media source a node's props would fetch on render (`src`, `poster`, `*Src`), at any depth. */
export function generativeViewSources(props: Record<string, unknown>): string[] {
  const sources = new Set<string>()
  collect(props, sources, 0)
  return [...sources]
}
