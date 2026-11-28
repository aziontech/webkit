const LOGO_CLASS = /^az-(?!color$)[a-z0-9-]+$/

export function blankColorLogos(root: globalThis.ParentNode): string[] {
  const view = globalThis.window
  if (!view) return []
  const names = new Set<string>()
  for (const element of root.querySelectorAll('.az-color')) {
    const style = view.getComputedStyle(element)
    if (style.backgroundSize !== 'contain' || style.backgroundImage !== 'none') continue
    const name = Array.from(element.classList).find((token) => LOGO_CLASS.test(token))
    if (name) names.add(name)
  }
  return [...names]
}
