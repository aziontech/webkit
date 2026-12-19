import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  isDisabled,
  isVisible,
  waitFor
} from './harness'

export interface PaginationPatternOptions {
  /** The page controls change the current page (a data-driven pagination); off for a static one. */
  interactive?: boolean
}

/**
 * Pagination as a navigation landmark (WAI-ARIA landmarks and `aria-current`): a named
 * `navigation`, one control marked `aria-current="page"`, every control named, previous disabled on
 * the first page; when interactive, Enter on next or on a page number moves `aria-current` and
 * keeps focus inside the pagination.
 */
export const describePaginationPattern = definePattern<PaginationPatternOptions>(
  'pagination',
  'nav, [role="navigation"]',
  async (nav, ctx, options) => {
    if (!nav.hasAttribute('aria-label') && !nav.hasAttribute('aria-labelledby'))
      ctx.fail('pagination-name', 'the navigation has no aria-label or aria-labelledby')
    const controls = () =>
      Array.from(nav.querySelectorAll<HTMLElement>('a[href], button, [role="button"]')).filter(
        (c) =>
          isVisible(c) &&
          !c.closest('[aria-hidden="true"]') &&
          !c.closest('[role="combobox"], select')
      )
    for (const control of controls())
      if (!accessibleName(control))
        ctx.fail('pagination-control-name', `${describeElement(control)} has no name`)
    const current = () => nav.querySelectorAll<HTMLElement>('[aria-current="page"]')
    if (current().length !== 1)
      return ctx.fail(
        'pagination-current',
        `${current().length} controls carry aria-current="page"`
      )

    const pages = () =>
      controls().filter(
        (c) =>
          /\d/.test(c.textContent ?? '') &&
          c.parentElement === current()[0]?.parentElement &&
          !c.closest('[role="listbox"]')
      )
    const previous = controls().find((c) => /prev/i.test(accessibleName(c)))
    const next = controls().find((c) => /next/i.test(accessibleName(c)))
    if (pages()[0] === current()[0] && previous && !isDisabled(previous))
      ctx.fail('pagination-previous-disabled', 'previous is enabled on the first page')
    if (pages().at(-1) === current()[0] && next && !isDisabled(next))
      ctx.fail('pagination-next-disabled', 'next is enabled on the last page')

    if (!options.interactive) return
    const label = () => accessibleName(current()[0]!)
    if (next && !isDisabled(next)) {
      const before = label()
      next.focus()
      await ctx.press('{Enter}')
      if (!(await waitFor(() => current().length === 1 && label() !== before)))
        ctx.fail('pagination-next', 'Enter on next did not move aria-current')
      if (!nav.contains(active()))
        ctx.fail('pagination-focus', `Enter on next left focus on ${describeElement(active())}`)
    }
    const target = pages().find((c) => c.getAttribute('aria-current') !== 'page' && !isDisabled(c))
    if (!target) return
    const name = accessibleName(target)
    target.focus()
    await ctx.press('{Enter}')
    if (!(await waitFor(() => label() === name)))
      ctx.fail('pagination-activate', `Enter on ${describeElement(target)} did not make it current`)
    if (!nav.contains(active()))
      ctx.fail('pagination-focus', `Enter on a page left focus on ${describeElement(active())}`)
  }
)
