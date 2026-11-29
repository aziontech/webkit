import { onActivated, onMounted } from 'vue'

import { ROUTE_SHEET_PROPERTY, ROUTE_SHEET_SELECTOR } from '../lib/route-sheet'

const names = new WeakMap<CSSStyleSheet, string | null>()

function sheetName(sheet: CSSStyleSheet): string | null {
  if (names.has(sheet)) return names.get(sheet) ?? null
  let name: string | null = null
  try {
    for (const rule of Array.from(sheet.cssRules)) {
      const match =
        rule instanceof CSSStyleRule &&
        rule.style.getPropertyValue(ROUTE_SHEET_PROPERTY) &&
        ROUTE_SHEET_SELECTOR.exec(rule.selectorText)
      if (match) {
        name = match[1] ?? null
        break
      }
    }
  } catch {
    name = null
  }
  if (sheet.cssRules.length > 0) names.set(sheet, name)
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
