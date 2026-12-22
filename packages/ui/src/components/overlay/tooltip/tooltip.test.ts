import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import AutoPlacement from '../../../../examples/tooltip/auto-placement.vue'
import Default from '../../../../examples/tooltip/default.vue'
import Disabled from '../../../../examples/tooltip/disabled.vue'
import Placements from '../../../../examples/tooltip/placements.vue'
import { supportsAnchoredPopover } from '../../../composables/use-anchored-popover'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeTooltipPattern } from '../../../test/patterns'
import { isInTopLayer, isPlaced } from '../../../test/placement'
import { LazyTooltip } from './lib/lazy-tooltip'
import Tooltip from './tooltip.vue'

// The tooltip panel is Teleported to <body> (escapes the render container), so
// it must be queried from document.body — not the utils container. A frame or
// two lets onMounted (keydown listener) + the enter Transition mount settle.
const settle = async () => {
  await nextTick()
  await nextTick()
}

const byTestId = (id: string) => document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`)

const panel = () => byTestId('tooltip__panel')

// The trigger slot is a plain <button> so the trigger has something focusable
// and interactive to hover/focus, exactly like the Default example.
const composed = (props: Record<string, unknown> = {}) =>
  defineComponent({
    components: { Tooltip },
    setup() {
      return { props }
    },
    template: `
      <Tooltip v-bind="props" content="Delete domain">
        <button type="button">Trigger</button>
      </Tooltip>
    `
  })

afterEach(async () => {
  await settle()
})

describe('Tooltip', () => {
  describe('overlay: Teleport, data-state, hover/focus/Escape', () => {
    describe('closed state', () => {
      it('renders the trigger with data-state=closed and no Teleported panel', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        expect(trigger.getAttribute('data-state')).toBe('closed')
        // aria-describedby is only wired while open.
        expect(trigger.getAttribute('aria-describedby')).toBeNull()
        // The panel (v-if="isOpen && content") is not mounted while closed.
        expect(panel()).toBeNull()
      })
    })

    describe('opening on focus (immediate, no delay)', () => {
      it('focusin Teleports a role=tooltip panel to document.body and wires aria-describedby', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        // @focusin="setOpen(true)" opens synchronously (bypasses the hover delay).
        await fireEvent.focusIn(trigger)
        await settle()

        expect(trigger.getAttribute('data-state')).toBe('open')

        const tip = panel()
        expect(tip).not.toBeNull()
        expect(tip!.getAttribute('role')).toBe('tooltip')
        expect(tip!.textContent).toContain('Delete domain')

        expect(trigger.hasAttribute('aria-describedby')).toBe(false)
        const describedBy = trigger.querySelector('button')!.getAttribute('aria-describedby')
        expect(describedBy).not.toBeNull()
        expect(tip!.getAttribute('id')).toBe(describedBy)
        expect(tip!.getAttribute('aria-hidden')).toBe('false')
      })
    })

    describe('long content', () => {
      it('starts every wrapped line at the start edge instead of centring it', async () => {
        const { getByTestId } = render(composed())
        await settle()
        await fireEvent.focusIn(getByTestId('tooltip'))
        await settle()
        expect(panel()!.classList).toContain('text-start')
        expect(panel()!.classList).not.toContain('text-center')
      })
    })

    describe('closing behaviors', () => {
      it('the pointer leaving closes an open tooltip', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()
        expect(panel()).not.toBeNull()

        await userEvent.hover(trigger)
        await userEvent.unhover(trigger)
        await new Promise((resolve) => setTimeout(resolve, 150))
        await settle()

        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })

      it('Escape closes an open tooltip', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()
        expect(panel()).not.toBeNull()

        // A document-level keydown listener handles Escape while open.
        await fireEvent.keyDown(document, { key: 'Escape' })
        await settle()

        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })

      it('pressing the trigger closes an open tooltip', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()
        expect(panel()).not.toBeNull()

        await fireEvent.click(trigger)
        await settle()
        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })

      it('stays closed after Escape when the pointer comes back over the trigger, until it leaves', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()
        await fireEvent.keyDown(document, { key: 'Escape' })
        await settle()

        await fireEvent.pointerEnter(trigger)
        await new Promise((resolve) => setTimeout(resolve, 400))
        await settle()
        expect(trigger.getAttribute('data-state')).toBe('closed')

        await fireEvent.pointerLeave(trigger)
        await fireEvent.pointerEnter(trigger)
        await vi.waitFor(() => expect(trigger.getAttribute('data-state')).toBe('open'))
      })

      it('inside an open Dialog, Escape closes only the tooltip', async () => {
        const { default: Dialog } = await import('../dialog/dialog.vue')
        const { default: DialogContent } = await import('../dialog/dialog-content.vue')
        const { default: DialogTitle } = await import('../dialog/dialog-title.vue')
        render(
          defineComponent({
            components: { Dialog, DialogContent, DialogTitle, Tooltip },
            template: `
            <Dialog :default-open="true" data-testid="host-dialog">
              <DialogContent>
                <DialogTitle>Settings</DialogTitle>
                <Tooltip content="Delete domain"><button type="button">Delete</button></Tooltip>
              </DialogContent>
            </Dialog>
          `
          })
        )
        await settle()
        await fireEvent.focusIn(byTestId('tooltip') as HTMLElement)
        await settle()
        expect(panel()).not.toBeNull()

        await fireEvent.keyDown(document, { key: 'Escape' })
        await settle()
        expect(panel()).toBeNull()
        expect(byTestId('host-dialog')!.getAttribute('data-state')).toBe('open')

        await fireEvent.keyDown(document, { key: 'Escape' })
        await settle()
        expect(byTestId('host-dialog')!.getAttribute('data-state')).toBe('closed')
      })

      it('focusout to an element outside the trigger closes it', async () => {
        const { getByTestId } = render(composed())
        await settle()

        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()
        expect(panel()).not.toBeNull()

        // onFocusout closes when relatedTarget is not inside the trigger.
        await fireEvent.focusOut(trigger, { relatedTarget: document.body })
        await settle()

        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })
    })

    describe('hoverable content (WCAG 1.4.13) and long-press', () => {
      it('stays open while the pointer moves from the trigger onto the tooltip', async () => {
        const { getByTestId } = render(composed())
        await settle()
        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()
        await fireEvent.pointerLeave(trigger)
        await fireEvent.pointerEnter(panel()!)
        await new Promise((resolve) => setTimeout(resolve, 200))
        await settle()
        expect(panel()).not.toBeNull()

        await fireEvent.pointerLeave(panel()!)
        await new Promise((resolve) => setTimeout(resolve, 200))
        await settle()
        expect(panel()).toBeNull()
      })

      it('opens on a touch long-press and hides after release', async () => {
        vi.useFakeTimers()
        try {
          const { getByTestId } = render(composed())
          await nextTick()
          const trigger = getByTestId('tooltip')
          await fireEvent.pointerDown(trigger, { pointerType: 'touch' })
          vi.advanceTimersByTime(500)
          await nextTick()
          await nextTick()
          expect(trigger.getAttribute('data-state')).toBe('open')
          await fireEvent.pointerUp(trigger, { pointerType: 'touch' })
          vi.advanceTimersByTime(1500)
          await nextTick()
          expect(trigger.getAttribute('data-state')).toBe('closed')
        } finally {
          vi.useRealTimers()
        }
      })

      it('a mouse press does not open it', async () => {
        vi.useFakeTimers()
        try {
          const { getByTestId } = render(composed())
          await nextTick()
          const trigger = getByTestId('tooltip')
          await fireEvent.pointerDown(trigger, { pointerType: 'mouse' })
          vi.advanceTimersByTime(600)
          await nextTick()
          expect(trigger.getAttribute('data-state')).toBe('closed')
        } finally {
          vi.useRealTimers()
        }
      })
    })

    describe('hover open delay', () => {
      const withFakeTimers = async (run: (trigger: HTMLElement) => Promise<void>) => {
        vi.useFakeTimers()
        try {
          const { getByTestId } = render(composed())
          await nextTick()
          await run(getByTestId('tooltip'))
        } finally {
          vi.useRealTimers()
        }
      }

      const advance = async (ms: number) => {
        vi.advanceTimersByTime(ms)
        await settle()
      }

      it('a touch tap does not open it', () =>
        withFakeTimers(async (trigger) => {
          const touch = { pointerType: 'touch' }
          await fireEvent.pointerEnter(trigger, touch)
          await fireEvent.pointerDown(trigger, touch)
          await fireEvent.pointerUp(trigger, touch)
          await fireEvent.pointerLeave(trigger, touch)
          await fireEvent.mouseEnter(trigger)
          await fireEvent.click(trigger)
          await advance(2000)
          expect(panel()).toBeNull()
        }))

      it('a click before the delay keeps it closed until the pointer leaves', () =>
        withFakeTimers(async (trigger) => {
          await fireEvent.pointerEnter(trigger)
          await advance(100)
          await fireEvent.click(trigger)
          await advance(1000)
          expect(panel()).toBeNull()

          await fireEvent.pointerLeave(trigger)
          await fireEvent.pointerEnter(trigger)
          await advance(200)
          expect(panel()).not.toBeNull()
        }))

      it('opens on the first hover after Escape and focus leaving the trigger', () =>
        withFakeTimers(async (trigger) => {
          await fireEvent.focusIn(trigger)
          await settle()
          expect(trigger.getAttribute('data-state')).toBe('open')
          await fireEvent.keyDown(document, { key: 'Escape' })
          await fireEvent.focusOut(trigger, { relatedTarget: document.body })
          await fireEvent.pointerEnter(trigger)
          await advance(200)
          expect(trigger.getAttribute('data-state')).toBe('open')
        }))

      it('hover opens only after the configured delay', async () => {
        vi.useFakeTimers()
        try {
          const { getByTestId } = render(composed({ delay: 200 }))
          await nextTick()

          const trigger = getByTestId('tooltip')
          // scheduleOpen sets a timeout; nothing opens synchronously.
          await fireEvent.pointerEnter(trigger)
          await nextTick()
          expect(trigger.getAttribute('data-state')).toBe('closed')
          expect(panel()).toBeNull()

          // Advance past the delay -> setOpen(true) fires.
          vi.advanceTimersByTime(200)
          await nextTick()
          await nextTick()

          expect(trigger.getAttribute('data-state')).toBe('open')
          expect(panel()).not.toBeNull()
        } finally {
          vi.useRealTimers()
        }
      })
    })

    describe('v-model:open round-trips', () => {
      it('emits update:open(true) when focus opens it', async () => {
        const onUpdate = vi.fn()
        const { getByTestId } = render(Tooltip, {
          props: { content: 'Hint', 'onUpdate:open': onUpdate },
          slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
        })
        await settle()

        await fireEvent.focusIn(getByTestId('tooltip'))
        await settle()

        expect(onUpdate).toHaveBeenCalledTimes(1)
        expect(onUpdate).toHaveBeenCalledWith(true)
      })

      it('sets lang on the panel when the content is in another language', async () => {
        const { getByTestId } = render(Tooltip, {
          props: { content: 'Brand', lang: 'en', defaultOpen: true },
          slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
        })
        await settle()
        expect(getByTestId('tooltip__panel').getAttribute('lang')).toBe('en')
      })

      it('emits no show or hide echo, only update:open', async () => {
        const { getByTestId, emitted } = render(Tooltip, {
          props: { content: 'Hint', defaultOpen: true },
          slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
        })
        await settle()
        await fireEvent.focusIn(getByTestId('tooltip'))
        await settle()

        expect(emitted().show).toBeUndefined()
        expect(emitted().hide).toBeUndefined()
      })

      it('emits update:open(false) when it closes, and a controlled parent drives open', async () => {
        const onUpdate = vi.fn()
        const Wrapper = defineComponent({
          components: { Tooltip },
          setup() {
            const open = ref(true)
            const onUpd = (v: boolean) => {
              open.value = v
              onUpdate(v)
            }
            return { open, onUpd }
          },
          template: `
          <Tooltip content="Hint" :open="open" @update:open="onUpd">
            <button type="button">Trigger</button>
          </Tooltip>
        `
        })

        const { getByTestId } = render(Wrapper)
        await settle()

        // Parent seeds open=true (controlled) -> panel is shown.
        const trigger = getByTestId('tooltip')
        expect(trigger.getAttribute('data-state')).toBe('open')
        expect(panel()).not.toBeNull()

        await fireEvent.keyDown(document, { key: 'Escape' })
        await settle()

        expect(onUpdate).toHaveBeenLastCalledWith(false)
        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })
    })

    // NOTE: the `show` / `hide` events are intentionally omitted. They are emitted
    // from the panel's <Transition> @before-enter / @before-leave hooks. In this
    // headless Chromium environment those JS transition-lifecycle hooks never fire
    // (probed directly: the panel mounts, but onShow stays at 0 calls after 400ms),
    // so an honest assertion is impossible without faking it. The sibling
    // dialog/drawer overlay tests skip their transition-lifecycle events for the
    // same reason. `update:open` (covered above) is the reliable open/close signal.

    describe('disabled suppresses activation', () => {
      it('does not open on focus and reflects data-disabled', async () => {
        const { getByTestId } = render(composed({ disabled: true }))
        await settle()

        const trigger = getByTestId('tooltip')
        expect(trigger.getAttribute('data-disabled')).toBe('true')

        // setOpen no-ops while disabled.
        await fireEvent.focusIn(trigger)
        await settle()

        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })
    })

    describe('disabled while open', () => {
      it('closes once and leaves Escape to the layer under it', async () => {
        const onUpdate = vi.fn()
        const { getByTestId, rerender } = render(Tooltip, {
          props: { content: 'Hint', disabled: false, 'onUpdate:open': onUpdate },
          slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
        })
        await settle()
        await fireEvent.focusIn(getByTestId('tooltip'))
        await settle()
        expect(panel()).not.toBeNull()

        await rerender({ disabled: true })
        await settle()
        expect(getByTestId('tooltip').getAttribute('data-state')).toBe('closed')
        await vi.waitFor(() => expect(panel()).toBeNull())
        expect(onUpdate.mock.calls).toEqual([[true], [false]])
        const escape = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true })
        document.dispatchEvent(escape)
        expect(escape.defaultPrevented).toBe(false)
      })

      it('emits nothing when it was closed', async () => {
        const onUpdate = vi.fn()
        const { rerender } = render(Tooltip, {
          props: { content: 'Hint', disabled: false, 'onUpdate:open': onUpdate },
          slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
        })
        await rerender({ disabled: true })
        await settle()
        expect(onUpdate).not.toHaveBeenCalled()
      })
    })

    describe('empty content never surfaces a panel', () => {
      it('focus does not open when content is empty', async () => {
        const { getByTestId } = render(Tooltip, {
          props: { content: '' },
          slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
        })
        await settle()

        const trigger = getByTestId('tooltip')
        // setOpen guards `if (!props.content && next) return`.
        await fireEvent.focusIn(trigger)
        await settle()

        expect(trigger.getAttribute('data-state')).toBe('closed')
        expect(panel()).toBeNull()
      })
    })

    describe('side and align are reflected on trigger and panel', () => {
      const SIDES = ['top', 'bottom', 'start', 'end']
      it.each(['top', 'end', 'bottom', 'start'] as const)(
        'requested side=%s opens and reflects a consistent resolved data-side',
        async (side) => {
          const { getByTestId } = render(composed({ side, defaultOpen: true }))
          await settle()

          const trigger = getByTestId('tooltip')
          expect(trigger.getAttribute('data-state')).toBe('open')

          const tip = panel()
          expect(tip).not.toBeNull()

          const resolved = trigger.getAttribute('data-side')
          expect(SIDES).toContain(resolved)
          expect(tip!.getAttribute('data-side')).toBe(resolved)
          expect(tip!.getAttribute('data-align')).toBe('center')
        }
      )

      it('renders the requested align on the panel', async () => {
        render(composed({ side: 'bottom', align: 'start', defaultOpen: true }))
        await settle()
        expect(panel()!.getAttribute('data-align')).toBe('start')
      })
    })

    describe('text direction', () => {
      const atInlineEdge = (dir: 'ltr' | 'rtl') =>
        defineComponent({
          components: { Tooltip },
          template: `
            <div dir="${dir}" style="position:fixed;inset-block-start:200px;inset-inline-end:0">
              <Tooltip content="Delete domain" side="end" :default-open="true">
                <button type="button">Trigger</button>
              </Tooltip>
            </div>
          `
        })

      it('resolves side=end to the right in ltr, so a trigger on the right edge flips to start', async () => {
        render(atInlineEdge('ltr'))
        await settle()
        expect(panel()!.getAttribute('data-side')).toBe('start')
      })

      it('resolves side=end to the left in rtl, so a trigger on the left edge flips to start', async () => {
        render(atInlineEdge('rtl'))
        await settle()
        expect(panel()!.getAttribute('data-side')).toBe('start')
      })

      it('keeps side=start under rtl when the trigger sits on the left edge (start is the right side)', async () => {
        render(
          defineComponent({
            components: { Tooltip },
            template: `
              <div dir="rtl" style="position:fixed;top:200px;left:0">
                <Tooltip content="Delete domain" side="start" :default-open="true">
                  <button type="button">Trigger</button>
                </Tooltip>
              </div>
            `
          })
        )
        await settle()
        expect(panel()!.getAttribute('data-side')).toBe('start')
      })
    })

    describe('defaultOpen (uncontrolled)', () => {
      it('mounts already open when defaultOpen is set', async () => {
        const { getByTestId } = render(composed({ defaultOpen: true }))
        await settle()

        expect(getByTestId('tooltip').getAttribute('data-state')).toBe('open')
        expect(panel()).not.toBeNull()
      })
    })

    describe('accessibility (axe on the open, Teleported tooltip)', () => {
      it('the open, Teleported panel has no WCAG violations', async () => {
        render(composed({ defaultOpen: true }))
        await settle()

        const tip = panel()
        expect(tip).not.toBeNull()
        // Scope axe to the Teleported panel itself — the component's a11y-critical
        // output (role=tooltip, aria-hidden=false, theme-CSS text/bg contrast).
        // Running over the whole document.body would trip axe's best-practice
        // `region` rule on the bare test-harness content (a role=tooltip node is
        // not a landmark), which is a harness artifact, not a tooltip defect.
        await expectNoA11yViolations(tip!)
      })

      it('the trigger exposes a valid aria-describedby relationship while open', async () => {
        const { getByTestId } = render(composed({ defaultOpen: true }))
        await settle()

        const trigger = getByTestId('tooltip')
        // Scope axe to the trigger: validates the aria-describedby attribute value
        // and role semantics on the component's own root element.
        await expectNoA11yViolations(trigger)
        expect(panel()!.id).not.toBe('')
        expect(trigger.querySelector('button')!.getAttribute('aria-describedby')).toBe(panel()!.id)
      })
    })

    describe('Default fixture renders and opens', () => {
      it('composes the Default trigger and opens on focus', async () => {
        const { getByTestId } = render(Default)
        await settle()

        const trigger = getByTestId('tooltip')
        await fireEvent.focusIn(trigger)
        await settle()

        const tip = panel()
        expect(tip).not.toBeNull()
        expect(tip!.getAttribute('role')).toBe('tooltip')
        expect(tip!.textContent).toContain('Copies the request ID to the clipboard')
      })
    })
  })

  describe('keyboard map (spec)', () => {
    const sandwich = defineComponent({
      components: { Tooltip },
      template: `
      <div>
        <button type="button" data-testid="before">Before</button>
        <Tooltip content="Delete domain">
          <button type="button" data-testid="target">Trigger</button>
        </Tooltip>
        <button type="button" data-testid="after">After</button>
      </div>
    `
    })

    const focusTarget = async () => {
      const view = render(sandwich)
      await settle()
      view.getByTestId('before').focus()
      await userEvent.keyboard('{Tab}')
      await settle()
      return view
    }

    it('Tab onto the trigger opens the tooltip at once', async () => {
      const { getByTestId } = await focusTarget()
      expect(document.activeElement).toBe(getByTestId('target'))
      expect(panel()).not.toBeNull()
    })

    it('Escape closes the tooltip and keeps focus on the trigger', async () => {
      const { getByTestId } = await focusTarget()
      await userEvent.keyboard('{Escape}')
      await settle()
      await vi.waitFor(() => expect(panel()).toBeNull())
      expect(document.activeElement).toBe(getByTestId('target'))
    })

    it('Tab away from the trigger closes the tooltip', async () => {
      const { getByTestId } = await focusTarget()
      await userEvent.keyboard('{Tab}')
      await settle()
      expect(document.activeElement).toBe(getByTestId('after'))
      await vi.waitFor(() => expect(panel()).toBeNull())
    })
  })

  describe('focus that is not keyboard focus (R2-A-3)', () => {
    it('a pointer press that focuses the trigger does not open it from focus', async () => {
      const { getByRole } = render(
        defineComponent({
          components: { Tooltip },
          template: `<Tooltip content="Hint" :delay="60000"><button type="button">Trigger</button></Tooltip>`
        })
      )
      await settle()
      const trigger = getByRole('button', { name: 'Trigger' })
      await userEvent.click(trigger)
      await settle()
      expect(document.activeElement).toBe(trigger)
      expect(panel()).toBeNull()
    })

    it('focus coming back from a popup that does not hold the trigger does not reopen it', async () => {
      const { getByRole } = render(
        defineComponent({
          components: { Tooltip },
          template: `
          <div>
            <Tooltip content="Hint"><button type="button" aria-haspopup="dialog" aria-expanded="false">Trigger</button></Tooltip>
            <div role="dialog" aria-label="Popup"><button type="button">Inside</button></div>
          </div>
        `
        })
      )
      await settle()
      getByRole('button', { name: 'Inside' }).focus()
      getByRole('button', { name: 'Trigger' }).focus()
      await settle()
      expect(panel()).toBeNull()
    })
    it('Tab out of an inline listbox onto a trigger opens it (A7-R3-4)', async () => {
      const { getByRole } = render(
        defineComponent({
          components: { Tooltip },
          template: `
          <div>
            <ul role="listbox" aria-label="Files"><li role="option" tabindex="0" aria-selected="true">a.txt</li></ul>
            <Tooltip content="Delete file"><button type="button" aria-label="Delete">x</button></Tooltip>
          </div>
        `
        })
      )
      await settle()
      getByRole('option', { name: 'a.txt' }).focus()
      await userEvent.tab()
      await settle()
      expect(document.activeElement).toBe(getByRole('button', { name: 'Delete' }))
      expect(panel()).not.toBeNull()
    })
  })

  describe('one tooltip at a time', () => {
    const pair = defineComponent({
      components: { Tooltip },
      template: `
        <div>
          <Tooltip content="Open first" data-testid="first"><button type="button">First</button></Tooltip>
          <Tooltip content="Open second" data-testid="second"><button type="button">Second</button></Tooltip>
        </div>
      `
    })

    it('Tab from one trigger to the next leaves only the second tooltip open', async () => {
      const { getByRole } = render(pair)
      await settle()
      getByRole('button', { name: 'First' }).focus()
      await settle()
      expect(byTestId('first__panel')).not.toBeNull()
      await userEvent.tab()
      await settle()
      expect(document.activeElement).toBe(getByRole('button', { name: 'Second' }))
      expect(document.body.querySelectorAll('[role="tooltip"]')).toHaveLength(1)
      expect(byTestId('second__panel')).not.toBeNull()
      expect(byTestId('first')?.getAttribute('data-state')).toBe('closed')
    })

    it('hovering a second trigger closes the first one, which still has focus', async () => {
      const { getByRole } = render(pair)
      await settle()
      getByRole('button', { name: 'First' }).focus()
      await settle()
      await userEvent.hover(getByRole('button', { name: 'Second' }))
      await vi.waitFor(() => expect(byTestId('second__panel')).not.toBeNull())
      await settle()
      expect(byTestId('first')?.getAttribute('data-state')).toBe('closed')
      expect(document.body.querySelectorAll('[role="tooltip"]')).toHaveLength(1)
    })
  })

  describe('global listeners', () => {
    it('listens for Escape on the document only while open', async () => {
      const add = vi.spyOn(document, 'addEventListener')
      const remove = vi.spyOn(document, 'removeEventListener')
      const keydowns = (spy: typeof add) =>
        spy.mock.calls.filter(
          ([type, listener]) =>
            type === 'keydown' && (listener as { name?: string }).name === 'onDocumentKeydown'
        ).length
      try {
        const { getByRole } = render(composed())
        await settle()
        expect(keydowns(add)).toBe(0)
        await fireEvent.focusIn(getByRole('button', { name: 'Trigger' }))
        await settle()
        expect(panel()).not.toBeNull()
        expect(keydowns(add)).toBe(1)
        const removedBefore = keydowns(remove)
        await fireEvent.keyDown(document, { key: 'Escape' })
        await settle()
        expect(keydowns(remove)).toBe(removedBefore + 1)
      } finally {
        vi.restoreAllMocks()
      }
    })
  })

  describe('LazyTooltip', () => {
    it('sets lang on the panel, never on the trigger', async () => {
      const { getByTestId } = render(LazyTooltip, {
        props: { content: 'Brand', lang: 'en' },
        slots: { default: () => h('button', { type: 'button' }, 'Trigger') }
      })
      await settle()
      const trigger = getByTestId('tooltip')
      expect(trigger.getAttribute('lang')).toBeNull()

      await vi.waitFor(async () => {
        await fireEvent.focusIn(trigger)
        expect(panel()).not.toBeNull()
      })
      expect(panel()?.getAttribute('lang')).toBe('en')
    })
  })

  describe('in the top layer', () => {
    it('shows its panel as a manual popover anchored to the trigger by CSS', async () => {
      if (!supportsAnchoredPopover()) return
      const { container, getByRole } = render(composed())
      await fireEvent.focusIn(getByRole('button'))
      await vi.waitFor(() => expect(isPlaced(panel())).toBe(true))
      const el = panel()!
      expect(isInTopLayer(el)).toBe(true)
      const name = el.style.getPropertyValue('position-anchor')
      const anchor = container.querySelector<HTMLElement>('[style*="anchor-name"]')
      expect(anchor?.style.getPropertyValue('anchor-name')).toContain(name)
    })
  })
  describe('examples', () => {
    it('Disabled renders the trigger and opens no hint on focus', async () => {
      const { getByTestId } = render(Disabled)
      await settle()
      const trigger = getByTestId('tooltip')
      expect(trigger.hasAttribute('data-disabled')).toBe(true)
      expect(trigger.querySelector('button')).not.toBeNull()
      await fireEvent.focusIn(trigger)
      await settle()
      expect(trigger.getAttribute('data-state')).toBe('closed')
      expect(panel()).toBeNull()
    })

    it('Placements sets one trigger on each of the four sides', async () => {
      const { getAllByTestId } = render(Placements)
      await settle()
      const sides = getAllByTestId('tooltip').map((el) => el.getAttribute('data-side'))
      expect(sides).toEqual(['top', 'end', 'bottom', 'start'])
    })

    it('AutoPlacement opens the first row below and a later row above', async () => {
      const { getAllByTestId } = render(AutoPlacement)
      await settle()
      const triggers = getAllByTestId('tooltip')
      expect(triggers).toHaveLength(8)

      await fireEvent.focusIn(triggers[0]!)
      await vi.waitFor(() => expect(triggers[0]!.getAttribute('data-side')).toBe('bottom'))
      await fireEvent.keyDown(document, { key: 'Escape' })
      await settle()

      triggers[3]!.scrollIntoView({ block: 'center' })
      await fireEvent.focusIn(triggers[3]!)
      await vi.waitFor(() => expect(triggers[3]!.getAttribute('data-side')).toBe('top'))
    })
  })
})

describeTooltipPattern(Default)
