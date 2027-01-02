export type OffScaleBox = { type: 'control' | 'bar'; box: string; height: number }

export function findOffScaleHeights(): OffScaleBox[] {
  const CONTROL = [20, 24, 28, 32, 40, 44]
  const BAR = [40, 48, 56, 72]
  const ONE_LINE = 44
  const CONTROLS =
    'button, a[href], input, select, [role="button"], [role="combobox"], [role="radiogroup"], [role="tablist"]'
  const HELD = `${CONTROLS}, h1, h2, h3, h4`
  const MARKS =
    '[role="checkbox"], [role="radio"], [role="switch"], [role="slider"], [type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="color"], [type="hidden"]'
  const DRAWN =
    '[aria-hidden="true"], [inert], [data-slot^="console-mockup"], [data-slot="browser-frame"], [data-slot^="flow-diagram"], [data-slot="diagram"], [data-slot="contribution-graph"], [data-slot="carousel"], [data-chart], [data-slot^="link-directory"]'
  const CONTENT =
    '[data-slot="alert"], [data-slot="item"], [data-slot^="avatar"], [role="alert"], [role="status"]'
  const CARD_AREA = 57
  const LINE = 34

  const clear = (color: string) => /^transparent$|(?:, |\/ )0\)$/.test(color)
  const line = (style: CSSStyleDeclaration, side: 'Top' | 'Right' | 'Bottom' | 'Left') =>
    parseFloat(style[`border${side}Width`]) > 0 &&
    !['none', 'hidden'].includes(style[`border${side}Style`]) &&
    !clear(style[`border${side}Color`])
  const framed = (style: CSSStyleDeclaration) =>
    line(style, 'Top') && line(style, 'Right') && line(style, 'Bottom') && line(style, 'Left')
  const shown = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    !element.closest(DRAWN)
  const height = (element: Element) => Math.round(element.getBoundingClientRect().height * 10) / 10
  const on = (scale: number[], value: number) => scale.some((step) => Math.abs(step - value) <= 0.6)

  const describe = (element: Element) => {
    const id = element.getAttribute('data-testid') ?? element.getAttribute('data-slot')
    if (id) return id
    const owner = element.closest('[data-testid], [data-slot]')
    const name = owner?.getAttribute('data-testid') ?? owner?.getAttribute('data-slot') ?? 'page'
    return `${name} > ${element.tagName.toLowerCase()}`
  }

  const found = new Map<string, OffScaleBox>()
  const report = (type: OffScaleBox['type'], element: Element) => {
    const box = { type, box: describe(element), height: height(element) }
    found.set(`${type} ${box.box} ${box.height}`, box)
  }

  const lines = (element: Element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const tops = Array.from(range.getClientRects())
      .filter((rect) => rect.width > 1 && rect.height > 8)
      .map((rect) => rect.top + rect.height / 2)
    return tops.length ? Math.max(...tops) - Math.min(...tops) > 12 : false
  }

  const boxes = new Set<Element>()
  for (const control of Array.from(document.body.querySelectorAll(CONTROLS))) {
    if (control.matches(MARKS) || !shown(control)) continue
    let box: Element | null = null
    let node: Element | null = control
    for (let depth = 0; node && depth < 3; depth++) {
      const size = height(node)
      if (size > CARD_AREA || node.closest(CONTENT)) break
      if (framed(getComputedStyle(node))) box = node
      node = node.parentElement
    }
    if (box) boxes.add(box)
  }
  for (const box of boxes) {
    if (!lines(box) && !on(box.matches(CONTROLS) ? CONTROL : [...CONTROL, ...BAR], height(box)))
      report('control', box)
  }

  for (const bar of Array.from(document.body.querySelectorAll('header, footer, div, nav'))) {
    const style = getComputedStyle(bar)
    if (style.display !== 'flex' || style.flexDirection !== 'row') continue
    if (style.alignItems !== 'center' || !bar.querySelector(HELD)) continue
    if (line(style, 'Top') === line(style, 'Bottom') || framed(style)) continue
    const size = height(bar)
    if (size < 32 || size > 90 || bar.getBoundingClientRect().width < 160 || !shown(bar)) continue
    if (bar.closest('li, tr, [role="row"], [role="listitem"], button, a')) continue
    const parts = Array.from(bar.children).filter((part) => part.getClientRects().length)
    const tops = parts.map((part) => part.getBoundingClientRect())
    const oneLine =
      tops.length > 0 &&
      tops.every((part) => part.height <= ONE_LINE) &&
      Math.max(...tops.map((part) => part.top)) < Math.min(...tops.map((part) => part.bottom))
    const tallest = Math.max(
      0,
      ...Array.from(bar.querySelectorAll('button, input, select')).map(height)
    )
    const twoLines = lines(bar) || parts.some((part) => height(part) > Math.max(LINE, tallest + 1))
    if (oneLine && !twoLines && !on(BAR, size)) report('bar', bar)
  }

  return Array.from(found.values())
}
