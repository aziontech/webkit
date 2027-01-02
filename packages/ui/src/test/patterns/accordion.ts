import {
  active,
  definePattern,
  describeElement,
  idref,
  isDisabled,
  isVisible,
  type PatternCheck,
  waitFor
} from './harness'

export interface AccordionPatternOptions {
  headers?: string
  heading?: boolean
  arrows?: boolean
}

const checkHeaders: PatternCheck<AccordionPatternOptions> = async (root, ctx, options) => {
  const buttons = Array.from(
    root.querySelectorAll<HTMLElement>(
      options.headers ?? 'button[aria-expanded], [role="button"][aria-expanded]'
    )
  ).filter(isVisible)
  if (!buttons.length) return ctx.fail('accordion-headers', 'no header button with aria-expanded')
  for (const button of buttons) {
    if (button.tagName !== 'BUTTON' && button.getAttribute('role') !== 'button')
      ctx.fail('header-button', `${describeElement(button)} is not a button`)
    if (options.heading !== false && !button.closest('h1, h2, h3, h4, h5, h6, [role="heading"]'))
      ctx.fail('header-heading', `${describeElement(button)} is not inside a heading`)
  }
  const checkPanel = (button: HTMLElement) => {
    const panel = idref(button, 'aria-controls')
    if (!panel)
      return ctx.fail('header-controls', `${describeElement(button)} has no aria-controls panel`)
    if (!isVisible(panel))
      ctx.fail('panel-shown', `the panel of ${describeElement(button)} is hidden while expanded`)
    if (panel.getAttribute('role') === 'region' && idref(panel, 'aria-labelledby') !== button)
      ctx.fail(
        'panel-labelledby',
        `the region of ${describeElement(button)} is not labelled by its header`
      )
  }
  for (const button of buttons)
    if (button.getAttribute('aria-expanded') === 'true') checkPanel(button)

  const enabled = buttons.filter((b) => !isDisabled(b))
  const target = enabled[0]
  if (!target) return
  for (const key of ['{Enter}', ' ']) {
    const before = target.getAttribute('aria-expanded')
    target.focus()
    await ctx.press(key)
    const after = await waitFor(
      () => target.getAttribute('aria-expanded') !== before && target.getAttribute('aria-expanded')
    )
    if (!after) {
      ctx.fail(
        'header-toggle',
        `${key === ' ' ? 'Space' : key} did not toggle ${describeElement(target)}`
      )
      continue
    }
    if (active() !== target)
      ctx.fail('header-focus', `toggling moved focus to ${describeElement(active())}`)
    if (after === 'true') {
      await waitFor(() => isVisible(idref(target, 'aria-controls')))
      checkPanel(target)
    }
  }

  if (!options.arrows || enabled.length < 2) return
  enabled[0]!.focus()
  await ctx.press('{ArrowDown}')
  if (active() !== enabled[1])
    ctx.fail('header-down', `ArrowDown focused ${describeElement(active())}`)
  await ctx.press('{ArrowUp}')
  if (active() !== enabled[0]) ctx.fail('header-up', `ArrowUp focused ${describeElement(active())}`)
  await ctx.press('{End}')
  if (active() !== enabled.at(-1))
    ctx.fail('header-end', `End focused ${describeElement(active())}`)
  await ctx.press('{Home}')
  if (active() !== enabled[0]) ctx.fail('header-home', `Home focused ${describeElement(active())}`)
}

export const describeAccordionPattern = definePattern<AccordionPatternOptions>(
  'accordion',
  ':container',
  checkHeaders
)

export const describeDisclosurePattern = definePattern<Omit<AccordionPatternOptions, 'heading'>>(
  'disclosure',
  ':container',
  (root, ctx, options) => checkHeaders(root, ctx, { ...options, heading: false })
)
