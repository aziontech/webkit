import { accessibleName, active, definePattern, describeElement } from './harness'

const state = (el: HTMLElement): string =>
  el instanceof HTMLInputElement
    ? el.indeterminate
      ? 'mixed'
      : String(el.checked)
    : (el.getAttribute('aria-checked') ?? '')

export const describeCheckboxPattern = definePattern<object>(
  'checkbox',
  'input[type="checkbox"]:not([role="switch"]), [role="checkbox"]',
  async (control, ctx) => {
    if (!accessibleName(control)) ctx.fail('checkbox-name', 'the checkbox has no accessible name')
    if (
      !(control instanceof HTMLInputElement) &&
      !['true', 'false', 'mixed'].includes(state(control))
    )
      ctx.fail('checkbox-checked', 'the checkbox lacks aria-checked')
    control.focus()
    if (active() !== control)
      return ctx.fail('checkbox-focus', `${describeElement(control)} is not focusable`)
    const before = state(control)
    await ctx.press(' ')
    if (state(control) === before) ctx.fail('checkbox-space', 'Space did not toggle the checkbox')
    await ctx.press(' ')
    if (state(control) === 'mixed' || (before !== 'mixed' && state(control) !== before))
      ctx.fail('checkbox-space', 'a second Space did not toggle the checkbox back')
  }
)
