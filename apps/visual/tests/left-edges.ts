export type StrayEdge = {
  box: string
  edge: number
  content: number
  aligned: string
}

export function findStrayEdges(): StrayEdge[] {
  type Edge = { element: Element; at: number; box: boolean; top: number; bottom: number }

  const REGIONS =
    'main, [role="main"], [role="dialog"], [role="alertdialog"], [data-slot$="-section"]'
  const FLOATING =
    '[role="listbox"], [role="menu"], [role="tooltip"], [popover], [data-demo-bar], [aria-hidden="true"]:not([data-testid$="__indicator"]), [inert], [data-slot="flow-diagram"], [data-slot="console-mockup"], [data-slot="pagination"], svg, canvas, pre'
  const MIN_SIZE = 16
  const NEAR = 2
  const FAR = 15

  const transparent = (color: string) => {
    if (color === 'transparent') return true
    const alpha = /rgba\([^)]*,\s*([\d.]+)\)$/.exec(color) ?? /\/\s*([\d.]+)(%?)\)$/.exec(color)
    if (!alpha?.[1]) return false
    return parseFloat(alpha[1]) / (alpha[2] === '%' ? 100 : 1) === 0
  }

  const describe = (element: Element) => {
    const testId = element.getAttribute('data-testid')
    const tag = element.tagName.toLowerCase()
    if (testId) return `${tag}[data-testid="${testId}"]`
    const text = (element.getAttribute('aria-label') ?? element.textContent ?? '').trim()
    const owner = element.parentElement?.closest('[data-testid]')
    const self = text ? `${tag} "${text.replace(/\s+/g, ' ').slice(0, 40)}"` : tag
    return owner ? `${self} in [data-testid="${owner.getAttribute('data-testid')}"]` : self
  }

  const canvas = getComputedStyle(document.body).backgroundColor

  const painted = (element: Element) => {
    const style = getComputedStyle(element)
    const line = (width: string, lineStyle: string, color: string) =>
      parseFloat(width) >= 1 &&
      lineStyle !== 'none' &&
      lineStyle !== 'hidden' &&
      !transparent(color)
    const framed =
      line(style.borderLeftWidth, style.borderLeftStyle, style.borderLeftColor) &&
      line(style.borderRightWidth, style.borderRightStyle, style.borderRightColor) &&
      line(style.borderTopWidth, style.borderTopStyle, style.borderTopColor)
    const filled = !transparent(style.backgroundColor) && style.backgroundColor !== canvas
    return framed || filled
  }

  const visible = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true })

  const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
  const start = (rect: DOMRect) => (rtl ? innerWidth - rect.right : rect.left)

  const centred = (element: Element, width: number) => {
    const row = (parent: Element) => {
      const style = getComputedStyle(parent)
      return (
        style.display.includes('flex') &&
        style.flexDirection.startsWith('row') &&
        style.justifyContent.includes('center') &&
        parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) >
          width + 2
      )
    }
    const parent = element.parentElement
    return Boolean(parent && (row(parent) || (parent.parentElement && row(parent.parentElement))))
  }

  const textStart = (element: Element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0)
    return rects.length ? Math.min(...rects.map(start)) : null
  }

  const collect = (region: Element) => {
    const edges: Edge[] = []
    const column = region.getBoundingClientRect()
    const visit = (element: Element) => {
      if (element.matches(FLOATING) || (element !== region && element.matches(REGIONS))) return
      if (!visible(element)) return
      const style = getComputedStyle(element)
      if (style.position === 'fixed' || style.display === 'inline') return
      const rect = element.getBoundingClientRect()
      const group = element.matches('[data-slot="toggle-group"]')
      const spans = !group && rect.width >= column.width - 1
      if (element !== region && !spans && (group || painted(element))) {
        if (rect.width >= MIN_SIZE && rect.height >= MIN_SIZE && !centred(element, rect.width))
          edges.push({ element, at: start(rect), box: true, top: rect.top, bottom: rect.bottom })
        return
      }
      if (element.matches('h1, h2, h3')) {
        const at = textStart(element)
        if (at !== null) edges.push({ element, at, box: false, top: rect.top, bottom: rect.bottom })
        return
      }
      for (const child of Array.from(element.children)) visit(child)
    }
    visit(region)
    return edges.filter(
      (edge) =>
        !edges.some(
          (other) =>
            other !== edge &&
            other.at < edge.at - FAR &&
            Math.min(other.bottom, edge.bottom) - Math.max(other.top, edge.top) > 4
        )
    )
  }

  const findings: StrayEdge[] = []
  const regions = Array.from(document.querySelectorAll(REGIONS))
  for (const region of regions.length ? regions : [document.body]) {
    const edges = collect(region)
    const support = (at: number) => edges.filter((edge) => Math.abs(edge.at - at) < NEAR).length
    const most = Math.max(0, ...edges.map((edge) => support(edge.at)))
    for (const edge of edges) {
      if (!edge.box) continue
      const own = support(edge.at)
      const line = edges
        .filter((other) => {
          const apart = Math.abs(other.at - edge.at)
          return (
            apart >= NEAR &&
            apart <= FAR &&
            support(other.at) > own &&
            support(other.at) >= most / 2
          )
        })
        .sort((a, b) => support(b.at) - support(a.at))[0]
      if (!line) continue
      findings.push({
        box: describe(edge.element),
        edge: Math.round(edge.at * 10) / 10,
        content: Math.round(line.at * 10) / 10,
        aligned: describe(line.element)
      })
    }
  }
  return findings
}
