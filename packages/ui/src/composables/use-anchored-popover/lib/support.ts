let supported: boolean | undefined

export function supportsAnchoredPopover(): boolean {
  if (supported !== undefined) return supported
  const css = globalThis.CSS
  const element = globalThis.HTMLElement
  supported =
    typeof css?.supports === 'function' &&
    typeof element === 'function' &&
    'showPopover' in element.prototype &&
    css.supports('anchor-name: --a') &&
    css.supports('position-area: bottom') &&
    css.supports('position-try-fallbacks: flip-block')
  return supported
}
