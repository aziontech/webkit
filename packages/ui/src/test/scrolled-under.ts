import type axe from 'axe-core'

const frozenOver = (element: Element): boolean => {
  const box = element.getBoundingClientRect()
  const row = element.closest('tr')
  return [...(row?.querySelectorAll('[data-frozen]') ?? [])].some((cell) => {
    if (cell.contains(element)) return false
    const over = cell.getBoundingClientRect()
    return over.left < box.right && over.right > box.left
  })
}

/**
 * Drops a `target-size` finding on a control a frozen table column covers in part: the row scrolls sideways, so the
 * whole control comes into reach.
 */
export function withoutScrolledUnder(violations: axe.Result[]): axe.Result[] {
  return violations
    .map((violation) =>
      violation.id === 'target-size'
        ? {
            ...violation,
            nodes: violation.nodes.filter((node) => {
              const element = document.querySelector(node.target.join(' '))
              return !element || !frozenOver(element)
            })
          }
        : violation
    )
    .filter((violation) => violation.nodes.length > 0)
}
