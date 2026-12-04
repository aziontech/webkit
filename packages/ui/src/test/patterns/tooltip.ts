import { active, definePattern, describeElement, idref, isVisible, waitFor } from './harness'

export interface TooltipPatternOptions {
  trigger?: string
}

export const describeTooltipPattern = definePattern<TooltipPatternOptions>(
  'tooltip',
  ':container',
  async (root, ctx, options) => {
    const trigger = root.querySelector<HTMLElement>(
      options.trigger ?? 'button, a[href], input, [tabindex="0"]'
    )
    if (!trigger) return ctx.fail('tooltip-trigger', 'no focusable trigger')
    const find = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[role="tooltip"]')).find(isVisible) ?? null
    trigger.focus()
    await ctx.press('{Shift}')
    const tip = await waitFor(find, 2500)
    if (!tip) return ctx.fail('tooltip-focus', 'focusing the trigger did not show a role="tooltip"')
    const described = idref(trigger, 'aria-describedby')
    if (!described || !(described === tip || described.contains(tip) || tip.contains(described)))
      ctx.fail('tooltip-describedby', 'the trigger is not described by the tooltip')
    await ctx.press('{Escape}')
    if (!(await waitFor(() => !find())))
      ctx.fail('tooltip-escape', 'Escape did not hide the tooltip')
    if (active() !== trigger)
      ctx.fail('tooltip-escape', `Escape moved focus to ${describeElement(active())}`)
  }
)
