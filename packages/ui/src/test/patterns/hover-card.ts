import {
  active,
  definePattern,
  describeElement,
  idref,
  isVisible,
  tabbables,
  waitFor
} from './harness'

export interface HoverCardPatternOptions {
  trigger?: string
}

/**
 * A hover card (a rich, non-modal tooltip; WCAG 1.4.13 content on hover or focus): keyboard focus
 * on the trigger shows the card, the trigger is described by it, the card is no modal dialog,
 * Tab moves into a card that holds a control, and Escape hides it with focus on the trigger.
 */
export const describeHoverCardPattern = definePattern<HoverCardPatternOptions>(
  'hover-card',
  ':container',
  async (root, ctx, options) => {
    const trigger = root.querySelector<HTMLElement>(
      options.trigger ?? 'a[href], button, [tabindex="0"]'
    )
    if (!trigger) return ctx.fail('hovercard-trigger', 'no focusable trigger')
    const card = () => {
      const described = idref(trigger, 'aria-describedby')
      return described && isVisible(described) ? described : null
    }
    trigger.focus()
    await ctx.press('{Shift}')
    const shown = await waitFor(card, 2500)
    if (!shown)
      return ctx.fail(
        'hovercard-focus',
        'focusing the trigger did not show a card it is described by'
      )
    if (shown.getAttribute('aria-modal') === 'true' || shown.getAttribute('role') === 'dialog')
      ctx.fail('hovercard-role', 'the card is announced as a dialog')
    if (active() !== trigger)
      ctx.fail('hovercard-focus', `showing the card moved focus to ${describeElement(active())}`)

    const inside = tabbables(shown)
    if (inside.length) {
      await ctx.press('{Tab}')
      if (active() !== inside[0])
        ctx.fail('hovercard-tab-in', `Tab from the trigger focused ${describeElement(active())}`)
      trigger.focus()
      await waitFor(card, 2500)
    }
    await ctx.press('{Escape}')
    if (!(await waitFor(() => !card())))
      ctx.fail('hovercard-escape', 'Escape did not hide the card')
    if (active() !== trigger)
      ctx.fail('hovercard-escape', `Escape moved focus to ${describeElement(active())}`)
  }
)
