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

const isBlockedProp = (name: string): boolean =>
  BLOCKED.has(name.toLowerCase()) || /^on/i.test(name)

const isSourceProp = (name: string): boolean =>
  name === 'src' || name === 'poster' || name.endsWith('Src')

const isUrlProp = (name: string): boolean =>
  ['href', 'url'].includes(name) ||
  name.endsWith('Href') ||
  name.endsWith('Url') ||
  isSourceProp(name)

function unsafeUrl(name: string, value: unknown): boolean {
  if (typeof value !== 'string' || !isUrlProp(name)) return false
  if (!isSourceProp(name)) return safeHref(value) === null
  return safeWebUrl(value) === null && !/^\/[^/\\]/.test(value)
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
    scan(item, at, issues, depth + 1)
  }
}

export function guardGenerativeProps(props: Record<string, unknown>): GenerativeIssue[] {
  const issues: GenerativeIssue[] = []
  for (const name of Object.keys(props)) {
    if (isBlockedProp(name)) issues.push({ path: `props.${name}`, message: 'is never bound' })
  }
  scan(props, 'props', issues, 0)
  return issues
}
