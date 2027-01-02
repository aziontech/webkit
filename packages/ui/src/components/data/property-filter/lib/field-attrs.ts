const FIELD_ATTRS = new Set(['data-testid', 'aria-describedby', 'aria-keyshortcuts'])

export const rootAttrsOf = (attrs: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(attrs).filter(([key]) => !FIELD_ATTRS.has(key)))

export const describedByOf = (external: unknown, errorId: string): string | undefined =>
  [typeof external === 'string' ? external : '', errorId].filter(Boolean).join(' ') || undefined
