import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { defineComponent, nextTick, ref } from 'vue'

import Default from '../../../../examples/popover/default.vue'
import FilterBuilder from '../../../../examples/popover/filter-builder.vue'
import { supportsAnchoredPopover } from '../../../composables/use-anchored-popover'
import { expectNoA11yViolations } from '../../../test/axe'
import { describePopoverPattern } from '../../../test/patterns'
import { isCapped, isInTopLayer, isPlaced } from '../../../test/placement'
import Dialog, { DialogContent } from '../dialog'
import Popover, {
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverFooter,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger
} from './index'

/** The panel Teleports to <body>, escaping the render container. */
const panel = () => document.body.querySelector<HTMLElement>('[data-testid="popover-content"]')

const byTestId = (id: string) => document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)
const control = () =>
  document.body.querySelector<HTMLElement>('[data-testid="popover-trigger"] button')!

/**
 * Realistic composed tree mirroring the Default example: a trigger wrapping a
 * native <button> (the trigger span is a passthrough — the child owns focus and
 * keyboard activation), a header with title + close, a description, free body
 * text and a footer. Anatomy toggles let tests exercise the aria gating that
 * PopoverTitle / PopoverDescription drive through the injected context.
 */
const host = (
  props: Record<string, unknown> = {},
  {
    withTitle = true,
    withDescription = true,
    withClose = true,
    attrs = ''
  }: { withTitle?: boolean; withDescription?: boolean; withClose?: boolean; attrs?: string } = {}
) =>
  defineComponent({
    components: {
      Popover,
      PopoverTrigger,
      PopoverContent,
      PopoverHeader,
      PopoverTitle,
      PopoverDescription,
      PopoverClose,
      PopoverFooter
    },
    setup() {
      return { props }
    },
    template: `
      <Popover v-bind="props" ${attrs}>
        <PopoverTrigger v-slot="{ isOpen }">
          <button type="button">{{ isOpen ? 'Hide filters' : 'Show filters' }}</button>
        </PopoverTrigger>

        <PopoverContent>
          <PopoverHeader>
            ${withTitle ? '<PopoverTitle>Filter domains</PopoverTitle>' : ''}
            ${withDescription ? '<PopoverDescription>Narrow the list by status.</PopoverDescription>' : ''}
            ${withClose ? '<PopoverClose />' : ''}
          </PopoverHeader>
          <p>Only active domains are shown by default.</p>
          <PopoverFooter>
            <button type="button">Apply</button>
          </PopoverFooter>
        </PopoverContent>
      </Popover>
    `
  })

/** Anatomy with NO focusable content — the panel itself must receive focus. */
const textOnlyHost = defineComponent({
  components: { Popover, PopoverTrigger, PopoverContent },
  template: `
    <Popover>
      <PopoverTrigger>
        <button type="button">Open</button>
      </PopoverTrigger>
      <PopoverContent>
        <p>Static hint text with nothing focusable.</p>
      </PopoverContent>
    </Popover>
  `
})

afterEach(() => {
  // Unmount FIRST (idempotent — the global setup afterEach runs later and
  // no-ops), so Vue tears its Teleports down itself; only then scrub any panel
  // stranded by a mid-transition unmount, keeping document.body queries
  // deterministic without yanking a live Teleport target from under Vue.
  cleanup()
  document.body.querySelectorAll('[role="dialog"][data-state]').forEach((el) => el.remove())
})

describe('Popover', () => {
  describe('compound / overlay', () => {
    // ---- Compound API: dot-notation resolves ----------------------------------
    it('attaches every sub-component to the compound root for dot-notation', () => {
      expect(Popover.Trigger).toBe(PopoverTrigger)
      expect(Popover.Content).toBe(PopoverContent)
      expect(Popover.Header).toBe(PopoverHeader)
      expect(Popover.Title).toBe(PopoverTitle)
      expect(Popover.Description).toBe(PopoverDescription)
      expect(Popover.Close).toBe(PopoverClose)
      expect(Popover.Footer).toBe(PopoverFooter)
    })

    // ---- Closed state ----------------------------------------------------------
    it('renders the root closed with default testid, side, align and no panel', () => {
      const { getByTestId } = render(host())

      const root = getByTestId('popover')
      expect(root.getAttribute('data-state')).toBe('closed')
      expect(root.getAttribute('data-side')).toBe('bottom')
      expect(root.getAttribute('data-align')).toBe('start')
      expect(root.hasAttribute('data-disabled')).toBe(false)
      expect(panel()).toBeNull()
    })

    it('forwards aria-haspopup/expanded/controls onto the slotted button instead of wrapping it', () => {
      const { getByTestId } = render(host())

      const trigger = getByTestId('popover-trigger')
      expect(trigger.tagName).toBe('SPAN')
      expect(trigger.hasAttribute('role')).toBe(false)
      expect(trigger.hasAttribute('tabindex')).toBe(false)
      expect(trigger.hasAttribute('aria-expanded')).toBe(false)
      expect(control().getAttribute('aria-haspopup')).toBe('dialog')
      expect(control().getAttribute('aria-expanded')).toBe('false')
      expect(control().getAttribute('aria-controls')).toBeTruthy()
      expect(control().id).toBeTruthy()
      expect(trigger.getAttribute('data-state')).toBe('closed')
      // The scoped slot receives isOpen — closed label while closed.
      expect(trigger.textContent).toContain('Show filters')
    })

    // ---- Open via the trigger ---------------------------------------------------
    it('clicking the trigger Teleports a role=dialog panel to document.body', async () => {
      const { getByTestId, getByRole } = render(host())

      await fireEvent.click(getByRole('button', { name: 'Show filters' }))
      await waitFor(() => expect(panel()).not.toBeNull())

      const dialog = panel() as HTMLElement
      expect(dialog.getAttribute('role')).toBe('dialog')
      expect(dialog.getAttribute('aria-modal')).toBe('false')
      expect(dialog.getAttribute('tabindex')).toBe('-1')
      expect(dialog.getAttribute('data-state')).toBe('open')
      // Teleported OUT of the component subtree.
      expect(dialog.closest('[data-testid="popover"]')).toBeNull()

      // PopoverContent Teleports the composed anatomy into the panel body.
      const body = byTestId('popover-content__body') as HTMLElement
      expect(dialog.contains(body)).toBe(true)
      expect(body.textContent).toContain('Only active domains are shown by default.')

      // Root + trigger reflect the injected open state; scoped slot flips.
      expect(getByTestId('popover').getAttribute('data-state')).toBe('open')
      const trigger = getByTestId('popover-trigger')
      expect(control().getAttribute('aria-expanded')).toBe('true')
      expect(control().getAttribute('aria-controls')).toBe(dialog.id)
      expect(trigger.getAttribute('data-state')).toBe('open')
      expect(trigger.textContent).toContain('Hide filters')
    })

    it('a second trigger click closes the panel again', async () => {
      const { getByTestId } = render(host())
      const trigger = getByTestId('popover-trigger')

      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).toBeNull())
      expect(control().getAttribute('aria-expanded')).toBe('false')
    })

    it('opens on Enter and Space keydown landing directly on the trigger wrapper', async () => {
      for (const key of ['Enter', ' ']) {
        const view = render(host())
        await fireEvent.keyDown(view.getByTestId('popover-trigger'), { key })
        await waitFor(() => expect(panel()).not.toBeNull())
        view.unmount()
        document.body.querySelectorAll('[role="dialog"][data-state]').forEach((el) => el.remove())
      }
    })

    // ---- Anatomy: header / title / description / footer / close ----------------
    it('renders the full anatomy with semantic tags and context-derived testids', async () => {
      render(host({}, {}))

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      const header = byTestId('popover-header') as HTMLElement
      const title = byTestId('popover-title') as HTMLElement
      const description = byTestId('popover-description') as HTMLElement
      const footer = byTestId('popover-footer') as HTMLElement
      const close = byTestId('popover-close') as HTMLElement

      expect(header.tagName).toBe('HEADER')
      expect(title.tagName).toBe('H2')
      expect(title.textContent).toContain('Filter domains')
      expect(description.tagName).toBe('P')
      expect(description.textContent).toContain('Narrow the list by status.')
      expect(footer.tagName).toBe('FOOTER')
      expect(footer.getAttribute('role')).toBe('none')
      // PopoverClose renders an IconButton with the fixed accessible name.
      expect(close.getAttribute('aria-label')).toBe('Close')
    })

    it('wires aria-labelledby / aria-describedby only while Title / Description are mounted', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      const dialog = panel() as HTMLElement
      const title = byTestId('popover-title') as HTMLElement
      const description = byTestId('popover-description') as HTMLElement
      expect(dialog.getAttribute('aria-labelledby')).toBe(title.id)
      expect(dialog.getAttribute('aria-describedby')).toBe(description.id)
    })

    it('is named by its trigger and omits aria-describedby when no Title / Description exist', async () => {
      render(host({}, { withTitle: false, withDescription: false }))
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      const dialog = panel() as HTMLElement
      expect(dialog.getAttribute('aria-labelledby')).toBe(control().id)
      expect(control().id).not.toBe('')
      expect(dialog.hasAttribute('aria-describedby')).toBe(false)
      await expectNoA11yViolations(dialog)
    })

    // ---- Focus management -------------------------------------------------------
    it('moves focus to the first control in the panel on open', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      await waitFor(() => expect(document.activeElement).toBe(byTestId('popover-close')))
    })

    it('does not steal focus on a first render that starts open', async () => {
      render(host({ defaultOpen: true }))
      await waitFor(() => expect(panel()).not.toBeNull())
      await nextTick()

      expect((panel() as HTMLElement).contains(document.activeElement)).toBe(false)
    })

    it('leaves focus where it was when the panel has no focusable content', async () => {
      render(textOnlyHost)
      control().focus()
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())
      await nextTick()

      expect(document.activeElement).toBe(control())
    })

    it('does not close when focus moves to an outside element (Tab never dismisses)', async () => {
      const Outside = defineComponent({
        components: { Host: host() },
        template: `<div><Host /><button type="button" data-testid="outside">Elsewhere</button></div>`
      })
      const { getByTestId } = render(Outside)

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      // Focus leaving the panel no longer closes it — only Esc / outside-click dismiss.
      getByTestId('outside').focus()
      expect(panel()).not.toBeNull()
    })

    it('Shift+Tab from the first control returns to the trigger and keeps the panel open', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(document.activeElement).toBe(byTestId('popover-close')))

      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(control())
      expect(panel()).not.toBeNull()
    })

    it('Escape closes the panel from the document level (focus on the trigger)', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(panel()).toBeNull())
    })

    it('Escape while an input method is composing leaves the panel open', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.keyDown(document, { key: 'Escape', isComposing: true })
      await nextTick()
      expect(panel()).not.toBeNull()
    })

    it('the FilterBuilder example opens with focus on its first field', async () => {
      render(FilterBuilder)
      await userEvent.click(control())
      await waitFor(() => expect(panel()).not.toBeNull())
      await waitFor(() => expect(panel()!.contains(document.activeElement)).toBe(true))
      expect(document.activeElement?.textContent).toContain('Last editor')
    })

    it('the FilterBuilder example closes on Escape and returns focus to its trigger', async () => {
      render(FilterBuilder)
      const trigger = control()
      await userEvent.click(trigger)
      await waitFor(() => expect(panel()).not.toBeNull())

      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(panel()).toBeNull())
      expect(document.activeElement).toBe(trigger)
    })

    it('closes when a scroll moves the trigger, and returns focus to it', async () => {
      const spacer = document.createElement('div')
      spacer.style.height = '3000px'
      document.body.appendChild(spacer)
      render(host())
      await userEvent.click(control())
      await waitFor(() => expect(panel()).not.toBeNull())

      window.scrollTo(0, 120)
      document.dispatchEvent(new Event('scroll'))
      await waitFor(() => expect(panel()).toBeNull())
      expect(
        control().contains(document.activeElement) || document.activeElement === control()
      ).toBe(true)
      window.scrollTo(0, 0)
      spacer.remove()
    })

    // ---- v-model:open round-trip -------------------------------------------------
    it('emits update:open(true) on open and update:open(false) on close', async () => {
      const events: boolean[] = []
      render(host({ 'onUpdate:open': (v: boolean) => events.push(v) }))

      const trigger = byTestId('popover-trigger') as HTMLElement
      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).not.toBeNull())
      expect(events).toEqual([true])

      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).toBeNull())
      expect(events).toEqual([true, false])
    })

    it('controlled open prop drives the panel: true renders it, false removes it', async () => {
      const view = render(host(), { props: {} })
      // Rerender through a controlled wrapper: mount open, then flip.
      const Controlled = defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent },
        props: { open: { type: Boolean, default: false } },
        template: `
        <Popover :open="open">
          <PopoverTrigger><button type="button">Open</button></PopoverTrigger>
          <PopoverContent><p>Controlled body</p></PopoverContent>
        </Popover>
      `
      })
      view.unmount()

      const controlled = render(Controlled, { props: { open: true } })
      await waitFor(() => expect(panel()).not.toBeNull())

      await controlled.rerender({ open: false })
      await waitFor(() => expect(panel()).toBeNull())
    })

    // ---- Dismissal --------------------------------------------------------------
    it('Escape inside the panel closes it', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.keyDown(panel() as HTMLElement, { key: 'Escape' })
      await waitFor(() => expect(panel()).toBeNull())
    })

    it('a mousedown outside the trigger and panel closes it', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.mouseDown(document.body)
      await waitFor(() => expect(panel()).toBeNull())
    })

    it('PopoverClose closes the panel and emits update:open(false)', async () => {
      const onUpdate = vi.fn()
      render(host({ 'onUpdate:open': onUpdate }))

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.click(byTestId('popover-close') as HTMLElement)
      await waitFor(() => expect(panel()).toBeNull())
      expect(onUpdate).toHaveBeenLastCalledWith(false)
    })

    it('dismissible=false keeps the panel open on Escape and outside mousedown', async () => {
      render(host({ dismissible: false }))
      const trigger = byTestId('popover-trigger') as HTMLElement

      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.keyDown(panel() as HTMLElement, { key: 'Escape' })
      await fireEvent.mouseDown(document.body)
      // Give any async close a chance; it must never happen.
      await Promise.resolve()
      expect(panel()).not.toBeNull()

      // The trigger itself still closes (explicit dismissal stays available).
      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).toBeNull())
    })

    // ---- Disabled suppression -----------------------------------------------------
    it('does NOT open when disabled, and mirrors data-disabled on root + trigger', async () => {
      const { getByTestId } = render(host({ disabled: true }))

      const root = getByTestId('popover')
      const trigger = getByTestId('popover-trigger')
      expect(root.getAttribute('data-disabled')).toBe('true')
      expect(trigger.getAttribute('data-disabled')).toBe('true')

      await fireEvent.click(trigger)
      await Promise.resolve()
      expect(panel()).toBeNull()
      expect(control().getAttribute('aria-expanded')).toBe('false')
      expect(control().getAttribute('aria-disabled')).toBe('true')
    })

    it('becomes the button itself when the slot holds no focusable control', () => {
      render(
        defineComponent({
          components: { Popover, PopoverTrigger, PopoverContent },
          template: `<Popover><PopoverTrigger>Filters</PopoverTrigger><PopoverContent>Body</PopoverContent></Popover>`
        })
      )
      const trigger = byTestId('popover-trigger') as HTMLElement
      expect(trigger.getAttribute('role')).toBe('button')
      expect(trigger.getAttribute('tabindex')).toBe('0')
      expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
    })

    it('has no axe violations on the closed trigger', async () => {
      const { container } = render(host())
      await expectNoA11yViolations(container)
    })

    // ---- Width + placement presets ------------------------------------------------
    it('leaves data-width off the panel when no width preset is given', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())
      expect((panel() as HTMLElement).hasAttribute('data-width')).toBe(false)
    })

    it.each(['small', 'medium', 'large'] as const)(
      'mirrors size=%s onto the open panel data-width',
      async (width) => {
        render(host({ size: width }))
        await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
        await waitFor(() => expect(panel()).not.toBeNull())
        expect((panel() as HTMLElement).getAttribute('data-width')).toBe(width)
      }
    )

    it.each(['small', 'medium', 'large'] as const)(
      'mirrors size=%s onto the open panel data-size',
      async (size) => {
        render(host({ size }))
        await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
        await waitFor(() => expect(panel()).not.toBeNull())
        expect((panel() as HTMLElement).getAttribute('data-size')).toBe(size)
      }
    )

    it('ignores a removed width attribute; only size sets the panel width', async () => {
      render(host({ width: 'small' }))
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())
      expect((panel() as HTMLElement).hasAttribute('data-size')).toBe(false)
    })

    it('opens at defaultOpen when uncontrolled', async () => {
      render(host({ defaultOpen: true }))
      await waitFor(() => expect(panel()).not.toBeNull())
    })

    /**
     * Placement is a collision-aware preference (usePlacement flip): the side is
     * honored verbatim when it fits the viewport and flips to the opposite side
     * when it does not, always preserving the alignment. A spacer positions the
     * trigger so each case is deterministic in the real viewport.
     */
    const placedHost = (
      [side, align]: readonly [string, string],
      spacerHeight = 0,
      rows = 1,
      wrapperStyle = '',
      dir = 'ltr'
    ) =>
      defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent },
        template: `
        <div dir="${dir}" style="${wrapperStyle}">
          <div style="height: ${spacerHeight}px"></div>
          <Popover side="${side}" align="${align}">
            <PopoverTrigger><button type="button">Open</button></PopoverTrigger>
            <PopoverContent>
              <p v-for="i in ${rows}" :key="i" style="height: 24px; margin: 0">Anchored content {{ i }}</p>
            </PopoverContent>
          </Popover>
        </div>
      `
      })

    const landed = () => {
      const p = panel() as HTMLElement
      return [p.getAttribute('data-side'), p.getAttribute('data-align')]
    }

    it.each([
      ['bottom', 'start'],
      ['bottom', 'end']
    ] as const)(
      'honors side=%s align=%s verbatim when the panel fits below the trigger',
      async (side, align) => {
        const { getByTestId } = render(placedHost([side, align]))
        expect(getByTestId('popover').getAttribute('data-side')).toBe(side)
        expect(getByTestId('popover').getAttribute('data-align')).toBe(align)

        await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
        await waitFor(() => expect(panel()).not.toBeNull())
        expect(landed()).toEqual([side, align])
      }
    )

    it.each([
      ['top', 'start'],
      ['top', 'end']
    ] as const)(
      'honors side=%s align=%s verbatim when the panel fits above the trigger',
      async (side, align) => {
        render(placedHost([side, align], 400))

        await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
        await waitFor(() => expect(panel()).not.toBeNull())
        expect(landed()).toEqual([side, align])
      }
    )

    it.each([
      [['end', 'start'], ''],
      [['end', 'center'], 'padding-top: 200px'],
      [['start', 'start'], 'padding-inline-start: 320px'],
      [['start', 'end'], 'padding-inline-start: 320px; padding-top: 200px']
    ] as const)(
      'honors the inline side %j verbatim when the panel fits beside the trigger',
      async (placement, wrapperStyle) => {
        render(placedHost(placement, 0, 1, wrapperStyle))

        await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
        await waitFor(() => expect(panel()).not.toBeNull())
        expect(landed()).toEqual([...placement])
      }
    )

    it('flips side=top to bottom (alignment preserved) when no room exists above', async () => {
      render(placedHost(['top', 'start'], 0))

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(landed()).toEqual(['bottom', 'start']))
    })

    it('resolves side=start to the right under rtl, so a trigger on the right edge flips to end', async () => {
      render(placedHost(['start', 'start'], 0, 1, 'position:fixed;top:200px;right:0', 'rtl'))

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(landed()).toEqual(['end', 'start']))
    })

    it('keeps side=start under rtl when the trigger sits on the left edge', async () => {
      render(placedHost(['start', 'start'], 0, 1, 'position:fixed;top:200px;left:0', 'rtl'))

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())
      expect(landed()).toEqual(['start', 'start'])
    })

    // ---- Size-aware placement (ENG-47063) --------------------------------------------
    it('caps a panel taller than the viewport to the free space and scrolls it internally', async () => {
      // Trigger near the top; 60 x 24px rows cannot fit on either side.
      render(placedHost(['bottom', 'start'], 0, 60, 'position:fixed;top:8px;left:8px'))

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(landed()).toEqual(['bottom', 'start']))

      const p = panel() as HTMLElement
      const pr = p.getBoundingClientRect()
      const tr = (byTestId('popover-trigger') as HTMLElement).getBoundingClientRect()
      expect(pr.top).toBeGreaterThanOrEqual(tr.bottom)
      expect(pr.bottom).toBeLessThanOrEqual(window.innerHeight)
      expect(isCapped(p)).toBe(true)
      expect(p.scrollHeight).toBeGreaterThan(p.clientHeight)
    })

    it('stays inside the nearest scrolling ancestor (script fallback) or the viewport (top layer)', async () => {
      // The trigger sits in a short scroll container. The script fallback keeps the panel inside
      // it; a top-layer panel is never clipped by it, so it stays inside the viewport instead.
      render(
        placedHost(
          ['bottom', 'start'],
          0,
          30,
          'position:fixed;top:40px;left:8px;width:400px;height:240px;overflow:auto'
        )
      )
      const wrapper = (byTestId('popover') as HTMLElement).parentElement as HTMLElement
      // Make the container actually scroll.
      const filler = document.createElement('div')
      filler.style.height = '1000px'
      wrapper.appendChild(filler)

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())
      await nextTick()
      await nextTick()

      const pr = (panel() as HTMLElement).getBoundingClientRect()
      const wr = wrapper.getBoundingClientRect()
      if (isInTopLayer(panel())) {
        expect(pr.top).toBeGreaterThanOrEqual(0)
        expect(pr.bottom).toBeLessThanOrEqual(window.innerHeight)
        return
      }
      expect(pr.bottom).toBeLessThanOrEqual(wr.top + wrapper.clientHeight + 1)
      expect((panel() as HTMLElement).style.maxHeight).not.toBe('')
    })

    it('side=auto resolves to bottom or top at open time', async () => {
      const { getByTestId } = render(host({ side: 'auto' }))
      expect(getByTestId('popover').getAttribute('data-side')).toBe('auto')

      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())
      expect(['bottom', 'top']).toContain((panel() as HTMLElement).getAttribute('data-side'))
    })

    // ---- Scrolling a long panel ------------------------------------------------------
    /**
     * The "+N overflow" shape: a long list scrolling inside the panel. The panel is
     * anchored to its trigger and re-anchors on page scroll — and that listener is
     * registered in the CAPTURE phase (scroll does not bubble), so it also sees the
     * panel's own scroll container. Re-anchoring on it read two bounding rects and
     * rewrote the inline style on every scrolled frame, for a trigger that had not
     * moved. Pinned both directions: inner scroll leaves the anchor alone, page
     * scroll still moves it.
     */
    const scrollableHost = () =>
      defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent },
        template: `
        <div>
          <Popover>
            <PopoverTrigger><button type="button">Open</button></PopoverTrigger>
            <PopoverContent>
              <div data-testid="domain-list" style="max-height: 120px; overflow: auto">
                <p v-for="n in 60" :key="n" style="height: 24px">domain-{{ n }}.example.com</p>
              </div>
            </PopoverContent>
          </Popover>
          <div style="height: 2000px"></div>
        </div>
      `
      })

    it('does not re-measure the trigger when the panel scrolls, but does when the page does', async () => {
      render(scrollableHost())
      const trigger = byTestId('popover-trigger') as HTMLElement
      await fireEvent.click(trigger)
      await waitFor(() => expect(panel()).not.toBeNull())

      // Re-anchoring is invisible on an inner scroll (the trigger has not moved, so the
      // recomputed coordinates are identical) — asserting on `style.top` would pass in
      // the broken state too. The observable difference is the measurement itself.
      const measure = vi.spyOn(control(), 'getBoundingClientRect')
      // Opening anchors the panel over two ticks; let that settle before counting.
      await nextTick()
      await nextTick()
      measure.mockClear()

      const list = byTestId('domain-list') as HTMLElement
      list.scrollTop = 200
      list.dispatchEvent(new Event('scroll'))
      await nextTick()
      expect(measure).not.toHaveBeenCalled()

      // Control: a page scroll DOES move the trigger, so the panel re-anchors to it.
      globalThis.scrollTo(0, 400)
      await waitFor(() => expect(measure).toHaveBeenCalled())
      globalThis.scrollTo(0, 0)
      measure.mockRestore()
    })

    // ---- Consumer testid override ---------------------------------------------------
    it('a consumer data-testid overrides the root; the parts keep their own test ids', async () => {
      const { getByTestId } = render(host({}, { attrs: 'data-testid="domain-filters"' }))

      expect(getByTestId('domain-filters')).toBeTruthy()
      const trigger = getByTestId('popover-trigger')

      await fireEvent.click(trigger)
      await waitFor(() =>
        expect(document.body.querySelector('[data-testid="popover-content"]')).not.toBeNull()
      )
      expect(document.body.querySelector('[data-testid^="domain-filters__"]')).toBeNull()
    })

    // ---- Accessibility ----------------------------------------------------------------
    it('has no axe violations on the open panel anatomy', async () => {
      render(host())
      await fireEvent.click(byTestId('popover-trigger') as HTMLElement)
      await waitFor(() => expect(panel()).not.toBeNull())

      // Scope axe to the overlay subtree the component owns (role=dialog +
      // labelled header anatomy); the bare harness page has no landmarks.
      await expectNoA11yViolations(panel() as HTMLElement)
    })

    // ---- Story smoke: the composed Default story opens through the real compound -----
    it('renders the Default story open through the real compound', async () => {
      // Drive `open` through the story args instead of clicking: the fixture's
      // mount glue re-renders the story right after mount, and a click landing on
      // the pre-settle instance is discarded with it (flaky). Controlled args are
      // race-free; the click path is covered by the direct compound tests above.
      const { getByRole } = render(Default, { attrs: { open: true } })

      await waitFor(() => expect(panel()).not.toBeNull())
      expect(getByRole('button', { name: 'Open popover' })).toBeTruthy()
      expect(getByRole('button', { name: 'Open popover' }).getAttribute('aria-expanded')).toBe(
        'true'
      )

      expect((byTestId('popover-title') as HTMLElement).textContent).toContain('Popover title')
    })
  })

  describe('attribute forwarding and naming', () => {
    const Named = (contentAttrs: string, closeAttrs = '') =>
      defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverClose },
        template: `
          <Popover default-open>
            <PopoverTrigger><button type="button">Filters</button></PopoverTrigger>
            <PopoverContent ${contentAttrs}>
              <PopoverHeader><PopoverClose ${closeAttrs} /></PopoverHeader>
              <p>Body</p>
            </PopoverContent>
          </Popover>
        `
      })

    it('forwards class, id and data attributes to the panel and keeps its role', async () => {
      const { getByTestId } = render(Named('id="filters-panel" class="w-96" data-track="filters"'))
      await waitFor(() => expect(panel()).not.toBeNull())
      expect(getByTestId('popover')).toHaveAttribute('data-slot', 'popover')
      const el = panel()!
      expect(el.id).not.toBe('filters-panel')
      expect(el).toHaveAttribute('data-track', 'filters')
      expect(el.classList.contains('w-96')).toBe(true)
      expect(el.getAttribute('role')).toBe('dialog')
    })

    it('takes its name from a consumer aria-label when it has no title', async () => {
      render(Named('aria-label="Domain filters"'))
      await waitFor(() => expect(panel()).not.toBeNull())
      expect(panel()).toHaveAttribute('aria-label', 'Domain filters')
      expect(panel()).not.toHaveAttribute('aria-labelledby')
      expect(panel()).toHaveAccessibleName('Domain filters')
    })

    it('names the close button from a consumer aria-label, else from the catalog', async () => {
      const named = render(Named('', 'aria-label="Close filters"'))
      await waitFor(() => expect(panel()).not.toBeNull())
      expect(byTestId('popover-close')).toHaveAccessibleName('Close filters')
      named.unmount()
      render(Named(''))
      await waitFor(() => expect(byTestId('popover-close')).not.toBeNull())
      expect(byTestId('popover-close')).toHaveAccessibleName('Close')
    })
  })

  describe('keyboard map (spec)', () => {
    const openWith = async (key: string) => {
      render(host())
      control().focus()
      await userEvent.keyboard(key)
      await waitFor(() => expect(panel()).not.toBeNull())
    }

    it.each(['{Enter}', ' '])(
      '%s on the trigger opens the panel and moves focus to its first control',
      async (key) => {
        await openWith(key)
        await waitFor(() => expect(document.activeElement).toBe(byTestId('popover-close')))
      }
    )

    it('Tab from the trigger moves into the panel, to its first control', async () => {
      await openWith('{Enter}')
      control().focus()
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(byTestId('popover-close'))
    })

    it('Tab on the last control closes the panel and moves on to the control after the trigger', async () => {
      render(
        defineComponent({
          components: { Host: host() },
          template: `<div><Host /><button type="button" data-testid="after">After</button></div>`
        })
      )
      control().focus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(panel()).not.toBeNull())
      const controls = panel()!.querySelectorAll<HTMLElement>('button')
      controls[controls.length - 1]!.focus()
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(byTestId('after'))
      await waitFor(() => expect(panel()).toBeNull())
    })

    it('Shift+Tab on the first control returns focus to the trigger', async () => {
      await openWith('{Enter}')
      byTestId('popover-close')!.focus()
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      expect(document.activeElement).toBe(control())
    })

    it('Escape inside the panel closes it and returns focus to the trigger', async () => {
      await openWith('{Enter}')
      byTestId('popover-close')!.focus()
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(panel()).toBeNull())
      expect(document.activeElement).toBe(control())
    })
  })

  describe('text input as the trigger control', () => {
    it('leaves the popup attributes off a textbox, where ARIA does not allow them', async () => {
      const Host = defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent },
        template: `
        <Popover>
          <PopoverTrigger>
            <input type="text" aria-label="Domain" data-testid="domain-input" />
          </PopoverTrigger>
          <PopoverContent>Checks</PopoverContent>
        </Popover>
      `
      })
      const { getByTestId, container } = render(Host)
      await nextTick()
      const input = getByTestId('domain-input')
      expect(input.hasAttribute('aria-expanded')).toBe(false)
      expect(input.hasAttribute('aria-haspopup')).toBe(false)
      expect(input.hasAttribute('aria-controls')).toBe(false)
      await expectNoA11yViolations(container)
    })
  })

  describe('nested in a Dialog (overlay layer stack)', () => {
    it('Escape closes the popover only, and Tab past its last control stays inside the dialog', async () => {
      const { default: Dialog } = await import('../dialog/dialog.vue')
      const { default: DialogContent } = await import('../dialog/dialog-content.vue')
      const { default: DialogTitle } = await import('../dialog/dialog-title.vue')
      render(
        defineComponent({
          components: {
            Dialog,
            DialogContent,
            DialogTitle,
            Popover,
            PopoverTrigger,
            PopoverContent
          },
          template: `
          <Dialog :default-open="true" data-testid="host-dialog">
            <DialogContent>
              <DialogTitle>Settings</DialogTitle>
              <button type="button" data-testid="dialog-first">First</button>
              <Popover>
                <PopoverTrigger><button type="button">Filters</button></PopoverTrigger>
                <PopoverContent>
                  <button type="button" data-testid="pop-a">A</button>
                  <button type="button" data-testid="pop-b">B</button>
                </PopoverContent>
              </Popover>
            </DialogContent>
          </Dialog>
        `
        })
      )
      await nextTick()
      await nextTick()
      await fireEvent.click(control())
      await waitFor(() => expect(panel()).not.toBeNull())

      await fireEvent.keyDown(document, { key: 'Escape' })
      await waitFor(() => expect(panel()).toBeNull())
      expect(byTestId('host-dialog')!.getAttribute('data-state')).toBe('open')

      await fireEvent.click(control())
      await waitFor(() => expect(panel()).not.toBeNull())
      byTestId('pop-b')!.focus()
      await userEvent.keyboard('{Tab}')
      expect(document.activeElement).toBe(byTestId('dialog-first'))
      await waitFor(() => expect(panel()).toBeNull())
      expect(byTestId('host-dialog')!.getAttribute('data-state')).toBe('open')
    })
  })

  describe('nested popovers', () => {
    const nested = defineComponent({
      components: { Popover, PopoverTrigger, PopoverContent },
      template: `
      <div>
        <button type="button" data-testid="page">Page</button>
        <Popover data-testid="outer">
          <PopoverTrigger><button type="button" data-testid="outer-trigger">Outer</button></PopoverTrigger>
          <PopoverContent data-testid="outer-panel">
            <button type="button" data-testid="outer-body">Outer body</button>
            <Popover data-testid="inner">
              <PopoverTrigger><button type="button" data-testid="inner-trigger">Inner</button></PopoverTrigger>
              <PopoverContent data-testid="inner-panel">
                <button type="button">Inner body</button>
              </PopoverContent>
            </Popover>
          </PopoverContent>
        </Popover>
      </div>
    `
    })

    const openBoth = async () => {
      render(nested)
      await fireEvent.click(byTestId('outer-trigger')!)
      await waitFor(() => expect(byTestId('outer-panel')).not.toBeNull())
      await fireEvent.click(byTestId('inner-trigger')!)
      await waitFor(() => expect(byTestId('inner-panel')).not.toBeNull())
    }

    it('one outside press closes the whole chain (R2-A-2)', async () => {
      await openBoth()
      await fireEvent.mouseDown(byTestId('page')!)
      await waitFor(() => {
        expect(byTestId('inner-panel')).toBeNull()
        expect(byTestId('outer-panel')).toBeNull()
      })
    })

    it('a press inside the outer panel closes only the inner popover', async () => {
      await openBoth()
      await fireEvent.mouseDown(byTestId('outer-body')!)
      await waitFor(() => expect(byTestId('inner-panel')).toBeNull())
      expect(byTestId('outer-panel')).not.toBeNull()
    })
  })

  describe('global listeners', () => {
    it('adds its document mousedown and keydown listeners only while open', async () => {
      const add = vi.spyOn(document, 'addEventListener')
      const remove = vi.spyOn(document, 'removeEventListener')
      const count = (spy: typeof add, type: string) =>
        spy.mock.calls.filter(
          ([name, listener]) =>
            name === type &&
            ['onDocumentMousedown', 'onDocumentKeydown'].includes(
              (listener as { name?: string }).name ?? ''
            )
        ).length
      try {
        render(host())
        await nextTick()
        expect(count(add, 'mousedown')).toBe(0)
        expect(count(add, 'keydown')).toBe(0)
        await fireEvent.click(control())
        await nextTick()
        expect(panel()).not.toBeNull()
        expect(count(add, 'mousedown')).toBe(1)
        expect(count(add, 'keydown')).toBe(1)
        const removedBefore = count(remove, 'mousedown') + count(remove, 'keydown')
        await fireEvent.click(control())
        await nextTick()
        expect(count(remove, 'mousedown') + count(remove, 'keydown')).toBe(removedBefore + 2)
      } finally {
        vi.restoreAllMocks()
      }
    })
  })

  describe('portalled children (overlay layer stack)', () => {
    const inPopover = (inner: string, components: Record<string, unknown>) =>
      defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent, ...components },
        setup() {
          return { value: ref(''), items: ['Alpha', 'Beta'] }
        },
        template: `
        <Popover>
          <PopoverTrigger><button type="button">Filters</button></PopoverTrigger>
          <PopoverContent>${inner}</PopoverContent>
        </Popover>
      `
      })

    const openPopover = async () => {
      await fireEvent.click(control())
      await waitFor(() => expect(panel()).not.toBeNull())
    }

    it('picking a Select option or pressing Escape in its list keeps the popover open', async () => {
      const {
        default: Select,
        SelectContent,
        SelectItem,
        SelectTrigger
      } = await import('../../input/select/index')
      render(
        inPopover(
          `<Select v-model="value" placeholder="Any status" aria-label="Status">
           <SelectTrigger />
           <SelectContent>
             <SelectItem value="active">Active</SelectItem>
             <SelectItem value="paused">Paused</SelectItem>
           </SelectContent>
         </Select>`,
          { Select, SelectContent, SelectItem, SelectTrigger }
        )
      )
      await openPopover()
      const trigger = byTestId('select-trigger')!

      await userEvent.click(trigger)
      await waitFor(() => expect(byTestId('select-content')).not.toBeNull())
      await userEvent.click(document.body.querySelector<HTMLElement>('[role="option"]')!)
      await waitFor(() => expect(byTestId('select-content')).toBeNull())
      expect(panel()).not.toBeNull()
      expect(trigger.textContent).toContain('Active')

      await userEvent.click(trigger)
      await waitFor(() => expect(byTestId('select-content')).not.toBeNull())
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(byTestId('select-content')).toBeNull())
      expect(panel()).not.toBeNull()

      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(panel()).toBeNull())
    })

    it('picking a DropdownMenu option keeps the popover open', async () => {
      const {
        default: DropdownMenu,
        DropdownMenuItem,
        DropdownMenuTrigger
      } = await import('../../navigation/dropdown-menu/index')
      render(
        inPopover(
          `<DropdownMenu>
           <DropdownMenuTrigger><button type="button">Sort</button></DropdownMenuTrigger>
           <DropdownMenuItem value="name">Name</DropdownMenuItem>
           <DropdownMenuItem value="date">Date</DropdownMenuItem>
         </DropdownMenu>`,
          { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger }
        )
      )
      await openPopover()
      await userEvent.click(
        panel()!.querySelector<HTMLElement>('button:not([data-testid$="__close"])')!
      )
      await waitFor(() =>
        expect(document.body.querySelector('[data-testid="dropdown-menu__panel"]')).not.toBeNull()
      )
      await userEvent.click(document.body.querySelector<HTMLElement>('[role^="menuitem"]')!)
      await waitFor(() =>
        expect(document.body.querySelector('[data-testid="dropdown-menu__panel"]')).toBeNull()
      )
      expect(panel()).not.toBeNull()
    })

    it('picking a Combobox suggestion or pressing Escape in it keeps the popover open', async () => {
      const { default: Combobox } = await import('../../input/combobox/combobox.vue')
      render(
        defineComponent({
          components: { Popover, PopoverTrigger, PopoverContent, Combobox },
          setup() {
            return {
              value: ref(''),
              options: [{ value: 'Alpha' }, { value: 'Beta' }]
            }
          },
          template: `
          <Popover>
            <PopoverTrigger><button type="button">Filters</button></PopoverTrigger>
            <PopoverContent>
              <Combobox v-model="value" :options="options" aria-label="Name" />
            </PopoverContent>
          </Popover>
        `
        })
      )
      await openPopover()
      const input = panel()!.querySelector<HTMLInputElement>('input')!
      await userEvent.click(input)
      const listbox = () => document.body.querySelector<HTMLElement>('[role="listbox"]')
      await waitFor(() => expect(listbox()?.style.display).not.toBe('none'))
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(listbox()?.style.display).toBe('none'))
      expect(panel()).not.toBeNull()

      await userEvent.keyboard('{ArrowDown}')
      await waitFor(() => expect(listbox()?.style.display).not.toBe('none'))
      await userEvent.click(listbox()!.querySelector<HTMLElement>('[role="option"]')!)
      expect(panel()).not.toBeNull()
      expect(input.value).toBe('Alpha')
    })
  })

  describe('start and end sides on a narrow screen (A8-V-Overlay-1-1)', () => {
    const sideHost = (side: string, inset: string, dir = 'ltr') =>
      defineComponent({
        components: { Popover, PopoverTrigger, PopoverContent },
        template: `
        <div dir="${dir}" style="position: fixed; top: 40px; inset-inline-start: ${inset};">
          <Popover side="${side}" align="start">
            <PopoverTrigger><button type="button" style="width: 80px">Open</button></PopoverTrigger>
            <PopoverContent><div style="width: 256px; height: 40px">Panel</div></PopoverContent>
          </Popover>
        </div>
      `
      })

    const openPanel = async () => {
      await fireEvent.click(control())
      await waitFor(() => expect(isPlaced(panel())).toBe(true))
      return panel()!
    }

    afterEach(async () => {
      await page.viewport(414, 896)
    })

    it.each([
      ['end', 'ltr'],
      ['start', 'rtl'],
      ['start', 'ltr'],
      ['end', 'rtl']
    ])(
      'falls back below the trigger when neither %s nor its opposite side fits (%s)',
      async (side, dir) => {
        await page.viewport(390, 844)
        render(sideHost(side, '155px', dir))
        const el = await openPanel()
        await waitFor(() => expect(el.getAttribute('data-side')).toBe('bottom'))
        const rect = el.getBoundingClientRect()
        expect(rect.left).toBeGreaterThanOrEqual(0)
        expect(rect.right).toBeLessThanOrEqual(390)
      }
    )

    it('keeps the end side when it fits', async () => {
      await page.viewport(1280, 800)
      render(sideHost('end', '16px'))
      const el = await openPanel()
      await waitFor(() => expect(el.getAttribute('data-side')).toBe('end'))
    })
  })

  describe('in the top layer', () => {
    it('opens its panel as a manual popover, anchored to the trigger by CSS', async () => {
      if (!supportsAnchoredPopover()) return
      render(host())
      await fireEvent.click(control())
      await waitFor(() => expect(isPlaced(panel())).toBe(true))
      const el = panel()!
      expect(isInTopLayer(el)).toBe(true)
      expect(el.getAttribute('popover')).toBe('manual')
      const name = el.style.getPropertyValue('position-anchor')
      expect(name).toMatch(/^--anchored-popover-/)
      expect(control().style.getPropertyValue('anchor-name')).toContain(name)
      expect(el.style.zIndex).toBe('')
    })

    it('stacks above the Dialog it opens from, and Esc closes it first', async () => {
      if (!supportsAnchoredPopover()) return
      const InDialog = defineComponent({
        components: { Dialog, DialogContent, Popover, PopoverTrigger, PopoverContent },
        template: `
          <Dialog :open="true">
            <DialogContent aria-label="Settings">
              <Popover>
                <PopoverTrigger><button type="button">Open</button></PopoverTrigger>
                <PopoverContent aria-label="Details"><p style="width: 200px; height: 80px">Details</p></PopoverContent>
              </Popover>
            </DialogContent>
          </Dialog>
        `
      })
      render(InDialog)
      await waitFor(() => expect(control()).not.toBeNull())
      await fireEvent.click(control())
      await waitFor(() => expect(isPlaced(panel())).toBe(true))
      const box = panel()!.getBoundingClientRect()
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      expect(panel()!.contains(hit)).toBe(true)
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(panel()).toBeNull())
      expect(document.body.querySelector('[role="dialog"][aria-modal="true"]')).not.toBeNull()
    })
  })
})

describePopoverPattern(Default)
