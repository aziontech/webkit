import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { commands, page, server, userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, type Ref, ref } from 'vue'

import { expectNoA11yViolations } from '../../../test/axe'
import { overscroll } from '../../../test/overscroll'
import PropertyFilter from '../property-filter/property-filter.vue'
import FilterMenuChipGroup from './filter-menu-chip-group/filter-menu-chip-group.vue'
import type { FilterMenuModel } from './types'

const NAMES = ['Workload', 'Status', 'Region', 'Method', 'Host', 'Country', 'Cache', 'Protocol']
const properties = NAMES.map((label) => ({ key: label.toLowerCase(), label }))
const fields = NAMES.map((label) => ({
  id: label.toLowerCase(),
  label,
  options: [{ value: 'a', label: 'Production' }]
}))

type Dir = 'ltr' | 'rtl'
type Kind = 'PropertyFilter' | 'FilterMenu.ChipGroup'

const frame = () => new Promise((done) => requestAnimationFrame(() => done(null)))
const settle = async () => {
  await nextTick()
  for (let step = 0; step < 3; step++) await frame()
}

const queryOf = (count: number) => ({
  operation: 'and' as const,
  tokens: properties
    .slice(0, count)
    .map(({ key }) => ({ propertyKey: key, operator: '=' as const, value: 'production' }))
})
const modelOf = (count: number): FilterMenuModel =>
  Object.fromEntries(fields.slice(0, count).map(({ id }) => [id, ['a']]))

const hostOf = (kind: Kind, dir: Dir, width: number, count: Ref<number>, disabled: boolean) =>
  defineComponent({
    setup: () => {
      const query = ref(queryOf(count.value))
      const model = ref(modelOf(count.value))
      const strip = () =>
        kind === 'PropertyFilter'
          ? h(PropertyFilter, {
              properties,
              disabled,
              query: count.value === query.value.tokens.length ? query.value : queryOf(count.value),
              'onUpdate:query': (next: unknown) => {
                query.value = next as typeof query.value
                count.value = query.value.tokens.length
              },
              'data-testid': 'owner'
            })
          : h(FilterMenuChipGroup, {
              fields,
              modelValue:
                count.value === Object.keys(model.value).length
                  ? model.value
                  : modelOf(count.value),
              'onUpdate:modelValue': (next: FilterMenuModel) => {
                model.value = next
                count.value = Object.keys(next).length
              },
              'data-testid': 'owner'
            })
      return () => h('div', { dir, style: `width: ${width}px; margin: 40px` }, [strip()])
    }
  })

const mount = async (
  kind: Kind,
  { dir = 'ltr' as Dir, count = ref(8), width = 340, disabled = false } = {}
) => {
  const view = render(hostOf(kind, dir, width, count, disabled))
  await settle()
  const part = (name: string) => view.queryByTestId(`owner__${name}`)
  const scroller = part('scroller')!
  const chips = () => Array.from(scroller.querySelectorAll<HTMLElement>('[data-slot=chip]'))
  const inside = (el: Element) => {
    const box = el.getBoundingClientRect()
    const frameBox = scroller.getBoundingClientRect()
    return box.left >= frameBox.left - 0.5 && box.right <= frameBox.right + 0.5
  }
  const scrollTo = async (distance: number) => {
    scroller.scrollLeft = dir === 'rtl' ? -distance : distance
    await settle()
  }
  const removes = () =>
    chips().map((chip) => chip.querySelector<HTMLElement>('[data-testid$="__remove"]')!)
  return { view, part, scroller, chips, inside, scrollTo, removes, count }
}

const KINDS: Kind[] = ['PropertyFilter', 'FilterMenu.ChipGroup']
const EACH = KINDS.flatMap((kind) => (['ltr', 'rtl'] as const).map((dir) => [kind, dir] as const))

const boxesOf = (chips: HTMLElement[]) =>
  chips.map((chip) =>
    Array.from(chip.querySelectorAll<HTMLElement>('[data-slot=touch-target]'), (target) =>
      target.getBoundingClientRect()
    )
  )

const expectTargets = (chips: HTMLElement[], removes: HTMLElement[], size: number) => {
  for (const button of removes) {
    const target = button.querySelector('[data-slot=touch-target]')!.getBoundingClientRect()
    expect(Math.round(target.width)).toBeGreaterThanOrEqual(size)
    expect(Math.round(target.height)).toBeGreaterThanOrEqual(size)
  }
  const boxes = boxesOf(chips)
  for (const [index, own] of boxes.entries()) {
    const next = boxes[index + 1] ?? []
    for (const box of own)
      for (const other of next) expect(box.right).toBeLessThanOrEqual(other.left + 0.5)
  }
}

describe('FilterMenu', () => {
  describe.each(EACH)('applied filters on one line (%s, %s)', (kind, dir) => {
    it('keeps every chip on one line inside its own width, whatever the count', async () => {
      const count = ref(1)
      const { chips, scroller, part } = await mount(kind, { dir, count })
      const height = part('strip')!.getBoundingClientRect().height
      expect(scroller.scrollWidth).toBe(scroller.clientWidth)
      count.value = 8
      await settle()
      await vi.waitFor(() => expect(chips()).toHaveLength(8))
      expect(
        new Set(chips().map((chip) => Math.round(chip.getBoundingClientRect().top))).size
      ).toBe(1)
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
      expect(part('strip')!.getBoundingClientRect().height).toBe(height)
      expect(part('strip')!.getBoundingClientRect().width).toBeLessThanOrEqual(340)
    })

    it('fades and offers an arrow only on a side with more chips', async () => {
      const { part, scroller, scrollTo } = await mount(kind, { dir })
      const fades = () => [
        scroller.parentElement!.hasAttribute('data-overflow-start'),
        scroller.parentElement!.hasAttribute('data-overflow-end')
      ]
      const arrows = () => [part('previous') !== null, part('next') !== null]
      const reach = scroller.scrollWidth - scroller.clientWidth
      expect([fades(), arrows()]).toEqual([
        [false, true],
        [false, true]
      ])
      await scrollTo(reach / 2)
      expect([fades(), arrows()]).toEqual([
        [true, true],
        [true, true]
      ])
      await scrollTo(reach)
      expect([fades(), arrows()]).toEqual([
        [true, false],
        [true, false]
      ])
      expect(getComputedStyle(scroller).scrollbarWidth).toBe('none')
      expect(getComputedStyle(scroller).overscrollBehaviorX).toBe('none')
      expect(getComputedStyle(scroller).maskImage).toBe('none')
    })

    it('shows nothing at the start while iOS stretches it', async () => {
      const { part, scroller } = await mount(kind, { dir })
      overscroll(scroller, dir === 'rtl' ? 120 : -120)
      await settle()
      expect(part('previous')).toBeNull()
      expect(part('next')).not.toBeNull()
      expect(scroller.parentElement!.hasAttribute('data-overflow-start')).toBe(false)
    })

    it('moves a view on with the arrow at its edge', async () => {
      const { part, scroller } = await mount(kind, { dir })
      await fireEvent.click(part('next')!)
      await vi.waitFor(() => expect(part('previous')).not.toBeNull())
      expect(Math.sign(scroller.scrollLeft)).toBe(dir === 'rtl' ? -1 : 1)
    })

    it('reaches every chip with Tab, in view', async () => {
      const { removes, inside } = await mount(kind, { dir })
      const seen = new Set<Element>()
      for (let step = 0; step < 30; step++) {
        await userEvent.tab()
        const at = removes().find((button) => button === document.activeElement)
        if (!at) continue
        seen.add(at)
        await settle()
        expect(inside(at)).toBe(true)
      }
      expect(seen.size).toBe(8)
    })

    it('moves with the arrow keys, Home and End, in view', async () => {
      const { removes, inside } = await mount(kind, { dir })
      const forward = dir === 'rtl' ? '{ArrowLeft}' : '{ArrowRight}'
      const back = dir === 'rtl' ? '{ArrowRight}' : '{ArrowLeft}'
      const first = removes()[0]!
      first.focus()
      await userEvent.keyboard('{End}')
      await settle()
      expect(document.activeElement).toBe(removes().at(-1))
      expect(inside(document.activeElement!)).toBe(true)
      await userEvent.keyboard(back)
      expect(document.activeElement).not.toBe(removes().at(-1))
      await userEvent.keyboard('{Home}')
      await settle()
      expect(first.closest('[data-slot=chip]')!.contains(document.activeElement)).toBe(true)
      const start = document.activeElement
      await userEvent.keyboard(forward)
      expect(document.activeElement).not.toBe(start)
    })

    it('brings a new chip into view and stays put when one goes', async () => {
      const count = ref(7)
      const { chips, inside, scroller, scrollTo, removes } = await mount(kind, { dir, count })
      count.value = 8
      await vi.waitFor(() => {
        expect(chips()).toHaveLength(8)
        expect(inside(chips()[7]!)).toBe(true)
      })
      await scrollTo(150)
      const at = scroller.scrollLeft
      count.value = 7
      await vi.waitFor(() => expect(chips()).toHaveLength(7))
      await settle()
      expect(scroller.scrollLeft).toBe(at)
      const shown = removes().find((button) => inside(button))!
      await userEvent.click(shown)
      await vi.waitFor(() => expect(chips()).toHaveLength(6))
      await settle()
      expect(inside(document.activeElement!)).toBe(true)
    })

    it('has no axe violations while it overflows', async () => {
      const { view } = await mount(kind, { dir })
      await expectNoA11yViolations(view.container)
    })
  })

  describe('around the PropertyFilter field', () => {
    it('starts on the start edge of the field and keeps Clear filters outside the scroller', async () => {
      const { view, chips, part, scroller, scrollTo } = await mount('PropertyFilter')
      const field = view.getByTestId('owner').getBoundingClientRect()
      expect(chips()[0]!.getBoundingClientRect().left).toBeCloseTo(field.left, 0)
      const clear = part('clear')!
      expect(scroller.contains(clear)).toBe(false)
      const before = clear.getBoundingClientRect()
      await scrollTo(200)
      expect(clear.getBoundingClientRect().left).toBe(before.left)
      expect(before.right).toBeLessThanOrEqual(field.right + 0.5)
    })

    it('is a tab stop only while disabled with chips out of view', async () => {
      const wide = await mount('PropertyFilter', { disabled: true, count: ref(1) })
      expect(wide.scroller.hasAttribute('tabindex')).toBe(false)
      wide.view.unmount()
      const held = await mount('PropertyFilter', { disabled: true })
      expect(held.scroller.tabIndex).toBe(0)
      held.view.unmount()
      const live = await mount('PropertyFilter')
      expect(live.scroller.hasAttribute('tabindex')).toBe(false)
    })
  })

  describe.each(KINDS)('chip size and targets (%s)', (kind) => {
    it('draws chips shorter than the field, with a 24px target each, on a mouse', async () => {
      const { chips, removes } = await mount(kind)
      for (const chip of chips()) expect(chip.getBoundingClientRect().height).toBeLessThan(32)
      expectTargets(chips(), removes(), 24)
    })

    describe.skipIf(server.browser !== 'chromium')('on touch', () => {
      beforeEach(async () => {
        await page.viewport(390, 800)
        await commands.emulateTouch(true)
      })
      afterEach(async () => {
        await commands.emulateTouch(false)
      })

      it('keeps the chips that size, answers across 44px and hides the arrows', async () => {
        const { chips, removes, part } = await mount(kind)
        for (const chip of chips()) expect(chip.getBoundingClientRect().height).toBeLessThan(32)
        expectTargets(chips(), removes(), 44)
        expect(part('next')!.checkVisibility()).toBe(false)
      })
    })
  })
})
