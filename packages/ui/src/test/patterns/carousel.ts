import {
  accessibleName,
  active,
  definePattern,
  describeElement,
  isDisabled,
  isVisible,
  tabbables,
  waitFor
} from './harness'

export interface CarouselPatternOptions {
  /** Selector of the control that shows the next slide; defaults to the button named "Next…". */
  next?: string
  /** Selector of the control that shows the previous slide; defaults to the button named "Previous…". */
  previous?: string
}

const ROTATION = /\b(pause|stop|play|start)\b/i

const scrollOf = (el: HTMLElement | null): number => (el ? Math.abs(el.scrollLeft) : 0)

const scroller = (root: HTMLElement, slide: HTMLElement): HTMLElement | null => {
  let el = slide.parentElement
  while (el && el !== root.parentElement) {
    if (el.scrollWidth > el.clientWidth + 1) return el
    el = el.parentElement
  }
  return null
}

const findControl = (root: HTMLElement, selector: string | undefined, name: RegExp) =>
  selector
    ? root.querySelector<HTMLElement>(selector)
    : (Array.from(root.querySelectorAll<HTMLElement>('button, [role="button"]')).find(
        (b) => (isVisible(b) || isDisabled(b)) && name.test(accessibleName(b))
      ) ?? null)

/**
 * The WAI-ARIA carousel pattern (https://www.w3.org/WAI/ARIA/apg/patterns/carousel/): a named
 * container with `aria-roledescription="carousel"`, slides named and described as slides, real
 * buttons for previous and next that move the slides, and, when the carousel rotates on its own,
 * a rotation control first in the tab order.
 */
export const describeCarouselPattern = definePattern<CarouselPatternOptions>(
  'carousel',
  '[aria-roledescription="carousel"]',
  async (root, ctx, options) => {
    const tag = root.tagName.toLowerCase()
    const role = root.getAttribute('role')
    if (!(tag === 'section' || role === 'region' || role === 'group'))
      ctx.fail('carousel-role', `${describeElement(root)} is not a region or group`)
    if (!root.hasAttribute('aria-label') && !root.hasAttribute('aria-labelledby'))
      ctx.fail('carousel-name', 'the carousel has no aria-label or aria-labelledby')

    const slides = Array.from(
      root.querySelectorAll<HTMLElement>('[aria-roledescription="slide"]')
    ).filter((s) => s.isConnected)
    if (slides.length < 2) return ctx.fail('carousel-slides', `found ${slides.length} slides`)
    for (const slide of slides) {
      if (!slide.hasAttribute('aria-label') && !slide.hasAttribute('aria-labelledby'))
        ctx.fail('slide-name', `${describeElement(slide)} has no aria-label or aria-labelledby`)
      const slideRole = slide.getAttribute('role') ?? slide.tagName.toLowerCase()
      if (!['group', 'tabpanel', 'li'].includes(slideRole))
        ctx.fail('slide-role', `${describeElement(slide)} is not a group, tabpanel or list item`)
    }

    const stops = tabbables(root)
    const rotation = stops.find((s) => ROTATION.test(accessibleName(s)))
    if (rotation && stops[0] !== rotation)
      ctx.fail('carousel-rotation-first', 'the rotation control is not the first tab stop')

    const next = findControl(root, options.next, /next/i)
    const previous = findControl(root, options.previous, /prev/i)
    for (const [control, label] of [
      [next, 'next'],
      [previous, 'previous']
    ] as const) {
      if (!control) {
        ctx.fail(`carousel-${label}`, `no ${label} slide control`)
        continue
      }
      if (control.tagName !== 'BUTTON' && control.getAttribute('role') !== 'button')
        ctx.fail(`carousel-${label}`, `${describeElement(control)} is not a button`)
      if (!accessibleName(control))
        ctx.fail(`carousel-${label}`, `the ${label} control has no name`)
    }

    const track = scroller(root, slides[0]!)
    if (!track || !next) return
    if (!(await waitFor(() => !isDisabled(next))))
      return ctx.fail('carousel-next-enabled', 'the slides overflow but next is disabled')
    const start = scrollOf(track)
    next.focus()
    await ctx.press('{Enter}')
    if (!(await waitFor(() => scrollOf(track) > start + 1)))
      ctx.fail('carousel-next-moves', 'Enter on the next control did not move the slides')
    if (active() !== next)
      ctx.fail('carousel-next-focus', `Enter on next moved focus to ${describeElement(active())}`)
    if (previous && !isDisabled(previous)) {
      const moved = scrollOf(track)
      previous.focus()
      await ctx.press('{Enter}')
      if (!(await waitFor(() => scrollOf(track) < moved - 1)))
        ctx.fail('carousel-previous-moves', 'Enter on the previous control did not move back')
    }
  }
)
