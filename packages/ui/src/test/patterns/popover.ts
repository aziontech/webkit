import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  idref,
  isVisible,
  tabbables,
  waitFor
} from './harness'

export interface PopoverPatternOptions {
  trigger?: string
}

/**
 * A non-modal popover (the WAI-ARIA dialog pattern without the modal trap): the trigger carries
 * `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; Enter opens a named `dialog` that
 * is not `aria-modal`, with focus moved into it when it holds a control; Escape closes it and
 * returns focus to the trigger; Tab past its last control leaves it.
 */
export const describePopoverPattern = definePattern<PopoverPatternOptions>(
  'popover',
  ':container',
  async (root, ctx, options) => {
    const trigger = root.querySelector<HTMLElement>(options.trigger ?? '[aria-haspopup]')
    if (!trigger) return ctx.fail('popover-trigger', 'no trigger with aria-haspopup')
    if (trigger.getAttribute('aria-haspopup') !== 'dialog')
      ctx.fail(
        'popover-haspopup',
        `the trigger has aria-haspopup="${trigger.getAttribute('aria-haspopup')}"`
      )
    if (trigger.getAttribute('aria-expanded') !== 'false')
      ctx.fail('popover-expanded', 'the closed trigger lacks aria-expanded="false"')

    const find = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).find(isVisible) ?? null
    const open = async () => {
      trigger.focus()
      await ctx.press('{Enter}')
      return waitFor(find)
    }
    const panel = await open()
    if (!panel) return ctx.fail('popover-open', 'Enter on the trigger did not open a dialog')
    if (trigger.getAttribute('aria-expanded') !== 'true')
      ctx.fail('popover-expanded', 'the open trigger lacks aria-expanded="true"')
    if (idref(trigger, 'aria-controls') !== panel)
      ctx.fail('popover-controls', 'aria-controls of the trigger does not point at the dialog')
    if (panel.getAttribute('aria-modal') === 'true')
      ctx.fail('popover-modal', 'a popover is non-modal but carries aria-modal="true"')
    if (
      !accessibleName(panel) ||
      !(panel.hasAttribute('aria-label') || panel.hasAttribute('aria-labelledby'))
    )
      ctx.fail('popover-name', 'the dialog is not labelled by aria-labelledby or aria-label')
    const stops = tabbables(panel)
    if (stops.length && !(await waitFor(() => panel.contains(active()))))
      ctx.fail('popover-focus', `opening left focus on ${describeElement(active())}`)

    await ctx.press('{Escape}')
    if (!(await waitFor(() => !find())))
      return ctx.fail('popover-escape', 'Escape did not close it')
    if (!(await waitFor(() => active() === trigger)))
      ctx.fail('popover-focus-return', `Escape returned focus to ${describeElement(active())}`)

    if (!stops.length) return
    const again = await open()
    if (!again) return
    const last = tabbables(again).at(-1)
    last?.focus()
    await ctx.press('{Tab}')
    if (again.contains(active()))
      ctx.fail(
        'popover-tab-out',
        `Tab past the last control stayed on ${describeElement(active())}`
      )
  }
)
