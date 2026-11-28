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

export function watchBlankColorLogos(
  root: globalThis.HTMLElement,
  warn: (key: string, message: string) => void
): () => void {
  const check = () => {
    for (const name of blankColorLogos(root)) {
      warn(
        `logo:${name}`,
        `the colour logo "az-color ${name}" paints nothing because its class is not in the stylesheet. Add @source inline("${name}"); to the app stylesheet.`
      )
    }
  }
  check()
  if (typeof globalThis.MutationObserver === 'undefined') return () => {}
  const observer = new globalThis.MutationObserver(check)
  observer.observe(root, { childList: true, subtree: true })
  return () => observer.disconnect()
}
