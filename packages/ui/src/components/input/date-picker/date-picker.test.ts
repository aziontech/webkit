import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import ClearPart from '../../../../examples/date-picker/clear-part.vue'
import Clearable from '../../../../examples/date-picker/clearable.vue'
import Default from '../../../../examples/date-picker/default.vue'
import Disabled from '../../../../examples/date-picker/disabled.vue'
import Horizontal from '../../../../examples/date-picker/horizontal.vue'
import Invalid from '../../../../examples/date-picker/invalid.vue'
import MinMax from '../../../../examples/date-picker/min-max.vue'
import Sizes from '../../../../examples/date-picker/sizes.vue'
import WithTime from '../../../../examples/date-picker/with-time.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { describeGridPattern } from '../../../test/patterns'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import Field from '../field/field.vue'
import FieldDescription from '../field/field-description/field-description.vue'
import FieldLabel from '../field/field-label/field-label.vue'
import DatePicker, { type DatePickerValue } from './index'

// A fixed anchor keeps every assertion deterministic — the visible month is
// seeded from the committed value when the popover opens, so October 2026 is
// always rendered.
const OCT_8 = new Date(2026, 9, 8)
const OCT_2026_LABEL = 'October 2026'

/** Query the Teleported popover from document.body (it escapes the container). */
const getPopover = (testId = 'date-picker'): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${testId}__popover"]`)

/** Click the trigger, wait for the popover, and let the focus trap settle. */
const openDatePicker = async (
  getByTestId: (id: string) => HTMLElement,
  testId = 'date-picker'
): Promise<HTMLElement> => {
  await fireEvent.click(getByTestId(`${testId}__trigger`))

  const popover = await waitFor(() => {
    const el = getPopover(testId)
    expect(el).toBeTruthy()
    return el as HTMLElement
  })

  // The focus trap moves focus to the panel's first focusable on the next tick;
  // wait it out so tests that move focus themselves are not raced.
  await nextTick()

  return popover
}

// Finds the day button whose textContent (the day number) matches `label`
// AND that is NOT an adjacent-month (outside) cell — the 6x7 grid renders
// leading/trailing days from neighbouring months with the same number.
const findDayButton = (popover: HTMLElement, label: number): HTMLButtonElement => {
  const days = Array.from(
    popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-picker__day"]')
  )
  const match = days.find(
    (day) => day.textContent?.trim() === String(label) && day.getAttribute('data-outside') === null
  )

  if (!match) {
    throw new Error(`No in-month day button labelled ${label} found`)
  }

  return match
}

describe('DatePicker', () => {
  describe('basics', () => {
    beforeEach(() => {
      // Teleported panels would leak across tests if a wrapper unmounted
      // mid-transition; scrub any stray panel so document.body queries stay
      // deterministic.
      document.body.querySelectorAll('[data-testid$="__popover"]').forEach((el) => el.remove())
    })

    // ---- Trigger & popover open/close ----------------------------------------

    it('renders closed by default: trigger with placeholder, no popover, no grid', () => {
      const { getByTestId } = render(DatePicker)

      const root = getByTestId('date-picker')
      expect(root.tagName).toBe('DIV')
      expect(root.getAttribute('data-state')).toBe('closed')

      const trigger = getByTestId('date-picker__trigger')
      expect(trigger.getAttribute('aria-haspopup')).toBe('dialog')
      expect(trigger.getAttribute('aria-expanded')).toBe('false')
      expect(trigger.textContent).toContain('Select a date')

      expect(getPopover()).toBeNull()
      expect(document.body.querySelector('[data-testid="date-picker__grid"]')).toBeNull()
    })

    it('opens the Teleported popover on trigger click and emits update:open', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      expect(popover.getAttribute('role')).toBe('dialog')
      expect(popover.getAttribute('aria-label')).toBe('Choose date')
      expect(within(popover).getByRole('grid')).toBeTruthy()

      expect(getByTestId('date-picker').getAttribute('data-state')).toBe('open')
      expect(getByTestId('date-picker__trigger').getAttribute('aria-expanded')).toBe('true')
      expect(emitted()['update:open']).toEqual([[true]])
    })

    it('honors a consumer-supplied data-testid on the root and derives the sub-part testids', async () => {
      const { getByTestId } = render(DatePicker, {
        attrs: { 'data-testid': 'my-date-picker' }
      })

      expect(getByTestId('my-date-picker').tagName).toBe('DIV')
      expect(getByTestId('my-date-picker__trigger').getAttribute('aria-haspopup')).toBe('dialog')

      const popover = await openDatePicker(getByTestId, 'my-date-picker')
      expect(popover.getAttribute('role')).toBe('dialog')
      expect(popover.querySelector('[data-testid="my-date-picker__apply"]')).toBeTruthy()
      expect(
        popover.querySelectorAll('[data-testid="my-date-picker__day"]').length
      ).toBeGreaterThan(0)
      expect(popover.querySelector('[data-testid="my-date-picker__grid"]')).toBeTruthy()
      expect(popover.querySelector('[data-testid="my-date-picker__fields"]')).toBeTruthy()
      expect(popover.querySelector('[data-testid="date-picker__day"]')).toBeNull()
    })

    it('Escape closes the popover, emits update:open=false and returns focus to the trigger', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      await openDatePicker(getByTestId)
      await userEvent.keyboard('{Escape}')

      await waitFor(() => expect(getPopover()).toBeNull())
      const openEvents = emitted()['update:open']
      expect(openEvents[openEvents.length - 1]).toEqual([false])
      expect(document.activeElement).toBe(getByTestId('date-picker__trigger'))
    })

    it('closes the popover on an outside mousedown', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      await openDatePicker(getByTestId)
      await fireEvent.mouseDown(document.body)

      await waitFor(() => expect(getPopover()).toBeNull())
      expect(getByTestId('date-picker').getAttribute('data-state')).toBe('closed')
    })

    it('listens for outside mousedowns on the document only while open', async () => {
      const add = vi.spyOn(document, 'addEventListener')
      const outside = () =>
        add.mock.calls.filter(
          ([type, listener]) =>
            type === 'mousedown' && (listener as { name?: string }).name === 'onDocumentMousedown'
        ).length
      try {
        const { getByTestId } = render(DatePicker, { props: { modelValue: OCT_8 } })
        await nextTick()
        expect(outside()).toBe(0)
        await openDatePicker(getByTestId)
        expect(outside()).toBe(1)
      } finally {
        vi.restoreAllMocks()
      }
    })

    // ---- Grid structure & a11y roles ------------------------------------------

    it('exposes grid a11y roles: rows, columnheaders (weekday labels) and gridcells', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)
      const grid = within(popover).getByRole('grid')
      expect(grid.getAttribute('aria-label')).toBe(OCT_2026_LABEL)

      // 7 weekday column headers + their labels.
      const columnHeaders = grid.querySelectorAll('[role="columnheader"]')
      expect(columnHeaders).toHaveLength(7)
      expect(
        Array.from(columnHeaders).map((h) => h.querySelector('[aria-hidden="true"]')?.textContent)
      ).toEqual(['S', 'M', 'T', 'W', 'T', 'F', 'S'])
      expect(
        Array.from(columnHeaders).map((h) => h.querySelector('.sr-only')?.textContent)
      ).toEqual(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])

      // 1 weekday row + 6 week rows.
      expect(grid.querySelectorAll('[role="row"]')).toHaveLength(7)
      // 6 rows of 7 = 42 gridcells / day buttons.
      expect(grid.querySelectorAll('[role="gridcell"]')).toHaveLength(42)
      expect(popover.querySelectorAll('[data-testid="date-picker__day"]')).toHaveLength(42)
    })

    it('marks the selected single day: aria-selected, data-selected and band=single', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      const selected = findDayButton(popover, 8)
      expect(selected.getAttribute('data-selected')).toBe('true')
      expect(selected.getAttribute('data-band')).toBe('single')

      // The wrapping gridcell carries aria-selected.
      const cell = selected.closest('[role="gridcell"]')
      expect(cell?.getAttribute('aria-selected')).toBe('true')
    })

    // ---- Selection: draft + Apply / immediate commit ---------------------------

    it('stages day clicks in a draft and only commits on Apply (default show-apply)', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      await fireEvent.click(findDayButton(popover, 12))

      expect(findDayButton(popover, 12).getAttribute('data-band')).toBe('single')
      expect(emitted()['update:modelValue']).toBeUndefined()

      await fireEvent.click(within(popover).getByTestId('date-picker__apply'))

      const events = emitted<unknown[]>()['update:modelValue']
      expect(events).toHaveLength(1)
      expect((events[0][0] as Date).getDate()).toBe(12)

      const applied = emitted()['apply']
      expect(applied).toHaveLength(1)
      const [applyEvent, applyValue] = applied[0] as [Event, Date]
      expect(applyEvent).toBeInstanceOf(MouseEvent)
      expect(applyValue.getDate()).toBe(12)

      // Apply also closes the popover.
      await waitFor(() => expect(getPopover()).toBeNull())
      expect(getByTestId('date-picker').getAttribute('data-state')).toBe('closed')
    })

    it('Apply from the keyboard emits apply with the event first and the committed date', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      await fireEvent.click(findDayButton(popover, 12))

      within(popover).getByTestId('date-picker__apply').focus()
      await userEvent.keyboard('{Enter}')

      const applied = emitted()['apply']
      expect(applied).toHaveLength(1)
      const [event, value] = applied[0] as [Event, Date]
      expect(event).toBeInstanceOf(Event)
      expect(value.getDate()).toBe(12)
    })

    it('returns focus to the trigger after Apply', async () => {
      const { getByTestId } = render(DatePicker, { props: { modelValue: OCT_8 } })
      const popover = await openDatePicker(getByTestId)
      await fireEvent.click(findDayButton(popover, 12))
      within(popover).getByTestId('date-picker__apply').focus()
      await userEvent.keyboard('{Enter}')
      const trigger = getByTestId('date-picker__trigger')
      await waitFor(() =>
        expect(trigger === document.activeElement || trigger.contains(document.activeElement)).toBe(
          true
        )
      )
    })

    it('returns focus to the trigger after a pick that closes the calendar', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8, showApply: false }
      })
      const popover = await openDatePicker(getByTestId)
      findDayButton(popover, 20).focus()
      await userEvent.keyboard('{Enter}')
      const trigger = getByTestId('date-picker__trigger')
      await waitFor(() =>
        expect(trigger === document.activeElement || trigger.contains(document.activeElement)).toBe(
          true
        )
      )
    })

    it('has no range mode: a mode="range" attribute still picks one date', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: null, showApply: false },
        attrs: { mode: 'range', period: true }
      })

      const popover = await openDatePicker(getByTestId)
      expect(within(popover).queryByLabelText('End')).toBeNull()
      await fireEvent.click(findDayButton(popover, 12))

      const value = emitted<unknown[]>()['update:modelValue'][0][0]
      expect(value).toBeInstanceOf(Date)
      expect(getByTestId('date-picker').querySelector('[aria-haspopup="menu"]')).toBeNull()
    })

    it('show-apply=false commits the clicked Date immediately in single mode', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8, showApply: false }
      })

      const popover = await openDatePicker(getByTestId)
      await fireEvent.click(findDayButton(popover, 15))

      const events = emitted<unknown[]>()['update:modelValue']
      expect(events).toHaveLength(1)

      const payload = events[0][0] as Date
      expect(payload).toBeInstanceOf(Date)
      expect(payload.getFullYear()).toBe(2026)
      expect(payload.getMonth()).toBe(9)
      expect(payload.getDate()).toBe(15)

      // A complete immediate selection closes the popover.
      await waitFor(() => expect(getPopover()).toBeNull())
    })

    // ---- Month navigation -------------------------------------------------------

    // The month label and the prev/next controls sit OUTSIDE the <Transition>, so a
    // month change swaps only the day strip. Inside it, Vue would tear the pressed
    // button down mid-click and focus would fall back to the body — a keyboard user
    // would have to re-find the control to page a second month.
    it('keeps the month controls mounted and focused across a month change', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)
      const next = within(popover).getByRole('button', { name: 'Next month' })

      next.focus()
      expect(document.activeElement).toBe(next)

      await fireEvent.click(next)
      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('November 2026')
      )

      // Same node, not a re-created one — and it still holds focus.
      expect(within(popover).getByRole('button', { name: 'Next month' })).toBe(next)
      expect(document.activeElement).toBe(next)
    })

    it('emits month-change and updates the grid label when Next / Previous are clicked', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      await fireEvent.click(within(popover).getByRole('button', { name: 'Next month' }))
      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('November 2026')
      )

      await fireEvent.click(within(popover).getByRole('button', { name: 'Previous month' }))
      await fireEvent.click(within(popover).getByRole('button', { name: 'Previous month' }))
      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('September 2026')
      )

      const events = emitted()['month-change'] as Array<[{ year: number; month: number }]>
      expect(events).toHaveLength(3)
      expect(events[0][0]).toEqual({ year: 2026, month: 10 }) // November (0-indexed)
      expect(events[1][0]).toEqual({ year: 2026, month: 9 }) // October
      expect(events[2][0]).toEqual({ year: 2026, month: 8 }) // September
    })

    it('jumps to the month and year picked in the caption selects, keeping the arrows', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })
      const thisYear = new Date().getFullYear()
      const popover = await openDatePicker(getByTestId)
      expect(popover.querySelector('select')).toBeNull()
      const month = within(popover).getByRole('combobox', { name: 'Month' })
      const year = within(popover).getByRole('combobox', { name: 'Year' })
      expect(month.textContent?.trim()).toBe('October')
      expect(year.textContent?.trim()).toBe('2026')

      await userEvent.click(month)
      const months = await waitFor(() => {
        const list = document.body.querySelector<HTMLElement>(
          '[data-testid="date-picker__month-list"]'
        )
        expect(list).toBeTruthy()
        return list as HTMLElement
      })
      expect(within(months).getAllByRole('option')).toHaveLength(12)
      await userEvent.click(within(months).getByRole('option', { name: 'February' }))
      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('February 2026')
      )
      expect(getPopover()).toBeTruthy()

      await userEvent.click(year)
      const years = await waitFor(() => {
        const list = document.body.querySelector<HTMLElement>(
          '[data-testid="date-picker__year-list"]'
        )
        expect(list).toBeTruthy()
        return list as HTMLElement
      })
      const labels = () =>
        within(years)
          .getAllByRole('option')
          .map((option) => option.textContent?.trim())
      await waitFor(() => expect(labels().at(-1)).toBe(String(Math.max(thisYear + 10, 2026))))
      expect(labels()[0]).toBe(String(Math.min(thisYear - 10, 2026)))
      await userEvent.keyboard('{Escape}')
      await waitFor(() =>
        expect(document.body.querySelector('[data-testid="date-picker__year-list"]')).toBeNull()
      )
      expect(getPopover()).toBeTruthy()
      await userEvent.click(year)
      const reopened = await waitFor(() => {
        const list = document.body.querySelector<HTMLElement>(
          '[data-testid="date-picker__year-list"]'
        )
        expect(list).toBeTruthy()
        return list as HTMLElement
      })
      await userEvent.click(within(reopened).getByRole('option', { name: '2030' }))
      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('February 2030')
      )

      await fireEvent.click(within(popover).getByRole('button', { name: 'Next month' }))
      await waitFor(() => expect(month.textContent?.trim()).toBe('March'))
      const events = emitted()['month-change'] as Array<[{ year: number; month: number }]>
      expect(events.at(-1)?.[0]).toEqual({ year: 2030, month: 2 })
    })

    it('bounds the year list by min and max and keeps the month inside them', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8, min: new Date(2025, 5, 10), max: new Date(2027, 2, 5) }
      })
      const popover = await openDatePicker(getByTestId)
      await userEvent.click(within(popover).getByRole('combobox', { name: 'Year' }))
      const years = await waitFor(() => {
        const list = document.body.querySelector<HTMLElement>(
          '[data-testid="date-picker__year-list"]'
        )
        expect(list).toBeTruthy()
        return list as HTMLElement
      })
      expect(
        within(years)
          .getAllByRole('option')
          .map((option) => option.textContent?.trim())
      ).toEqual(['2025', '2026', '2027'])
      await userEvent.click(within(years).getByRole('option', { name: '2027' }))
      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('March 2027')
      )
      await userEvent.click(within(popover).getByRole('combobox', { name: 'Month' }))
      const months = await waitFor(() => {
        const list = document.body.querySelector<HTMLElement>(
          '[data-testid="date-picker__month-list"]'
        )
        expect(list).toBeTruthy()
        return list as HTMLElement
      })
      expect(
        within(months).getByRole('option', { name: 'April' }).getAttribute('aria-disabled')
      ).toBe('true')
      expect(
        within(months).getByRole('option', { name: 'March' }).getAttribute('aria-disabled')
      ).not.toBe('true')
    })

    it('re-seeds the visible month from the committed value on reopen', async () => {
      const { getByTestId, rerender } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      let popover = await openDatePicker(getByTestId)
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe(OCT_2026_LABEL)

      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(getPopover()).toBeNull())

      await rerender({ modelValue: new Date(2027, 0, 3) })

      popover = await openDatePicker(getByTestId)
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('January 2027')
    })

    // ---- Keyboard: roving tabindex + selection ---------------------------------

    it('gives the selected day the roving tabindex=0 and every other day tabindex=-1', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      const days = Array.from(
        popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-picker__day"]')
      )
      const tabbable = days.filter((day) => day.getAttribute('tabindex') === '0')
      expect(tabbable).toHaveLength(1)
      expect(tabbable[0].textContent?.trim()).toBe('8')
    })

    it('ArrowRight moves the roving tabindex to the next day (real keyboard)', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      const start = findDayButton(popover, 8)
      start.focus()
      expect(document.activeElement).toBe(start)
      expect(start.getAttribute('tabindex')).toBe('0')

      await userEvent.keyboard('{ArrowRight}')

      // The roving tabindex now belongs to day 9; day 8 drops to -1.
      await waitFor(() => expect(findDayButton(popover, 9).getAttribute('tabindex')).toBe('0'))
      expect(start.getAttribute('tabindex')).toBe('-1')
    })

    it('opening moves focus to the selected day, not the month controls', async () => {
      const { getByTestId } = render(DatePicker, { props: { modelValue: OCT_8 } })
      const popover = await openDatePicker(getByTestId)
      await waitFor(() => expect(document.activeElement).toBe(findDayButton(popover, 8)))
    })

    it('Cancel closes without committing and returns focus to the trigger', async () => {
      const { getByTestId, emitted } = render(DatePicker, { props: { modelValue: OCT_8 } })
      const popover = await openDatePicker(getByTestId)
      await fireEvent.click(findDayButton(popover, 12))
      await fireEvent.click(within(popover).getByTestId('date-picker__cancel'))
      await waitFor(() => expect(getPopover()).toBeNull())
      expect(emitted('update:modelValue')).toBeUndefined()
      expect(getByTestId('date-picker__trigger').contains(document.activeElement)).toBe(true)
      const reopened = await openDatePicker(getByTestId)
      expect(findDayButton(reopened, 8).getAttribute('data-selected')).not.toBeNull()
    })

    it('opening with no value moves focus to a day in the grid', async () => {
      const { getByTestId } = render(DatePicker)
      await openDatePicker(getByTestId)
      await waitFor(() =>
        expect(document.activeElement?.getAttribute('data-testid')).toBe('date-picker__day')
      )
    })

    it('ArrowDown moves the roving tabindex one week forward (real keyboard)', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      findDayButton(popover, 8).focus()
      await userEvent.keyboard('{ArrowDown}')

      // One week (7 days) forward from the 8th is the 15th.
      await waitFor(() => expect(findDayButton(popover, 15).getAttribute('tabindex')).toBe('0'))
    })

    it('Enter selects the focused day (real keyboard)', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8, showApply: false }
      })

      const popover = await openDatePicker(getByTestId)

      findDayButton(popover, 12).focus()
      await userEvent.keyboard('{Enter}')

      const payload = emitted<unknown[]>()['update:modelValue'][0][0] as Date
      expect(payload).toBeInstanceOf(Date)
      expect(payload.getDate()).toBe(12)
    })

    it('Space selects the focused day (real keyboard)', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8, showApply: false }
      })

      const popover = await openDatePicker(getByTestId)

      findDayButton(popover, 20).focus()
      await userEvent.keyboard(' ')

      const payload = emitted<unknown[]>()['update:modelValue'][0][0] as Date
      expect(payload.getDate()).toBe(20)
    })

    it('PageDown pages to the next month and emits month-change (real keyboard)', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      findDayButton(popover, 8).focus()
      await userEvent.keyboard('{PageDown}')

      await waitFor(() =>
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('November 2026')
      )
      const events = emitted()['month-change'] as Array<[{ year: number; month: number }]>
      expect(events[events.length - 1][0]).toEqual({ year: 2026, month: 10 })
    })

    it('PageDown keeps the day of the month, clamped to the shorter month', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: new Date(2026, 9, 31) }
      })
      const popover = await openDatePicker(getByTestId)
      findDayButton(popover, 31).focus()
      await userEvent.keyboard('{PageDown}')
      await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe('30'))
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('November 2026')
    })

    it('arrow keys stop at the min bound instead of jumping away', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8, min: new Date(2026, 9, 7) }
      })
      const popover = await openDatePicker(getByTestId)
      findDayButton(popover, 8).focus()
      await userEvent.keyboard('{ArrowLeft}')
      await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe('7'))
      await userEvent.keyboard('{ArrowLeft}')
      await userEvent.keyboard('{ArrowUp}')
      expect(document.activeElement?.textContent?.trim()).toBe('7')
    })

    it('PageUp at min and the next arrow at max keep the month and focus', async () => {
      const { getByTestId } = render(DatePicker, {
        props: {
          modelValue: new Date(2026, 9, 5),
          min: new Date(2026, 9, 5),
          max: new Date(2026, 9, 25)
        }
      })
      const popover = await openDatePicker(getByTestId)
      const label = () => within(popover).getByRole('grid').getAttribute('aria-label')
      const day = findDayButton(popover, 5)
      day.focus()
      await userEvent.keyboard('{PageUp}')
      await nextTick()
      expect(label()).toBe(OCT_2026_LABEL)
      expect(document.activeElement).toBe(day)
      await userEvent.keyboard('{PageDown}')
      await nextTick()
      expect(label()).toBe(OCT_2026_LABEL)
      expect(document.activeElement).toBe(day)

      const previous = within(popover).getByTestId(
        'date-picker__previous-month'
      ) as HTMLButtonElement
      const next = within(popover).getByTestId('date-picker__next-month') as HTMLButtonElement
      expect(previous.disabled).toBe(true)
      expect(next.disabled).toBe(true)
      await fireEvent.click(next)
      expect(label()).toBe(OCT_2026_LABEL)
    })

    it('moves focus to the grid when the arrow it pressed reaches the bound', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: new Date(2026, 9, 5), max: new Date(2026, 10, 20) }
      })
      const popover = await openDatePicker(getByTestId)
      const next = within(popover).getByTestId('date-picker__next-month') as HTMLButtonElement
      next.focus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(next.disabled).toBe(true))
      await waitFor(() =>
        expect(document.activeElement?.getAttribute('data-testid')).toBe('date-picker__day')
      )
      expect(document.activeElement?.getAttribute('tabindex')).toBe('0')
    })

    it('refuses a typed date outside min and max', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8, min: new Date(2026, 9, 5) }
      })
      const popover = await openDatePicker(getByTestId)
      const date = within(popover).getByLabelText('Date') as HTMLInputElement
      await fireEvent.update(date, '01/15/1990')
      await fireEvent.change(date)
      await waitFor(() => expect(date.value).toBe('Oct 8, 2026'))
      await fireEvent.click(within(popover).getByTestId('date-picker__apply'))
      const applied = emitted<unknown[]>()['apply'][0][1] as Date
      expect(applied.getFullYear()).toBe(2026)
      expect(applied.getDate()).toBe(8)
    })

    it('Home and End move to the first and last day of the week (real keyboard)', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)

      findDayButton(popover, 8).focus()
      await userEvent.keyboard('{Home}')
      await waitFor(() => expect(findDayButton(popover, 4).getAttribute('tabindex')).toBe('0'))
      await userEvent.keyboard('{End}')
      await waitFor(() => expect(findDayButton(popover, 10).getAttribute('tabindex')).toBe('0'))
    })

    it('Shift+PageDown and Shift+PageUp page by a year (real keyboard)', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)
      const label = () => within(popover).getByRole('grid').getAttribute('aria-label')

      findDayButton(popover, 8).focus()
      await userEvent.keyboard('{Shift>}{PageDown}{/Shift}')
      await waitFor(() => expect(label()).toBe('October 2027'))
      await userEvent.keyboard('{Shift>}{PageUp}{/Shift}')
      await waitFor(() => expect(label()).toBe('October 2026'))
    })

    // ---- Bounds & disabled -------------------------------------------------------

    it('disables days out of the [min, max] bounds and does not commit when they are clicked', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: {
          modelValue: OCT_8,
          showApply: false,
          min: new Date(2026, 9, 5),
          max: new Date(2026, 9, 20)
        }
      })

      const popover = await openDatePicker(getByTestId)

      const belowMin = findDayButton(popover, 3)
      const inBounds = findDayButton(popover, 10)
      const aboveMax = findDayButton(popover, 25)

      // R2-A-6: unavailable days stay focusable and say so with aria-disabled, never native disabled.
      expect(belowMin.disabled).toBe(false)
      expect(belowMin.getAttribute('aria-disabled')).toBe('true')
      expect(belowMin.getAttribute('data-disabled')).toBe('true')
      expect(inBounds.hasAttribute('aria-disabled')).toBe(false)
      expect(aboveMax.getAttribute('aria-disabled')).toBe('true')

      await fireEvent.click(belowMin)
      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('disabled: sets data-disabled on the root, disables the trigger, and never opens', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8, disabled: true }
      })

      expect(getByTestId('date-picker').getAttribute('data-disabled')).toBe('true')

      const trigger = getByTestId('date-picker__trigger') as HTMLButtonElement
      expect(trigger.disabled).toBe(true)

      await fireEvent.click(trigger)
      await nextTick()

      expect(getPopover()).toBeNull()
      expect(emitted()['update:open']).toBeUndefined()
    })

    // ---- Clearable ----------------------------------------------------------------

    it('clearable: the clear control empties the committed selection', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: {
          modelValue: OCT_8,
          clearable: true
        }
      })

      const clear = getByTestId('date-picker__clear-trigger')
      expect(clear.getAttribute('aria-label')).toBe('Clear selection')

      await fireEvent.click(clear)

      const events = emitted<unknown[]>()['update:modelValue']
      expect(events).toHaveLength(1)
      expect(events[0][0]).toBeNull()
    })

    it('clearable: clearing moves focus back to the trigger (A7-R1-6)', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8, clearable: true }
      })
      const clear = getByTestId('date-picker__clear-trigger')
      clear.focus()
      await fireEvent.click(clear)
      await nextTick()
      await nextTick()
      expect(document.activeElement).toBe(getByTestId('date-picker__trigger'))
    })

    // ---- show-fields ----------------------------------------------------------------

    it('show-fields=false hides the date field but keeps the grid and Apply', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8, showFields: false }
      })

      await fireEvent.click(getByTestId('date-picker__trigger'))
      await waitFor(() => expect(getPopover()).not.toBeNull())

      const popover = getPopover() as HTMLElement
      expect(popover.querySelector('[data-testid="date-picker__fields"]')).toBeNull()
      expect(popover.querySelector('[data-testid="date-picker__grid"]')).not.toBeNull()
      expect(popover.querySelector('[data-testid="date-picker__apply"]')).not.toBeNull()
    })

    it('show-fields defaults to true: the date field render in the panel', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      await fireEvent.click(getByTestId('date-picker__trigger'))
      await waitFor(() => expect(getPopover()).not.toBeNull())

      expect(
        (getPopover() as HTMLElement).querySelector('[data-testid="date-picker__fields"]')
      ).not.toBeNull()
    })

    it('merges a consumer-supplied class onto the root', () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 },
        attrs: { class: 'consumer-class' }
      })

      expect(getByTestId('date-picker').classList.contains('consumer-class')).toBe(true)
    })

    it('opens and renders a grid on the committed month', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      const popover = await openDatePicker(getByTestId)
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe(OCT_2026_LABEL)
    })

    // ---- Field labels ------------------------------------------------------------------

    // The Start/End labels used to be bare <span>s, leaving each field named only by its
    // placeholder — which vanishes on the first keystroke. axe cannot see this (placeholder
    // is a valid accname fallback), so it is asserted directly.
    it('single mode labels the field Date and its time field Time', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8, showTime: true }
      })

      const popover = await openDatePicker(getByTestId)

      expect(within(popover).getByLabelText('Date').tagName).toBe('INPUT')
      expect(within(popover).getByLabelText('Time').tagName).toBe('INPUT')
    })

    // ---- Axe --------------------------------------------------------------------------

    it('has no a11y violations with the popover open and the time fields shown', async () => {
      const { getByTestId } = render(DatePicker, {
        props: {
          modelValue: OCT_8,
          showTime: true
        }
      })

      await openDatePicker(getByTestId)
      await expectNoA11yViolations(document.body)
    })

    it('has no a11y violations with the popover closed', async () => {
      const { container } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      await expectNoA11yViolations(container)
    })

    it('has no a11y violations with the popover open', async () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: OCT_8 }
      })

      await openDatePicker(getByTestId)
      // The popover Teleports to body; run axe over the whole page so the
      // trigger/popover pair is validated together.
      await expectNoA11yViolations(document.body)
    })

    // ---- Story fixtures ------------------------------------------------------------------

    it('renders the Default story fixture cleanly', async () => {
      const { getByTestId } = render(Default, {
        container: document.body.appendChild(document.createElement('main'))
      })

      expect(getByTestId('date-picker__trigger').textContent).toContain('Select a date')

      await openDatePicker(getByTestId)
      await expectNoA11yViolations(document.body)
    })

    it('mounts the popover without an interaction when open is pinned by the consumer', async () => {
      render(DatePicker, {
        props: {
          modelValue: OCT_8,
          open: true,
          showTime: true,
          clearable: true
        }
      })

      const popover = await waitFor(() => {
        const el = getPopover()
        expect(el).toBeTruthy()
        return el as HTMLElement
      })

      expect(within(popover).getByLabelText('Date').tagName).toBe('INPUT')
      expect(within(popover).getByLabelText('Time').tagName).toBe('INPUT')
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe(OCT_2026_LABEL)

      await expectNoA11yViolations(document.body)
    })
  })

  describe('lazy calendar', () => {
    it('renders no popover while closed and focuses the active day once the calendar loads', async () => {
      const { getByTestId } = render(DatePicker, { props: { ariaLabel: 'Date' } })
      expect(getPopover()).toBeNull()
      const popover = await openDatePicker(getByTestId)
      await waitFor(() =>
        expect(document.activeElement).toBe(popover.querySelector('[data-autofocus]'))
      )
    })
  })

  describe('on devices', () => {
    it('never grows past its container', () => {
      const view = render(DatePicker)

      expect(view.getByTestId('date-picker').className).toContain('max-w-full')
    })
  })

  describe('in another locale', () => {
    const inLocale = (locale: string, props: Record<string, unknown>) => {
      const model = ref<DatePickerValue>((props['modelValue'] as DatePickerValue) ?? null)
      const component = defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { locale, catalogs: LOCALES },
            {
              default: () =>
                h(DatePicker, {
                  ...props,
                  modelValue: model.value,
                  'onUpdate:modelValue': (value: DatePickerValue) => (model.value = value)
                })
            }
          )
      })
      return Object.assign(component, { model })
    }

    it('pt-BR: date fields print, hint and parse day-first dates', async () => {
      const { getByTestId } = render(inLocale('pt-BR', { modelValue: OCT_8 }))
      const popover = await openDatePicker(getByTestId)

      const date = within(popover).getByLabelText('Data') as HTMLInputElement
      expect(date.value).toBe('8 de out. de 2026')

      await fireEvent.update(date, '12/10/2026')
      await fireEvent.change(date)
      await waitFor(() => expect(date.value).toBe('12 de out. de 2026'))
    })

    it('en: date fields keep month-first parsing', async () => {
      const { getByTestId } = render(inLocale('en', { modelValue: OCT_8 }))
      const popover = await openDatePicker(getByTestId)

      const date = within(popover).getByLabelText('Date') as HTMLInputElement
      await fireEvent.update(date, '10/12/2026')
      await fireEvent.change(date)
      await waitFor(() => expect(date.value).toBe('Oct 12, 2026'))
    })
  })

  describe('defineModel', () => {
    it('opens from defaultOpen while v-model:open is unbound', async () => {
      const view = render(DatePicker, { props: { defaultOpen: true } })
      await waitFor(() => expect(getPopover()).toBeTruthy())
      expect(view.getByTestId('date-picker').getAttribute('data-state')).toBe('open')
    })

    it('marks the trigger invalid from its own prop', async () => {
      const view = render(DatePicker, { props: { invalid: true } })
      expect(view.getByTestId('date-picker__trigger').getAttribute('aria-invalid')).toBe('true')
      expect(view.getByTestId('date-picker').hasAttribute('data-invalid')).toBe(true)
      await view.rerender({ invalid: false })
      expect(view.getByTestId('date-picker__trigger').hasAttribute('aria-invalid')).toBe(false)
    })

    beforeEach(() => {
      document.body.querySelectorAll('[data-testid$="__popover"]').forEach((el) => el.remove())
    })

    it('keeps the committed value and open state when nothing is bound', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { showApply: false }
      })
      const trigger = getByTestId('date-picker__trigger')
      const placeholder = trigger.textContent

      const popover = await openDatePicker(getByTestId)
      expect(getByTestId('date-picker').getAttribute('data-state')).toBe('open')
      await fireEvent.click(findDayButton(popover, 15))

      await waitFor(() => expect(getPopover()).toBeNull())
      expect(getByTestId('date-picker').getAttribute('data-state')).toBe('closed')
      expect(trigger.textContent).not.toBe(placeholder)
      expect((emitted<unknown[]>()['update:modelValue'][0][0] as Date).getDate()).toBe(15)
      expect(emitted()['update:open']).toEqual([[true], [false]])
    })

    it('round-trips v-model and v-model:open with the parent', async () => {
      const value = ref<Date | null>(OCT_8)
      const open = ref(false)
      const Parent = defineComponent({
        setup: () => () =>
          h(DatePicker, {
            modelValue: value.value,
            'onUpdate:modelValue': (v: unknown) => (value.value = v as Date | null),
            open: open.value,
            'onUpdate:open': (v: boolean) => (open.value = v)
          })
      })
      const { getByTestId } = render(Parent)

      open.value = true
      const popover = await waitFor(() => {
        const el = getPopover()
        expect(el).toBeTruthy()
        return el as HTMLElement
      })
      await nextTick()

      await fireEvent.click(findDayButton(popover, 20))
      await fireEvent.click(within(popover).getByTestId('date-picker__apply'))

      await waitFor(() => expect(getPopover()).toBeNull())
      expect(open.value).toBe(false)
      expect(value.value?.getDate()).toBe(20)

      const before = getByTestId('date-picker__trigger').textContent
      value.value = new Date(2026, 9, 3)
      await nextTick()
      expect(getByTestId('date-picker__trigger').textContent).not.toBe(before)
    })
  })

  describe('examples name every trigger', () => {
    it.each([
      ['Default', Default, ['Start date']],
      ['Clearable', Clearable, ['Expiry date']],
      ['ClearPart', ClearPart, ['Release date']],
      ['Horizontal', Horizontal, ['Maintenance start']],
      ['MinMax', MinMax, ['Report date']],
      ['WithTime', WithTime, ['Scheduled deploy']],
      ['Sizes', Sizes, ['Start date', 'Review date', 'End date']],
      ['Disabled', Disabled, ['Start date']],
      ['Invalid', Invalid, ['Start date']]
    ])('gives the %s example a named date field', (_name, example, names) => {
      const { getAllByTestId, getByRole } = render(example)
      const triggers = getAllByTestId('date-picker__trigger')
      expect(triggers).toHaveLength(names.length)
      names.forEach((name, index) => {
        expect(getByRole('button', { name: new RegExp(`^${name}`) })).toBe(triggers[index])
      })
    })
  })

  describe('state and scale examples', () => {
    it('Sizes renders the whole scale in order', () => {
      const { getAllByTestId } = render(Sizes)
      expect(getAllByTestId('date-picker').map((root) => root.getAttribute('data-size'))).toEqual([
        'small',
        'medium',
        'large'
      ])
    })

    it('Disabled locks the trigger and keeps the committed date', async () => {
      const { getByTestId, container } = render(Disabled)
      const trigger = getByTestId('date-picker__trigger') as HTMLButtonElement
      expect(trigger.disabled).toBe(true)
      expect(getByTestId('date-picker')).toHaveAttribute('data-disabled')
      expect(trigger.textContent).not.toContain('Select a date')
      await expectNoA11yViolations(container)
    })

    it('Invalid marks the trigger and describes it with the error', async () => {
      const { getByTestId, container } = render(Invalid)
      const trigger = getByTestId('date-picker__trigger')
      expect(trigger.getAttribute('aria-invalid')).toBe('true')
      expect(getByTestId('date-picker')).toHaveAttribute('data-invalid')
      await waitFor(() =>
        expect(
          (trigger.getAttribute('aria-describedby') ?? '')
            .split(' ')
            .map((id) => document.getElementById(id)?.textContent ?? '')
            .join(' ')
        ).toContain('Choose a start date.')
      )
      await expectNoA11yViolations(container)
    })
  })

  describe('trailing icons', () => {
    it('sets the clear glyph at the trigger label size, like the chevron', () => {
      const { getByTestId } = render(DatePicker, { props: { modelValue: OCT_8, clearable: true } })
      expect(getByTestId('date-picker__clear-trigger').classList).toContain('text-label-sm')
    })
  })

  describe('in a Field', () => {
    it('takes the Field label, description, invalid and disabled state on its trigger', async () => {
      const { getByRole, getByTestId } = render({
        components: { Field, FieldLabel, FieldDescription, DatePicker },
        template:
          '<Field invalid disabled><FieldLabel>Billing period</FieldLabel><DatePicker /><FieldDescription>UTC dates.</FieldDescription></Field>'
      })
      const trigger = getByTestId('date-picker__trigger') as HTMLButtonElement
      expect(getByRole('button', { name: 'Billing period' })).toBe(trigger)
      expect(trigger.getAttribute('aria-invalid')).toBe('true')
      expect(trigger.disabled).toBe(true)
      await waitFor(() => expect(trigger).toHaveAccessibleDescription('Select a date UTC dates.'))
    })

    it('describes the trigger with the chosen date when the Field label names it', async () => {
      const { getByTestId } = render(Disabled)
      const trigger = getByTestId('date-picker__trigger')
      expect(trigger).toHaveAccessibleName('Start date')
      await waitFor(() =>
        expect(trigger).toHaveAccessibleDescription(expect.stringContaining('Oct 8, 2026'))
      )
    })

    it('names the trigger with ariaLabel and the current value', () => {
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: null, ariaLabel: 'Start date' }
      })
      expect(getByTestId('date-picker__trigger').getAttribute('aria-label')).toMatch(
        /^Start date: /
      )
    })

    it('lays the fields beside the grid with orientation="horizontal"', async () => {
      const { getByTestId } = render(DatePicker, { props: { orientation: 'horizontal' } })
      const popover = await openDatePicker(getByTestId)
      expect(popover.querySelector('[data-horizontal]')).toBeTruthy()
    })
  })

  describe('exposed', () => {
    it('focus() moves focus to the trigger', async () => {
      const picker = ref<InstanceType<typeof DatePicker> | null>(null)
      const { getByTestId } = render(
        defineComponent({ setup: () => () => h(DatePicker, { ref: picker }) })
      )
      picker.value?.focus()
      expect(document.activeElement).toBe(getByTestId('date-picker__trigger'))
    })
  })

  describe('time zone', () => {
    // The browser runs in UTC; Asia/Tokyo is UTC+9 all year, so the two zones put
    // 23:30 UTC on Oct 8 on different days (Oct 9, 08:30 in Tokyo).
    const OCT_8_2330_UTC = new Date(Date.UTC(2026, 9, 8, 23, 30))

    it('shows and edits the value as wall-clock time in v-model:time-zone', async () => {
      const { getByTestId, emitted } = render(DatePicker, {
        props: { modelValue: OCT_8_2330_UTC, timeZone: 'Asia/Tokyo', showTime: true }
      })
      expect(getByTestId('date-picker__trigger').textContent?.trim()).toBe('Oct 9, 2026, 8:30')

      const popover = await openDatePicker(getByTestId)
      expect(findDayButton(popover, 9).getAttribute('data-band')).toBe('single')
      expect((within(popover).getByLabelText('Time') as HTMLInputElement).value).toBe('08:30')

      await fireEvent.click(findDayButton(popover, 12))
      await fireEvent.click(within(popover).getByTestId('date-picker__apply'))

      const events = emitted<unknown[]>()['update:modelValue']
      expect((events.at(-1)?.[0] as Date).toISOString()).toBe('2026-10-11T23:30:00.000Z')
    })

    it('prints a date-only value in the zone with no time (A7-R1-4)', () => {
      // Oct 11 15:00 UTC is Oct 12, 00:00 in Tokyo: a date-only pick there.
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: new Date(Date.UTC(2026, 9, 11, 15, 0)), timeZone: 'Asia/Tokyo' }
      })
      expect(getByTestId('date-picker__trigger').textContent?.trim()).toBe('Oct 12, 2026')
    })

    it('prints a real time in the zone that is midnight in the browser (A7-R1-4)', () => {
      // Oct 12 00:00 UTC is Oct 12, 09:00 in Tokyo.
      const { getByTestId } = render(DatePicker, {
        props: { modelValue: new Date(Date.UTC(2026, 9, 12)), timeZone: 'Asia/Tokyo' }
      })
      expect(getByTestId('date-picker__trigger').textContent?.trim()).toBe('Oct 12, 2026, 9:00')
    })

    it('reads min and max as instants and bounds the days of the zone', async () => {
      const { getByTestId } = render(DatePicker, {
        props: {
          modelValue: OCT_8_2330_UTC,
          timeZone: 'Asia/Tokyo',
          // Oct 9 15:00 UTC is Oct 10, 00:00 in Tokyo.
          min: new Date(Date.UTC(2026, 9, 9, 15, 0))
        }
      })
      const popover = await openDatePicker(getByTestId)
      expect(findDayButton(popover, 9).hasAttribute('data-disabled')).toBe(true)
      expect(findDayButton(popover, 10).hasAttribute('data-disabled')).toBe(false)
    })
  })

  describe('reference time', () => {
    it('opens on the ConfigProvider now and marks that day as today', async () => {
      const { getByTestId } = render(
        defineComponent({
          setup: () => () =>
            h(ConfigProvider, { now: '2030-03-15T12:00:00' }, { default: () => h(DatePicker, {}) })
        })
      )
      const popover = await openDatePicker(getByTestId)
      expect(popover.querySelector('[aria-current="date"]')?.textContent?.trim()).toBe('15')
      expect(popover.textContent).toContain('2030')
    })
  })
})

describeGridPattern(Default, { trigger: 'button', corners: false })
