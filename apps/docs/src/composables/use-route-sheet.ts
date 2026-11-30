import { onActivated, onMounted } from 'vue'

import { ROUTE_SHEET_PROPERTY, ROUTE_SHEET_SELECTOR } from '../lib/route-sheet'

const names = new WeakMap<CSSStyleSheet, string | null>()

function sheetName(sheet: CSSStyleSheet): string | null {
  if (names.has(sheet)) return names.get(sheet) ?? null
  let name: string | null = null
  let rules: CSSRuleList
  try {
    rules = sheet.cssRules
  } catch {
    return null
  }
  for (let at = rules.length - 1; at >= 0; at--) {
    const rule = rules[at]
    if (!(rule instanceof CSSStyleRule)) continue
    const match =
      rule.style.getPropertyValue(ROUTE_SHEET_PROPERTY) &&
      ROUTE_SHEET_SELECTOR.exec(rule.selectorText)
    name = match ? (match[1] ?? null) : null
    break
  }
  if (rules.length > 0) names.set(sheet, name)
  return name
}

function enableRouteSheet(name: string, doc: Document = document): void {
  for (const sheet of Array.from(doc.styleSheets)) {
    const own = sheetName(sheet)
    if (own !== null) sheet.disabled = own !== name
  }
}

export function useRouteSheet(name: string): void {
  if (import.meta.env.SSR) return
  onMounted(() => enableRouteSheet(name))
  onActivated(() => enableRouteSheet(name))
}
