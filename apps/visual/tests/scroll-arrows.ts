export type IdleArrow = { arrow: string; scroller: string }

export function findIdleScrollArrows(): IdleArrow[] {
  const ARROWS =
    '.az-chevron-left, .az-chevron-right, .az-arrow-left, .az-arrow-right, .az-caret-left, .az-caret-right'
  const DISABLED = ':disabled, [aria-disabled="true"], [data-disabled]'
  const REACH = 4

  const describe = (element: Element) => {
    const name = element.getAttribute('data-testid') ?? element.getAttribute('aria-label')
    const tag = element.tagName.toLowerCase()
    return name ? `${tag}[${name}]` : tag
  }

  const shown = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true })

  const scrollsSideways = (element: Element) =>
    shown(element) && ['auto', 'scroll'].includes(getComputedStyle(element).overflowX)

  const sameRow = (a: Element, b: Element) => {
    const first = a.getBoundingClientRect()
    const second = b.getBoundingClientRect()
    const middle = first.top + first.height / 2
    return middle > second.top && middle < second.bottom && second.height < first.height * 3
  }

  const scrollerOf = (button: Element): Element | null => {
    const carousel = button.closest('[aria-roledescription], [data-slot="carousel"]')
    const inside = carousel && Array.from(carousel.querySelectorAll('*')).find(scrollsSideways)
    if (inside) return inside
    let group = button.parentElement
    for (let depth = 0; group && depth < REACH; depth++) {
      const found = Array.from(group.querySelectorAll('*')).find(
        (element) =>
          !element.contains(button) && sameRow(button, element) && scrollsSideways(element)
      )
      if (found) return found
      group = group.parentElement
    }
    return null
  }

  return Array.from(document.body.querySelectorAll('button, [role="button"]')).flatMap((button) => {
    if (!button.matches(DISABLED) || !button.querySelector(ARROWS) || !shown(button)) return []
    const scroller = scrollerOf(button)
    return scroller ? [{ arrow: describe(button), scroller: describe(scroller) }] : []
  })
}
