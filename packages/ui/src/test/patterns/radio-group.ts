import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  isDisabled,
  isVisible
} from './harness'

export interface RadioGroupPatternOptions {
  orientation?: 'horizontal' | 'vertical'
}

const checked = (radio: HTMLElement): boolean =>
  radio instanceof HTMLInputElement ? radio.checked : radio.getAttribute('aria-checked') === 'true'

export const describeRadioGroupPattern = definePattern<RadioGroupPatternOptions>(
  'radio group',
  '[role="radiogroup"]',
  async (root, ctx) => {
    if (
      !accessibleName(root) ||
      !(root.hasAttribute('aria-label') || root.hasAttribute('aria-labelledby'))
    )
      ctx.fail('radiogroup-name', 'the radio group has no aria-label or aria-labelledby')
    const radios = Array.from(
      root.querySelectorAll<HTMLElement>('[role="radio"], input[type="radio"]')
    ).filter((r) => isVisible(r) || (r instanceof HTMLInputElement && r.isConnected))
    if (radios.length < 2) return ctx.fail('radio-count', `found ${radios.length} radios`)
    for (const radio of radios) {
      if (!accessibleName(radio)) ctx.fail('radio-name', `${describeElement(radio)} has no name`)
      if (
        !(radio instanceof HTMLInputElement) &&
        !['true', 'false'].includes(radio.getAttribute('aria-checked') ?? '')
      )
        ctx.fail('radio-checked', `${describeElement(radio)} lacks aria-checked`)
    }
    const enabled = radios.filter((r) => !isDisabled(r))
    if (enabled.length < 2) return
    const custom = !(radios[0] instanceof HTMLInputElement)
    if (custom) {
      const stop = enabled.find(checked) ?? enabled[0]!
      const stops = radios.filter((r) => r.tabIndex >= 0)
      if (stops.length !== 1 || stops[0] !== stop)
        ctx.fail(
          'radio-roving',
          `${stops.length} radios are in the tab sequence, expected only ${describeElement(stop)}`
        )
    }

    const start = enabled.find(checked) ?? enabled[0]!
    const at = (i: number) => enabled[(i + enabled.length) % enabled.length]!
    const index = enabled.indexOf(start)
    start.focus()
    for (const [key, offset] of [
      ['{ArrowDown}', 1],
      ['{ArrowUp}', 0],
      [`{${ctx.inlineNext}}`, 1],
      [`{${ctx.inlinePrevious}}`, 0]
    ] as const) {
      await ctx.press(key)
      const expected = at(index + offset)
      if (active() !== expected) {
        ctx.fail(
          `radio-${key.slice(1, -1).toLowerCase()}`,
          `${key} focused ${describeElement(active())}, expected ${describeElement(expected)}`
        )
        expected.focus()
      } else if (!checked(expected))
        ctx.fail(
          'radio-arrow-checks',
          `${key} moved focus without checking ${describeElement(expected)}`
        )
    }
    for (let i = enabled.indexOf(active() as HTMLElement); i < enabled.length - 1; i++)
      await ctx.press('{ArrowDown}')
    await ctx.press('{ArrowDown}')
    if (active() !== at(0))
      ctx.fail('radio-wrap', `ArrowDown on the last radio focused ${describeElement(active())}`)
  }
)
