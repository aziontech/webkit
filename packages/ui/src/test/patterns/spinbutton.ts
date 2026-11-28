import { accessibleName, definePattern } from './harness'

const read = (el: HTMLElement): number =>
  el instanceof HTMLInputElement ? Number(el.value) : Number(el.getAttribute('aria-valuenow'))

const bound = (el: HTMLElement, which: 'min' | 'max'): number | null => {
  const raw = el instanceof HTMLInputElement ? el[which] : el.getAttribute(`aria-value${which}`)
  return raw === '' || raw === null ? null : Number(raw)
}

export const describeSpinbuttonPattern = definePattern<object>(
  'spinbutton',
  'input[type="number"], [role="spinbutton"]',
  async (control, ctx) => {
    if (!accessibleName(control))
      ctx.fail('spinbutton-name', 'the spinbutton has no accessible name')
    if (!(control instanceof HTMLInputElement) && !control.hasAttribute('aria-valuenow'))
      ctx.fail('spinbutton-value', 'the spinbutton lacks aria-valuenow')
    control.focus()
    const start = read(control)
    await ctx.press('{ArrowUp}')
    const up = read(control)
    if (!(up > (Number.isNaN(start) ? -Infinity : start)))
      ctx.fail('spinbutton-up', `ArrowUp did not increase the value (${start} to ${up})`)
    await ctx.press('{ArrowDown}')
    if (!(read(control) < up))
      ctx.fail('spinbutton-down', `ArrowDown did not decrease the value (${up})`)
    const min = bound(control, 'min')
    const max = bound(control, 'max')
    if (min !== null && !(control instanceof HTMLInputElement)) {
      await ctx.press('{Home}')
      if (read(control) !== min)
        ctx.fail('spinbutton-home', `Home set ${read(control)}, expected ${min}`)
    }
    if (max !== null && !(control instanceof HTMLInputElement)) {
      await ctx.press('{End}')
      if (read(control) !== max)
        ctx.fail('spinbutton-end', `End set ${read(control)}, expected ${max}`)
    }
  }
)
