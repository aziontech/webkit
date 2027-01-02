export function passthroughAttrsOf(attrs: Record<string, unknown>): Record<string, unknown> {
  const rest = { ...attrs }
  delete rest['class']
  delete rest['style']
  delete rest['data-testid']
  return rest
}
