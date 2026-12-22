import { fireEvent, render } from '@testing-library/vue'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'

import Both from '../../../../examples/scroll-area/both.vue'
import Default from '../../../../examples/scroll-area/default.vue'
import Horizontal from '../../../../examples/scroll-area/horizontal.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import ScrollArea from './scroll-area.vue'

/**
 * The unit env loads no Tailwind, so the component's overflow utilities do not
 * resolve. This fixture sheet re-declares exactly what those utilities mean,
 * keyed off the component's own data-orientation attribute, plus a fixed
 * 100×100 viewport and 500×500 content so overflow is real in the browser.
 * Scroll math (scrollTop/scrollLeft, clamping) is the browser's own.
 */
const FIXTURE_CSS = `
  .scroll-fixture { height: 100px; width: 100px; }
  .scroll-fixture[data-orientation='vertical'] { overflow-y: auto; overflow-x: hidden; }
  .scroll-fixture[data-orientation='horizontal'] { overflow-x: auto; overflow-y: hidden; }
  .scroll-fixture[data-orientation='both'] { overflow: auto; }
  .scroll-content { height: 500px; width: 500px; }
`

/**
 * Scroll offsets are compared within a pixel: the browser-mode harness scales
 * its test iframe to fit the page (a CSS transform), and Firefox snaps scroll
 * offsets to device pixels under that scale (40 reads back as 39.82). The
 * component's step is still exact; only the read-back is rounded.
 */
const expectOffset = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThan(1)

let fixtureSheet: globalThis.HTMLStyleElement

beforeAll(() => {
  fixtureSheet = document.createElement('style')
  fixtureSheet.textContent = FIXTURE_CSS
  document.head.appendChild(fixtureSheet)
})

afterAll(() => {
  fixtureSheet.remove()
})

const host = (props: Record<string, unknown> = {}) =>
  defineComponent({
    components: { ScrollArea },
    setup() {
      return { props }
    },
    template: `
      <ScrollArea class="scroll-fixture" v-bind="props">
        <div class="scroll-content">Deployment log output</div>
      </ScrollArea>
    `
  })

const area = (view: ReturnType<typeof render>, testId = 'scroll-area') => view.getByTestId(testId)

describe('ScrollArea', () => {
  describe('layout viewport and keyboard scrolling', () => {
    // ---- Anatomy ----------------------------------------------------------------
    it('renders a focusable viewport with the default testid and vertical orientation', async () => {
      const view = render(host())

      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.getAttribute('tabindex')).toBe('0'))
      expect(viewport.getAttribute('data-orientation')).toBe('vertical')
      expect(viewport.hasAttribute('aria-label')).toBe(false)
      expect(viewport.textContent).toContain('Deployment log output')
    })

    it('drops its tab stop while the content fits, and takes it back once it overflows', async () => {
      const view = render(
        defineComponent({
          components: { ScrollArea },
          template: `
            <ScrollArea class="scroll-fixture">
              <p>First line</p>
            </ScrollArea>
          `
        })
      )
      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.hasAttribute('tabindex')).toBe(false))

      const tall = document.createElement('div')
      tall.className = 'scroll-content'
      viewport.appendChild(tall)
      await vi.waitFor(() => expect(viewport.getAttribute('tabindex')).toBe('0'))

      tall.remove()
      await vi.waitFor(() => expect(viewport.hasAttribute('tabindex')).toBe(false))
    })

    it('is no tab stop while it holds a focusable control, even when it scrolls (R2-A-7)', async () => {
      const view = render(
        defineComponent({
          components: { ScrollArea },
          template: `
            <ScrollArea class="scroll-fixture">
              <div class="scroll-content"><p>Long text</p></div>
            </ScrollArea>
          `
        })
      )
      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.getAttribute('tabindex')).toBe('0'))
      const link = document.createElement('a')
      link.href = '#more'
      link.textContent = 'More'
      viewport.appendChild(link)
      await vi.waitFor(() => expect(viewport.hasAttribute('tabindex')).toBe(false))
      link.remove()
      await vi.waitFor(() => expect(viewport.getAttribute('tabindex')).toBe('0'))
    })

    it('draws the same 2px focus ring as its sibling regions (A7-R3-15)', () => {
      const view = render(
        defineComponent({
          components: { ScrollArea },
          template: `<ScrollArea class="scroll-fixture"><p>Text</p></ScrollArea>`
        })
      )
      const classes = area(view).classList
      expect(classes.contains('focus-ring-offset')).toBe(true)
      expect(classes.contains('data-[fade]:focus-visible:inset-ring-2')).toBe(true)
    })

    it('keeps its tab stop while its only control is hidden by CSS or out of the Tab order (A7-R3-8)', async () => {
      const view = render(
        defineComponent({
          components: { ScrollArea },
          data: () => ({ shown: false }),
          template: `
            <ScrollArea class="scroll-fixture">
              <div class="scroll-content">
                <a v-show="shown" href="#more">More</a>
                <button type="button" tabindex="-1">Skip</button>
              </div>
            </ScrollArea>
          `
        })
      )
      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.getAttribute('tabindex')).toBe('0'))
      viewport.querySelector<HTMLElement>('a')!.style.display = ''
      await vi.waitFor(() => expect(viewport.hasAttribute('tabindex')).toBe(false))
    })

    it('reads no layout while it hydrates and measures from its size observer (R1-F15-3)', async () => {
      // A layout read during hydration forces a synchronous layout inside the page's
      // hydration task (Lighthouse TBT on the docs component pages). The observer's first
      // callback arrives after the browser's own layout.
      const app = () =>
        createSSRApp({
          render: () =>
            h(ScrollArea, { class: 'scroll-fixture', fade: true }, () =>
              h('a', { href: '#first' }, 'First link')
            )
        })
      const container = document.createElement('div')
      container.innerHTML = await renderToString(app())
      document.body.appendChild(container)
      const reads = vi.spyOn(Element.prototype, 'scrollHeight', 'get')
      try {
        const mounted = app()
        mounted.mount(container)
        await nextTick()
        await nextTick()
        expect(reads).not.toHaveBeenCalled()
        const viewport = container.querySelector<HTMLElement>('[data-testid="scroll-area"]')!
        // The link drops the tab stop from the attribute-only pass at mount (A7-R3-8), before
        // the observer's first tick, so wait for the observer's measurement itself.
        await vi.waitFor(() => expect(reads).toHaveBeenCalled())
        expect(viewport.hasAttribute('tabindex')).toBe(false)
        mounted.unmount()
      } finally {
        reads.mockRestore()
        container.remove()
      }
    })

    it('measures in the mount flush on a client-only mount, so a list opens settled (R1-F16-1)', async () => {
      // An overlay list (Select, MultiSelect) mounts on the client: waiting for the size
      // observer would add a second render after the browser lays it out.
      const view = render(
        defineComponent({
          components: { ScrollArea },
          template: `
            <ScrollArea class="scroll-fixture" fade>
              <a href="#first">First link</a>
            </ScrollArea>
          `
        })
      )
      await nextTick()
      expect(area(view).hasAttribute('tabindex')).toBe(false)
    })

    it('keeps its tab stop in server markup, before hydration can measure the content', async () => {
      // A prerendered page shows the server markup until hydration runs, and the server
      // cannot measure overflow: a scrollable region without a tab stop there is
      // unreachable by keyboard (axe scrollable-region-focusable) until the client mounts.
      const app = () =>
        createSSRApp({
          render: () =>
            h(ScrollArea, { class: 'scroll-fixture' }, () =>
              h('div', { class: 'scroll-content' }, h('button', { disabled: true }, 'Install'))
            )
        })
      const container = document.createElement('div')
      container.innerHTML = await renderToString(app())
      document.body.appendChild(container)
      try {
        const viewport = container.querySelector<HTMLElement>('[data-testid="scroll-area"]')!
        expect(viewport.scrollHeight).toBeGreaterThan(viewport.clientHeight)
        expect(viewport.getAttribute('tabindex')).toBe('0')
        await expectNoA11yViolations(container)

        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const mounted = app()
        mounted.mount(container)
        expect(warn.mock.calls.flat().join(' ')).not.toMatch(/mismatch/i)
        warn.mockRestore()
        await vi.waitFor(() => expect(viewport.getAttribute('tabindex')).toBe('0'))
        mounted.unmount()
      } finally {
        container.remove()
      }
    })

    it('drops the server tab stop once hydration measures content that fits', async () => {
      const app = () =>
        createSSRApp({
          render: () =>
            h(ScrollArea, { class: 'scroll-fixture' }, () => h('a', { href: '#a' }, 'A'))
        })
      const container = document.createElement('div')
      container.innerHTML = await renderToString(app())
      document.body.appendChild(container)
      try {
        const viewport = container.querySelector<HTMLElement>('[data-testid="scroll-area"]')!
        expect(viewport.getAttribute('tabindex')).toBe('0')
        const mounted = app()
        mounted.mount(container)
        await vi.waitFor(() => expect(viewport.hasAttribute('tabindex')).toBe(false))
        mounted.unmount()
      } finally {
        container.remove()
      }
    })

    it('a consumer data-testid override wins over the fallback', () => {
      const view = render(host({ 'data-testid': 'build-log' }))
      expect(area(view, 'build-log')).toBeTruthy()
    })

    it('a consumer tabindex override wins over the default tab stop', () => {
      const view = render(host({ tabindex: '-1' }))
      expect(area(view).getAttribute('tabindex')).toBe('-1')
    })

    it('forwards consumer role and aria attributes to the viewport', () => {
      const view = render(host({ role: 'log', 'aria-live': 'polite', id: 'build-log' }))
      const viewport = area(view)
      expect(viewport.getAttribute('role')).toBe('log')
      expect(viewport.getAttribute('aria-live')).toBe('polite')
      expect(viewport.id).toBe('build-log')
    })

    it('forwards consumer listeners: a scroll handler fires when the viewport scrolls', async () => {
      const onScroll = vi.fn()
      const view = render(host({ onScroll }))
      const viewport = area(view)

      viewport.scrollTop = 60
      await vi.waitFor(() => expect(onScroll).toHaveBeenCalled())
    })

    it('keeps its own keyboard handling alongside a consumer keydown listener', async () => {
      const onKeydown = vi.fn()
      const view = render(host({ onKeydown }))
      const viewport = area(view)

      await fireEvent.keyDown(viewport, { key: 'ArrowDown' })
      expect(onKeydown).toHaveBeenCalledTimes(1)
      expectOffset(viewport.scrollTop, 40)
    })

    it('merges a consumer class onto the viewport without losing the component classes', () => {
      const view = render(host({ class: 'consumer-class' }))
      const viewport = area(view)
      expect(viewport.classList.contains('consumer-class')).toBe(true)
      expect(viewport.classList.contains('scroll-fixture')).toBe(true)
      expect(viewport.classList.contains('relative')).toBe(true)
    })

    it.each(['vertical', 'horizontal', 'both'] as const)(
      'mirrors orientation=%s onto data-orientation',
      (orientation) => {
        const view = render(host({ orientation }))
        expect(area(view).getAttribute('data-orientation')).toBe(orientation)
      }
    )

    it('sets aria-label from the prop when provided', () => {
      const view = render(host({ ariaLabel: 'Deployment log' }))
      expect(area(view).getAttribute('aria-label')).toBe('Deployment log')
    })

    it('exposes a named viewport as a region, so its name reaches a screen reader', async () => {
      const view = render(host({ ariaLabel: 'Deployment log' }))
      expect(view.getByRole('region', { name: 'Deployment log' })).toBe(area(view))
      await expectNoA11yViolations(view.container)
    })

    it('leaves an unnamed viewport without a role', () => {
      const view = render(host())
      expect(area(view).hasAttribute('role')).toBe(false)
    })

    // ---- Keyboard scrolling: vertical ----------------------------------------------
    it('ArrowDown / ArrowUp scroll the viewport by the 40px step and prevent default', async () => {
      const view = render(host())
      const viewport = area(view)
      expect(viewport.scrollTop).toBe(0)

      const down = new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true
      })
      viewport.dispatchEvent(down)
      expectOffset(viewport.scrollTop, 40)
      // A handled key claims the event so the page does not double-scroll.
      expect(down.defaultPrevented).toBe(true)

      await fireEvent.keyDown(viewport, { key: 'ArrowDown' })
      expectOffset(viewport.scrollTop, 80)

      const up = new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true })
      viewport.dispatchEvent(up)
      expectOffset(viewport.scrollTop, 40)
      expect(up.defaultPrevented).toBe(true)
    })

    it('leaves the keys of a field inside the viewport alone', async () => {
      const view = render(
        defineComponent({
          components: { ScrollArea },
          template: `
            <ScrollArea class="scroll-fixture">
              <div class="scroll-content"><input aria-label="Filter" value="api" /></div>
            </ScrollArea>
          `
        })
      )
      const viewport = area(view)
      const field = view.getByRole('textbox')
      for (const key of ['ArrowDown', 'Home', 'End', 'PageDown']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
        field.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
      }
      expect(viewport.scrollTop).toBe(0)
    })

    it('PageDown / PageUp scroll by one viewport height', async () => {
      const view = render(host())
      const viewport = area(view)
      const page = viewport.clientHeight
      expect(page).toBeGreaterThan(0)

      await fireEvent.keyDown(viewport, { key: 'PageDown' })
      expectOffset(viewport.scrollTop, page)

      await fireEvent.keyDown(viewport, { key: 'PageUp' })
      expect(viewport.scrollTop).toBe(0)
    })

    it('End jumps to the maximum scroll offset and Home returns to the top', async () => {
      const view = render(host())
      const viewport = area(view)
      const maxScroll = viewport.scrollHeight - viewport.clientHeight
      expect(maxScroll).toBeGreaterThan(0)

      await fireEvent.keyDown(viewport, { key: 'End' })
      // The browser clamps scrollTop = scrollHeight to the real maximum.
      expectOffset(viewport.scrollTop, maxScroll)

      await fireEvent.keyDown(viewport, { key: 'Home' })
      expect(viewport.scrollTop).toBe(0)
    })

    // ---- Orientation gating -----------------------------------------------------------
    it('vertical orientation ignores horizontal keys: no scroll, default not prevented', async () => {
      const view = render(host())
      const viewport = area(view)

      const right = new KeyboardEvent('keydown', {
        key: 'ArrowRight',
        bubbles: true,
        cancelable: true
      })
      viewport.dispatchEvent(right)
      expect(viewport.scrollLeft).toBe(0)
      // The handler returned early: the event keeps its default for the page.
      expect(right.defaultPrevented).toBe(false)
    })

    it('horizontal orientation scrolls on ArrowRight / ArrowLeft and ignores vertical keys', async () => {
      const view = render(host({ orientation: 'horizontal' }))
      const viewport = area(view)

      await fireEvent.keyDown(viewport, { key: 'ArrowRight' })
      expectOffset(viewport.scrollLeft, 40)

      await fireEvent.keyDown(viewport, { key: 'ArrowLeft' })
      expect(viewport.scrollLeft).toBe(0)

      const downInHorizontal = new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true
      })
      viewport.dispatchEvent(downInHorizontal)
      expect(viewport.scrollTop).toBe(0)
      expect(downInHorizontal.defaultPrevented).toBe(false)
    })

    it.each([
      { key: 'ArrowRight', altKey: true },
      { key: 'ArrowDown', metaKey: true },
      { key: 'End', ctrlKey: true }
    ])('leaves a modified key to the browser: %o', async (init) => {
      const viewport = area(render(host({ orientation: 'both' })))
      const event = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true })
      viewport.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
      expect(viewport.scrollLeft).toBe(0)
      expect(viewport.scrollTop).toBe(0)
    })

    it('both orientation scrolls on both axes', async () => {
      const view = render(host({ orientation: 'both' }))
      const viewport = area(view)

      await fireEvent.keyDown(viewport, { key: 'ArrowDown' })
      await fireEvent.keyDown(viewport, { key: 'ArrowRight' })
      expectOffset(viewport.scrollTop, 40)
      expectOffset(viewport.scrollLeft, 40)
    })

    // ---- Fade ---------------------------------------------------------------------------
    const fadeVar = (el: globalThis.HTMLElement, edge: string) =>
      el.style.getPropertyValue(`--scroll-area-fade-${edge}`)

    const nextFrame = () => new Promise((resolve) => globalThis.requestAnimationFrame(resolve))

    it('without fade, an overflowing viewport carries no data-fade', async () => {
      const view = render(host())
      await nextFrame()
      expect(area(view).hasAttribute('data-fade')).toBe(false)
    })

    it('fade marks only the edge that still has content: bottom at the top, top at the end', async () => {
      const view = render(host({ fade: true }))
      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.hasAttribute('data-fade')).toBe(true))
      expect(fadeVar(viewport, 'top')).toBe('0px')
      expect(Number.parseFloat(fadeVar(viewport, 'bottom'))).toBeGreaterThan(0)

      await fireEvent.keyDown(viewport, { key: 'End' })
      await vi.waitFor(() => expect(fadeVar(viewport, 'bottom')).toBe('0px'))
      expect(Number.parseFloat(fadeVar(viewport, 'top'))).toBeGreaterThan(0)
    })

    it('fade ramps with the distance left to scroll, capped at a sixth of the viewport', async () => {
      const view = render(host({ fade: true }))
      const viewport = area(view)
      const maxScroll = viewport.scrollHeight - viewport.clientHeight
      const cap = Math.round(viewport.clientHeight / 6)

      await vi.waitFor(() => expect(fadeVar(viewport, 'bottom')).toBe(`${cap}px`))

      viewport.scrollTop = maxScroll - 5
      await vi.waitFor(() => expect(fadeVar(viewport, 'bottom')).toBe('5px'))
      expect(fadeVar(viewport, 'top')).toBe(`${cap}px`)
    })

    it('horizontal fade tracks the inline edges only', async () => {
      const view = render(host({ fade: true, orientation: 'horizontal' }))
      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.hasAttribute('data-fade')).toBe(true))
      expect(Number.parseFloat(fadeVar(viewport, 'right'))).toBeGreaterThan(0)
      expect(fadeVar(viewport, 'left')).toBe('0px')
      expect(fadeVar(viewport, 'bottom')).toBe('0px')
    })

    it('horizontal fade follows the text direction: right-to-left fades the left edge at the start', async () => {
      const view = render(host({ fade: true, orientation: 'horizontal', dir: 'rtl' }))
      const viewport = area(view)
      await vi.waitFor(() => expect(viewport.hasAttribute('data-fade')).toBe(true))
      expect(viewport.scrollLeft).toBe(0)
      expect(Number.parseFloat(fadeVar(viewport, 'left'))).toBeGreaterThan(0)
      expect(fadeVar(viewport, 'right')).toBe('0px')

      viewport.scrollLeft = -(viewport.scrollWidth - viewport.clientWidth)
      await vi.waitFor(() => expect(fadeVar(viewport, 'left')).toBe('0px'))
      expect(Number.parseFloat(fadeVar(viewport, 'right'))).toBeGreaterThan(0)
    })

    it('fade stays off when the content fits the viewport', async () => {
      const view = render(
        defineComponent({
          components: { ScrollArea },
          template: `<ScrollArea class="scroll-fixture" fade><p>Short</p></ScrollArea>`
        })
      )
      await nextFrame()
      await nextFrame()
      expect(area(view).hasAttribute('data-fade')).toBe(false)
    })

    // ---- Accessibility -------------------------------------------------------------------
    it('has no axe violations with an accessible name on the scroll region', async () => {
      const view = render(host({ ariaLabel: 'Deployment log' }))
      await expectNoA11yViolations(view.container)
    })

    it('has no axe violations while fading', async () => {
      const view = render(host({ ariaLabel: 'Deployment log', fade: true }))
      await vi.waitFor(() => expect(area(view).hasAttribute('data-fade')).toBe(true))
      await expectNoA11yViolations(view.container)
    })
  })

  it('scrolls a deployment log in the default example', async () => {
    const { container, getAllByRole } = render(Default)
    expect(getAllByRole('listitem').length).toBeGreaterThan(5)
    expect(container.textContent).toContain('Deployed to production')
    expect(container.textContent).not.toMatch(/Jokester|jester/)
    await expectNoA11yViolations(container)
  })

  it.each([
    ['Horizontal', Horizontal, 'horizontal'],
    ['Both', Both, 'both']
  ])('scrolls on the axis its name says in the %s example', async (_, example, orientation) => {
    const { container, getAllByTestId } = render(example)
    const areas = getAllByTestId('scroll-area')

    expect(areas).toHaveLength(1)
    expect(areas[0]?.getAttribute('data-orientation')).toBe(orientation)
    await expectNoA11yViolations(container)
  })
})
