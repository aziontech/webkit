export type MixedOutline = {
  row: string
  first: string
  second: string
  firstBorder: string
  secondBorder: string
  height: number
  gap: number
}

export function findMixedRowOutlines(): MixedOutline[] {
  type Outlined = { element: Element; box: DOMRect; color: string }

  const SENTINELS: Record<string, string> = {
    '--border-default': 'rgb(255, 0, 1)',
    '--border-muted': 'rgb(255, 0, 2)',
    '--border-input': 'rgb(255, 0, 3)',
    '--border-strong': 'rgb(255, 0, 4)',
    '--border-selected': 'rgb(255, 0, 5)'
  }
  const CONTROLS =
    'button, a[href], [role="button"], [role="combobox"], [role="radiogroup"], [role="tablist"], input, textarea, select, [contenteditable=""], [contenteditable="true"]'
  const TEXT_ENTRY = [
    'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="hidden"])',
    'textarea',
    '[contenteditable=""]',
    '[contenteditable="true"]',
    '[role="textbox"]',
    '[role="searchbox"]'
  ]
    .map((selector) => `${selector}:not([readonly]):not([aria-readonly="true"])`)
    .join(', ')
  const SEARCH_FIELD = '[data-slot="search-trigger"]:not([data-folded])'
  const FLOATING = '[role="listbox"], [role="menu"], [role="dialog"], [popover]'
  const FORM_ROWS = '[data-slot="field"], [data-slot="settings-row"]'
  const VISIBLE_LABELS =
    'label, legend, [data-slot="field-label"], [data-slot="field-legend"], [data-slot="item-title"]'
  const PICKED =
    '[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"], [data-selected]:not([data-selected="false"]), [data-state="on"]'
  const MIN_HEIGHT = 20
  const MAX_HEIGHT = 56
  const ROW_TOLERANCE = 2
  const MAX_GAP = 24

  const transparent = (color: string) => {
    if (color === 'transparent') return true
    const alpha = /rgba\([^)]*,\s*([\d.]+)\)$/.exec(color) ?? /\/\s*([\d.]+)(%?)\)$/.exec(color)
    if (!alpha?.[1]) return false
    return parseFloat(alpha[1]) / (alpha[2] === '%' ? 100 : 1) < 1
  }

  const visible = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    !element.closest('[aria-hidden="true"], [inert]')

  const shown = (element: Element) => {
    if (!visible(element)) return false
    const rect = element.getBoundingClientRect()
    return rect.width > 1 && rect.height > 1 && (element.textContent ?? '').trim().length > 0
  }

  const describe = (element: Element) => {
    const testId = element.getAttribute('data-testid')
    const tag = element.tagName.toLowerCase()
    if (testId) return `${tag}[data-testid="${testId}"]`
    const slot = element.getAttribute('data-slot')
    const label = element.getAttribute('aria-label')
    const self = slot
      ? `${tag}[data-slot="${slot}"]`
      : label
        ? `${tag}[aria-label="${label}"]`
        : tag
    const owner = element.parentElement?.closest('[data-testid]')
    return owner ? `${self} in [data-testid="${owner.getAttribute('data-testid')}"]` : self
  }

  const tokenOf = (color: string) =>
    Object.entries(SENTINELS).find(([, sentinel]) => sentinel === color)?.[0] ?? color

  const outlineOf = (element: Element): string | null => {
    const style = getComputedStyle(element)
    const sides = [
      [style.borderTopWidth, style.borderTopStyle, style.borderTopColor],
      [style.borderRightWidth, style.borderRightStyle, style.borderRightColor],
      [style.borderBottomWidth, style.borderBottomStyle, style.borderBottomColor],
      [style.borderLeftWidth, style.borderLeftStyle, style.borderLeftColor]
    ]
    if (
      sides.some(
        ([width, lineStyle, color]) =>
          !(parseFloat(width) > 0) ||
          lineStyle === 'none' ||
          lineStyle === 'hidden' ||
          transparent(color)
      )
    )
      return null
    const colors = new Set(sides.map(([, , color]) => color))
    return colors.size === 1 ? (sides[0]?.[2] ?? null) : null
  }

  const DISABLED = ':disabled, [aria-disabled="true"], [data-disabled]'
  const disabled = (element: Element) => {
    if (element.matches(DISABLED)) return true
    const inner = Array.from(element.querySelectorAll(CONTROLS)).filter(visible)
    return inner.length > 0 && inner.every((control) => Boolean(control.closest(DISABLED)))
  }

  const outlinedControl = (control: Element): Element | null => {
    let node: Element | null = control
    for (let depth = 0; node && depth < 3 && node !== document.body; depth++) {
      if (outlineOf(node)) return node
      node = node.parentElement
    }
    return null
  }

  const textEntry = (box: Element) =>
    box.matches(TEXT_ENTRY) ||
    Boolean(box.querySelector(TEXT_ENTRY)) ||
    box.matches(SEARCH_FIELD) ||
    Boolean(box.querySelector(SEARCH_FIELD))

  const labelled = (box: Element) => {
    const row = box.closest(FORM_ROWS)
    if (row) {
      const labels = Array.from(row.querySelectorAll(VISIBLE_LABELS))
      if (labels.some((label) => !box.contains(label) && shown(label))) return true
    }
    const named = [box, ...Array.from(box.querySelectorAll('[aria-labelledby]'))].flatMap(
      (element) =>
        (element.getAttribute('aria-labelledby') ?? '')
          .split(/\s+/)
          .map((id) => (id ? document.getElementById(id) : null))
    )
    if (named.some((label) => label && !box.contains(label) && shown(label))) return true
    const fields = [box, ...Array.from(box.querySelectorAll('input, select, textarea, button'))]
    return fields.some((control) => {
      const own =
        control instanceof HTMLInputElement ||
        control instanceof HTMLSelectElement ||
        control instanceof HTMLTextAreaElement ||
        control instanceof HTMLButtonElement
          ? Array.from(control.labels ?? [])
          : []
      const wrapping = control.closest('label')
      return [...own, ...(wrapping ? [wrapping] : [])].some(
        (label) => !box.contains(label) && shown(label)
      )
    })
  }

  const commonAncestor = (a: Element, b: Element) => {
    let node: Element | null = a.parentElement
    while (node && !node.contains(b)) node = node.parentElement
    return node ?? document.body
  }

  const style = document.createElement('style')
  style.setAttribute('data-row-outlines', '')
  style.textContent = `:root, *, *::before, *::after { ${Object.entries(SENTINELS)
    .map(([token, color]) => `${token}: ${color} !important;`)
    .join(' ')} transition: none !important; }`
  document.head.append(style)

  try {
    const controls = Array.from(document.body.querySelectorAll(CONTROLS)).filter(
      (control) => visible(control) && !control.closest(FLOATING)
    )

    const boxes: Element[] = []
    for (const control of controls) {
      const box = outlinedControl(control)
      if (!box || boxes.some((entry) => entry.contains(box))) continue
      const { height } = box.getBoundingClientRect()
      if (height < MIN_HEIGHT || height > MAX_HEIGHT) continue
      for (let index = boxes.length - 1; index >= 0; index--)
        if (box.contains(boxes[index] as Element)) boxes.splice(index, 1)
      boxes.push(box)
    }

    const outlined: Outlined[] = boxes
      .filter((box) => !textEntry(box) && !labelled(box) && !disabled(box) && !box.matches(PICKED))
      .map((box) => ({
        element: box,
        box: box.getBoundingClientRect(),
        color: outlineOf(box) ?? ''
      }))

    const between = (a: Outlined, b: Outlined) =>
      controls.some((control) => {
        if (a.element.contains(control) || b.element.contains(control)) return false
        if (control.contains(a.element) || control.contains(b.element)) return false
        const rect = control.getBoundingClientRect()
        if (rect.width < 1 || rect.height < 1) return false
        const middle = rect.top + rect.height / 2
        if (middle < a.box.top || middle > a.box.bottom) return false
        return rect.right > a.box.right && rect.left < b.box.left
      })

    const findings: MixedOutline[] = []
    const seen = new Set<string>()
    for (const first of outlined) {
      for (const second of outlined) {
        if (first === second || first.color === second.color) continue
        if (second.box.left < first.box.left) continue
        const centerA = first.box.top + first.box.height / 2
        const centerB = second.box.top + second.box.height / 2
        if (Math.abs(centerA - centerB) > ROW_TOLERANCE) continue
        const gap = second.box.left - first.box.right
        if (gap < -1 || gap > MAX_GAP) continue
        if (between(first, second)) continue
        const key = `${describe(first.element)}|${describe(second.element)}`
        if (seen.has(key)) continue
        seen.add(key)
        findings.push({
          row: describe(commonAncestor(first.element, second.element)),
          first: describe(first.element),
          second: describe(second.element),
          firstBorder: tokenOf(first.color),
          secondBorder: tokenOf(second.color),
          height: Math.round(Math.max(first.box.height, second.box.height)),
          gap: Math.round(gap)
        })
      }
    }
    return findings
  } finally {
    style.remove()
  }
}
