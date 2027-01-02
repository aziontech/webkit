import './reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import type { Component } from 'vue'

import ApplicationSceneBand from '../../examples/assets-console-application-scene/band.vue'
import ApplicationSceneDefault from '../../examples/assets-console-application-scene/default.vue'
import TraceSceneDefault from '../../examples/assets-console-trace-scene/default.vue'
import ConsoleShowcaseDefault from '../../examples/console-showcase-section/default.vue'
import MarqueeDefault from '../../examples/marquee/default.vue'
import MediaTileDefault from '../../examples/media-tile/default.vue'
import MediaTileUnpadded from '../../examples/media-tile/unpadded.vue'
import Marquee from '../components/marketing/marquee/marquee.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

async function parkPointer() {
  const spot = document.createElement('div')
  spot.dataset['testid'] = 'pointer-spot'
  spot.style.cssText = 'position: fixed; left: 0; top: 0; width: 8px; height: 8px'
  document.body.append(spot)
  await userEvent.hover(spot)
  spot.remove()
}

async function mountAt(component: Component, width: number) {
  await page.viewport(width, 900)
  await vi.waitFor(() => expect(window.matchMedia(`(width: ${width}px)`).matches).toBe(true))
  await parkPointer()
  const view = render(component)
  await frame()
  await frame()
  return view.container as HTMLElement
}

const box = (el: Element) => el.getBoundingClientRect()

const visible = (el: Element) => {
  const rect = box(el)
  return rect.width > 0 && rect.height > 0
}

afterEach(async () => {
  await commands.emulateMedia({ reducedMotion: null })
  await page.viewport(414, 896)
})

describe('marketing element layouts (styled)', () => {
  it.each([320, 390])(
    'Marquee under reduced motion shows each mark once, inside the screen, at %ipx',
    async (width) => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      const root = await mountAt(MarqueeDefault, width)
      const marks = await vi.waitFor(() => {
        const found = Array.from(root.querySelectorAll('svg[data-mark]')).filter(visible)
        expect(found.length).toBeGreaterThan(0)
        return found
      })
      const names = marks.map((mark) => mark.getAttribute('data-mark'))
      expect(new Set(names).size).toBe(names.length)
      for (const mark of marks) {
        expect(box(mark).left).toBeGreaterThanOrEqual(0)
        expect(box(mark).right).toBeLessThanOrEqual(width)
      }
    }
  )

  it.each(['ltr', 'rtl'])(
    'Marquee centres its still marks and a wrapped label on one axis in %s',
    async (dir) => {
      await commands.emulateMedia({ reducedMotion: 'reduce' })
      await page.viewport(390, 900)
      const view = render(Marquee, {
        props: {
          label: 'Trusted by teams running critical workloads in production',
          marks: ['itau', 'itau-unknown']
        },
        attrs: { dir }
      })
      const root = view.getByTestId('marquee')
      const strip = root.querySelector('ul')!
      await vi.waitFor(() => expect(box(strip.children[0]!).width).toBeGreaterThan(0))
      expect(getComputedStyle(strip).paddingInlineEnd).toBe('0px')
      const label = root.querySelector('[data-slot="eyebrow"]')!
      expect(getComputedStyle(label).textAlign).toBe('center')
      const centre = (el: Element) => (box(el).left + box(el).right) / 2
      const columns = (centre(strip.children[0]!) + centre(strip.children[1]!)) / 2
      expect(Math.abs(columns - centre(root))).toBeLessThanOrEqual(1)
    }
  )

  it.each([
    ['padded', MediaTileDefault],
    ['unpadded', MediaTileUnpadded]
  ] as const)('MediaTile centres its %s scene in the frame on a phone', async (_name, example) => {
    const root = await mountAt(example, 390)
    const tileFrame = root.querySelector('[data-testid="media-tile__frame"]')!
    const media = await vi.waitFor(() => {
      const found = root.querySelector('[data-testid="media-tile__media"]')!.firstElementChild
      expect(found && visible(found)).toBe(true)
      return found!
    })
    const middle = (el: Element) => (box(el).top + box(el).bottom) / 2
    expect(box(tileFrame).height).toBeGreaterThan(box(media).height + 16)
    expect(Math.abs(middle(media) - middle(tileFrame))).toBeLessThanOrEqual(1)
  })

  it.each([
    ['three views', ConsoleShowcaseDefault, 1, false],
    ['four views', ApplicationSceneDefault, 2, true]
  ] as const)(
    'ConsoleShowcaseSection lays %s out in full rows on a phone',
    async (_name, example, rows, even) => {
      for (const width of [320, 390]) {
        const root = await mountAt(example, width)
        const group = root.querySelector('[role="radiogroup"]')!
        const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]'))
        const options = radios.map(box)
        expect(new Set(options.map((option) => Math.round(option.top))).size).toBe(rows)
        const start = Math.min(...options.map((option) => option.left))
        const end = Math.max(...options.map((option) => option.right))
        const style = getComputedStyle(group)
        const inner = {
          left: box(group).left + group.clientLeft + parseFloat(style.paddingLeft),
          right: box(group).right - group.clientLeft - parseFloat(style.paddingRight)
        }
        expect(Math.abs(start - inner.left)).toBeLessThanOrEqual(1)
        expect(Math.abs(end - inner.right)).toBeLessThanOrEqual(1)
        for (const radio of radios) expect(radio.scrollWidth).toBeLessThanOrEqual(radio.clientWidth)
        if (even) {
          const widths = options.map((option) => option.width)
          expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
        }
        cleanup()
      }
    }
  )

  it('console scenes clip their page at a row on a phone instead of fading through it', async () => {
    const root = await mountAt(TraceSceneDefault, 390)
    const page = await vi.waitFor(() => {
      const found = root.querySelector<HTMLElement>('[data-testid="console-trace-scene__page"]')
      expect(found).not.toBeNull()
      expect(found!.style.clipPath).toContain('inset(')
      return found!
    })
    expect(getComputedStyle(page).maskImage).toBe('none')
  })

  it('the trace scene gives its phone height to the spans, not the search and view switcher', async () => {
    const root = await mountAt(TraceSceneDefault, 390)
    const trace = await vi.waitFor(() => {
      const found = root.querySelector(
        '[data-testid="console-trace-scene__page"] [data-testid="trace"]'
      )
      expect(found).not.toBeNull()
      return found!
    })
    expect(visible(trace.querySelector('[data-testid="trace__search"]')!)).toBe(false)
    expect(visible(trace.querySelector('[data-testid="trace__view"]')!)).toBe(false)
  })

  it('the application scene keeps its save bar off the rows on a phone', async () => {
    const root = await mountAt(ApplicationSceneBand, 390)
    await vi.waitFor(() =>
      expect(root.querySelector('[data-testid="console-application-scene__page"]')).not.toBeNull()
    )
    for (const bar of root.querySelectorAll(
      '[data-testid="console-application-scene__save-bar"]'
    )) {
      expect(visible(bar)).toBe(false)
    }
  })
})
