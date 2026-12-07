export const ROUTE_SHEET_PROPERTY = '--docs-route-sheet'

export const ROUTE_SHEET_SELECTOR = /^\[data-docs-route-sheet="(.*)"\]$/

export function routeSheetMarker(name: string): string {
  return `[data-docs-route-sheet=${JSON.stringify(name)}]{${ROUTE_SHEET_PROPERTY}:1}`
}
