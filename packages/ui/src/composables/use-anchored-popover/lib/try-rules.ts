import type { CssDeclarations } from './placement-css'

const registered = new Map<string, string>()
let sheet: globalThis.CSSStyleSheet | null = null

function hash(text: string): string {
  let value = 5381
  for (let index = 0; index < text.length; index += 1) {
    value = ((value << 5) + value + text.charCodeAt(index)) | 0
  }
  return (value >>> 0).toString(36)
}

function ownSheet(): globalThis.CSSStyleSheet | null {
  if (sheet) return sheet
  const doc = globalThis.document
  if (!doc || typeof globalThis.CSSStyleSheet !== 'function') return null
  sheet = new globalThis.CSSStyleSheet()
  doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet]
  return sheet
}

export function serializeDeclarations(declarations: CssDeclarations): string {
  return Object.entries(declarations)
    .map(([property, value]) => `${property}: ${value};`)
    .join(' ')
}

export function positionTryName(declarations: CssDeclarations): string {
  const body = serializeDeclarations(declarations)
  const known = registered.get(body)
  if (known) return known
  const name = `--anchored-popover-try-${hash(body)}`
  const target = ownSheet()
  if (!target) return name
  target.insertRule(`@position-try ${name} { ${body} }`, target.cssRules.length)
  registered.set(body, name)
  return name
}
