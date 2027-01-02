const CONTROL_OWNED_ATTRS = [
  'class',
  'style',
  'data-testid',
  'id',
  'aria-describedby',
  'aria-labelledby'
]

export function inputAttrsOf(attrs: Record<string, unknown>): Record<string, unknown> {
  const rest: Record<string, unknown> = { ...attrs }
  for (const key of CONTROL_OWNED_ATTRS) delete rest[key]
  return rest
}
