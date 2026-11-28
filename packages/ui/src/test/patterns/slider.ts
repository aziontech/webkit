import { accessibleName, definePattern, describeElement } from './harness'

export interface SliderPatternOptions {
  thumb?: string
}

const read = (el: HTMLElement, attribute: 'min' | 'max' | 'now'): number => {
  if (el instanceof HTMLInputElement) {
    if (attribute === 'now') return Number(el.value)
    return Number(el[attribute] || (attribute === 'min' ? 0 : 100))
  }
  return Number(el.getAttribute(`aria-value${attribute}`))
}

export const describeSliderPattern = definePattern<SliderPatternOptions>(
  'slider',
  'input[type="range"], [role="slider"]',
  async (thumb, ctx) => {
    if (!accessibleName(thumb)) ctx.fail('slider-name', 'the slider has no accessible name')
    if (!(thumb instanceof HTMLInputElement))
      for (const a of ['min', 'max', 'now'] as const)
        if (!thumb.hasAttribute(`aria-value${a}`))
          ctx.fail('slider-values', `${describeElement(thumb)} lacks aria-value${a}`)
    const min = read(thumb, 'min')
    const max = read(thumb, 'max')
    thumb.focus()
    await ctx.press('{Home}')
    if (read(thumb, 'now') !== min)
      ctx.fail('slider-home', `Home set ${read(thumb, 'now')}, expected ${min}`)
    for (const key of ['ArrowUp', ctx.inlineNext]) {
      const before = read(thumb, 'now')
      await ctx.press(`{${key}}`)
      if (!(read(thumb, 'now') > before))
        ctx.fail(`slider-increase`, `${key} did not increase the value (${before})`)
    }
    for (const key of ['ArrowDown', ctx.inlinePrevious]) {
      const before = read(thumb, 'now')
      await ctx.press(`{${key}}`)
      if (!(read(thumb, 'now') < before))
        ctx.fail(`slider-decrease`, `${key} did not decrease the value (${before})`)
    }
    await ctx.press('{End}')
    if (read(thumb, 'now') !== max)
      ctx.fail('slider-end', `End set ${read(thumb, 'now')}, expected ${max}`)
  }
)
