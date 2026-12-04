import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  idref,
  isVisible,
  waitFor
} from './harness'

export type MenubarPatternOptions = Record<string, never>

const ITEM = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'

/**
 * The WAI-ARIA menubar pattern (https://www.w3.org/WAI/ARIA/apg/patterns/menubar/): a named
 * `menubar` with one tab stop, the inline arrows (swapped under rtl), Home and End moving between
 * its items, and an item with a sub-menu opening it on ArrowDown with focus on its first item,
 * Escape closing it and returning focus to the item.
 */
export const describeMenubarPattern = definePattern<MenubarPatternOptions>(
  'menubar',
  '[role="menubar"]',
  async (bar, ctx) => {
    if (!bar.hasAttribute('aria-label') && !bar.hasAttribute('aria-labelledby'))
      ctx.fail('menubar-name', 'the menubar has no aria-label or aria-labelledby')
    const items = Array.from(bar.querySelectorAll<HTMLElement>(ITEM)).filter(
      (item) => isVisible(item) && item.closest('[role="menubar"], [role="menu"]') === bar
    )
    if (items.length < 2) return ctx.fail('menubar-count', `found ${items.length} menubar items`)
    for (const item of items)
      if (!accessibleName(item))
        ctx.fail('menubar-item-name', `${describeElement(item)} has no name`)
    const stops = items.filter((item) => item.tabIndex >= 0)
    if (stops.length !== 1)
      ctx.fail(
        'menubar-roving',
        `${stops.length} menubar items are in the tab sequence, expected 1`
      )

    const vertical = bar.getAttribute('aria-orientation') === 'vertical'
    const next = vertical ? '{ArrowDown}' : `{${ctx.inlineNext}}`
    const previous = vertical ? '{ArrowUp}' : `{${ctx.inlinePrevious}}`
    items[0]!.focus()
    await ctx.press(next)
    if (active() !== items[1])
      ctx.fail('menubar-next', `${next} focused ${describeElement(active())}`)
    await ctx.press(previous)
    if (active() !== items[0])
      ctx.fail('menubar-previous', `${previous} focused ${describeElement(active())}`)
    await ctx.press(previous)
    if (active() !== items.at(-1))
      ctx.fail('menubar-wrap', `${previous} on the first item focused ${describeElement(active())}`)
    await ctx.press('{Home}')
    if (active() !== items[0]) ctx.fail('menubar-home', `Home focused ${describeElement(active())}`)
    await ctx.press('{End}')
    if (active() !== items.at(-1))
      ctx.fail('menubar-end', `End focused ${describeElement(active())}`)

    const parent = items.find(
      (item) =>
        item.getAttribute('aria-haspopup') === 'menu' ||
        item.getAttribute('aria-haspopup') === 'true'
    )
    if (vertical || !parent) return
    parent.focus()
    await ctx.press('{ArrowDown}')
    if (parent.getAttribute('aria-expanded') !== 'true')
      return ctx.fail(
        'menubar-open',
        `ArrowDown did not open the menu of ${describeElement(parent)}`
      )
    const menu = await waitFor(() => {
      const owned = idref(parent, 'aria-controls')
      return owned && isVisible(owned) ? owned : null
    })
    if (!menu || menu.getAttribute('role') !== 'menu')
      return ctx.fail('menubar-controls', `${describeElement(parent)} does not control a menu`)
    const first = Array.from(menu.querySelectorAll<HTMLElement>(ITEM)).find(isVisible)
    if (!(await waitFor(() => active() === first)))
      ctx.fail('menubar-first', `opening the menu focused ${describeElement(active())}`)
    await ctx.press('{Escape}')
    if (!(await waitFor(() => parent.getAttribute('aria-expanded') !== 'true')))
      ctx.fail('menubar-escape', 'Escape did not close the menu')
    if (active() !== parent)
      ctx.fail('menubar-escape', `Escape moved focus to ${describeElement(active())}`)
  }
)
