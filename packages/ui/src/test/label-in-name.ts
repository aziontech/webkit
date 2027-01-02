import axe from 'axe-core'

const NOT_LABEL =
  'svg, [inert], [role="img"], [role="group"], [role="tree"], [role="treegrid"], [role="listbox"], [role="menu"]'

function comparable(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\p{P}\p{S}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function labelText(element: Element): string {
  const described = new Set(
    (element.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => document.getElementById(id))
  )
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  const parts: string[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    if (!parent || !parent.checkVisibility()) continue
    const skipped = parent.closest(NOT_LABEL)
    if (skipped && skipped !== element && element.contains(skipped)) continue
    if ([...described].some((target) => target?.contains(node))) continue
    parts.push(node.textContent ?? '')
  }
  return comparable(parts.join(' '))
}

function namedFromItsLabel(target: axe.NodeResult['target']): boolean {
  const element = document.querySelector(target.join(' '))
  if (!element) return false
  const label = labelText(element)
  const name = comparable(axe.commons.text.accessibleText(element, {}))
  return label === '' || ` ${name} `.includes(` ${label} `)
}

export function withoutDescriptiveText(violations: axe.Result[]): axe.Result[] {
  if (!violations.some((violation) => violation.id === 'label-content-name-mismatch'))
    return violations
  axe.setup(document.body)
  try {
    return violations
      .map((violation) =>
        violation.id === 'label-content-name-mismatch'
          ? {
              ...violation,
              nodes: violation.nodes.filter((node) => !namedFromItsLabel(node.target))
            }
          : violation
      )
      .filter((violation) => violation.nodes.length > 0)
  } finally {
    axe.teardown()
  }
}
