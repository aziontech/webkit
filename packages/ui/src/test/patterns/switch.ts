import { accessibleName, active, definePattern, describeElement } from './harness'

const on = (el: HTMLElement): boolean =>
  el instanceof HTMLInputElement ? el.checked : el.getAttribute('aria-checked') === 'true'

export const describeSwitchPattern = definePattern<object>(
  'switch',
  '[role="switch"]',
  async (control, ctx) => {
    if (!accessibleName(control)) ctx.fail('switch-name', 'the switch has no accessible name')
    if (
      !(control instanceof HTMLInputElement) &&
      !['true', 'false'].includes(control.getAttribute('aria-checked') ?? '')
    )
      ctx.fail('switch-checked', 'the switch lacks aria-checked')
    control.focus()
    if (active() !== control)
      return ctx.fail('switch-focus', `${describeElement(control)} is not focusable`)
    const before = on(control)
    await ctx.press(' ')
    if (on(control) === before) ctx.fail('switch-space', 'Space did not toggle the switch')
    await ctx.press(' ')
    if (on(control) !== before)
      ctx.fail('switch-space', 'a second Space did not toggle the switch back')
  }
)
