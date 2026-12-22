import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import PatternDateRangePickerAbsolute from '../../../../examples/date-range-picker/absolute.vue'
import AutoRefresh from '../../../../examples/date-range-picker/auto-refresh.vue'
import Default from '../../../../examples/date-range-picker/default.vue'
import Disabled from '../../../../examples/date-range-picker/disabled.vue'
import RelativeOnly from '../../../../examples/date-range-picker/relative-only.vue'
import Sizes from '../../../../examples/date-range-picker/sizes.vue'
import TimeZone from '../../../../examples/date-range-picker/time-zone.vue'
import UntilNow from '../../../../examples/date-range-picker/until-now.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import { describeGridPattern } from '../../../test/patterns'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import Field from '../field/field.vue'
import FieldDescription from '../field/field-description/field-description.vue'
import FieldLabel from '../field/field-label/field-label.vue'
import {
  fromWallClock,
  resolveDateRange,
  shiftWallClock,
  stepDateRange,
  toWallClock
} from './date-range'
import DateRangePicker, { type DateRangeValue } from './date-range-picker.vue'

const TEST_ID = 'date-range-picker'
const NOW = new Date('2026-11-10T16:00:00.000Z')
const HOUR = 3_600_000

const panel = (): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${TEST_ID}__popover"]`)

const open = async (getByTestId: (id: string) => HTMLElement): Promise<HTMLElement> => {
  await fireEvent.click(getByTestId(`${TEST_ID}__trigger`))
  const el = await waitFor(() => {
    const found = panel()
    expect(found).toBeTruthy()
    return found as HTMLElement
  })
  await nextTick()
  return el
}

const openRelative = async (getByTestId: (id: string) => HTMLElement): Promise<HTMLElement> => {
  const popover = await open(getByTestId)
  await fireEvent.click(within(popover).getByRole('radio', { name: 'Relative' }))
  await waitFor(() => expect(within(popover).getByTestId(`${TEST_ID}__relative`)).toBeTruthy())
  return popover
}

const openCustom = async (popover: HTMLElement): Promise<HTMLElement> => {
  await fireEvent.click(within(popover).getByTestId(`${TEST_ID}__custom-range`))
  return waitFor(() => within(popover).getByTestId(`${TEST_ID}__custom`))
}

const showFields = async (popover: HTMLElement): Promise<HTMLElement> => {
  await fireEvent.click(within(popover).getByRole('button', { name: /^Enter dates/ }))
  return waitFor(() => within(popover).getByTestId(`${TEST_ID}__bounds`))
}

const reopen = async (getByTestId: (id: string) => HTMLElement): Promise<HTMLElement> => {
  await waitFor(() => expect(panel()).toBeNull())
  return open(getByTestId)
}

const lastValue = (emitted: Record<string, unknown[][]>): DateRangeValue | undefined =>
  emitted['update:modelValue']?.at(-1)?.[0] as DateRangeValue | undefined

const setField = async (input: HTMLElement, text: string): Promise<void> => {
  await fireEvent.update(input, text)
  await fireEvent.keyDown(input, { key: 'Enter' })
  await fireEvent.change(input)
}

const listbox = (testId: string): Promise<HTMLElement> =>
  waitFor(() => {
    const found = document.body.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
    expect(found).toBeTruthy()
    return found as HTMLElement
  })

const choose = async (trigger: HTMLElement, listTestId: string, name: string): Promise<void> => {
  await userEvent.click(trigger)
  const list = await listbox(listTestId)
  await userEvent.click(within(list).getByRole('option', { name }))
  await waitFor(() =>
    expect(document.body.querySelector(`[data-testid="${listTestId}"]`)).toBeNull()
  )
}

const shown = (trigger: HTMLElement): string => trigger.textContent?.trim() ?? ''

afterEach(() => {
  cleanup()
  document.body.innerHTML = ''
})

describe('DateRangePicker', () => {
  describe('date-range helpers', () => {
    it('converts wall-clock time in a zone to instants and back', () => {
      const wall = new Date(2026, 10, 10, 9, 30)
      expect(fromWallClock(wall, 'America/Sao_Paulo').toISOString()).toBe(
        '2026-11-10T12:30:00.000Z'
      )
      expect(fromWallClock(wall, 'Asia/Tokyo').toISOString()).toBe('2026-11-10T00:30:00.000Z')
      expect(fromWallClock(new Date(2026, 6, 1, 10, 0), 'America/New_York').toISOString()).toBe(
        '2026-07-01T14:00:00.000Z'
      )
      const back = toWallClock(new Date('2026-11-10T00:30:00.000Z'), 'Asia/Tokyo')
      expect([back.getDate(), back.getHours(), back.getMinutes()]).toEqual([10, 9, 30])
    })

    it('resolves relative ranges against now and steps by the range length', () => {
      const range = resolveDateRange({ type: 'relative', amount: 15, unit: 'minute' }, NOW)
      expect(range?.end.toISOString()).toBe(NOW.toISOString())
      expect(range?.start.toISOString()).toBe('2026-11-10T15:45:00.000Z')
      const month = resolveDateRange({ type: 'relative', amount: 1, unit: 'month' }, NOW)
      expect(month?.start.toISOString()).toBe('2026-10-10T16:00:00.000Z')
      expect(stepDateRange({ type: 'relative', amount: 1, unit: 'hour' }, -1, NOW)).toEqual({
        type: 'absolute',
        start: new Date(NOW.getTime() - 2 * HOUR).toISOString(),
        end: new Date(NOW.getTime() - HOUR).toISOString()
      })
    })

    it('steps whole days by whole days, in the zone and across a clock change', () => {
      const step = (start: string, end: string, direction: -1 | 1, timeZone = 'UTC') => {
        const next = stepDateRange({ type: 'absolute', start, end }, direction, NOW, { timeZone })
        return next?.type === 'absolute' ? [next.start, next.end] : null
      }
      const week = ['2026-11-08T00:00:00.000Z', '2026-11-14T23:59:00.000Z'] as const
      const before = ['2026-11-01T00:00:00.000Z', '2026-11-07T23:59:00.000Z'] as const
      expect(step(...week, -1)).toEqual(before)
      expect(step(...before, 1)).toEqual(week)
      expect(step('2026-11-08T00:00:00.000Z', '2026-11-08T23:59:00.000Z', -1)).toEqual([
        '2026-11-07T00:00:00.000Z',
        '2026-11-07T23:59:00.000Z'
      ])
      expect(
        step('2026-11-02T05:00:00.000Z', '2026-11-03T04:59:00.000Z', -1, 'America/New_York')
      ).toEqual(['2026-11-01T04:00:00.000Z', '2026-11-02T04:59:00.000Z'])
    })

    it('keeps a month or year range inside the month it lands on', () => {
      const start = (
        now: string,
        value: { amount: number; unit: 'month' | 'year'; snap?: boolean },
        timeZone = 'UTC'
      ) =>
        resolveDateRange({ type: 'relative', ...value }, new Date(now), {
          timeZone
        })?.start.toISOString()
      expect(start('2026-03-31T12:00:00Z', { amount: 1, unit: 'month' })).toBe(
        '2026-02-28T12:00:00.000Z'
      )
      expect(start('2026-12-31T12:00:00Z', { amount: 1, unit: 'month' })).toBe(
        '2026-11-30T12:00:00.000Z'
      )
      expect(start('2028-02-29T12:00:00Z', { amount: 1, unit: 'year' })).toBe(
        '2027-02-28T12:00:00.000Z'
      )
      expect(
        start('2026-04-20T00:00:00Z', { amount: 2, unit: 'month', snap: true }, 'Asia/Tokyo')
      ).toBe('2026-02-28T15:00:00.000Z')
      const wall = shiftWallClock(new Date(2026, 0, 31, 9), 1, 'month')
      expect([wall.getMonth(), wall.getDate(), wall.getHours()]).toEqual([1, 28, 9])
    })
  })

  it('opens from defaultOpen and reports and follows v-model:open', async () => {
    const seeded = render(DateRangePicker, { props: { now: NOW, defaultOpen: true } })
    await waitFor(() => expect(panel()).toBeTruthy())
    expect(seeded.getByTestId(TEST_ID).getAttribute('data-state')).toBe('open')
    seeded.unmount()

    const view = render(DateRangePicker, {
      props: { now: NOW, open: false, 'onUpdate:open': () => {} }
    })
    await fireEvent.click(view.getByTestId(`${TEST_ID}__trigger`))
    expect(view.emitted()['update:open']).toEqual([[true]])
    expect(view.getByTestId(TEST_ID).getAttribute('data-state')).toBe('closed')
    await view.rerender({ open: true })
    expect(view.getByTestId(TEST_ID).getAttribute('data-state')).toBe('open')
  })

  it('marks the trigger invalid from its own prop', async () => {
    const view = render(DateRangePicker, { props: { now: NOW, invalid: true } })
    expect(view.getByTestId(`${TEST_ID}__trigger`).getAttribute('aria-invalid')).toBe('true')
    expect(view.getByTestId(TEST_ID).hasAttribute('data-invalid')).toBe(true)
    await view.rerender({ invalid: false })
    expect(view.getByTestId(`${TEST_ID}__trigger`).hasAttribute('aria-invalid')).toBe(false)
  })

  it('shows the placeholder and opens on the Relative tab with no value, the first quick range picked', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const trigger = view.getByTestId(`${TEST_ID}__trigger`)
    expect(trigger.textContent).toContain('Select a time range')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    const popover = await open(view.getByTestId)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(within(popover).getByTestId(`${TEST_ID}__relative`)).toBeTruthy()
    expect(
      (within(popover).getByRole('radio', { name: 'Today' }) as HTMLInputElement).checked
    ).toBe(true)
  })

  it('shows the calendar first on the Absolute tab', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await open(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
    const absolute = within(popover).getByTestId(`${TEST_ID}__absolute`)
    expect(absolute.getAttribute('data-view')).toBe('calendar')
    expect(within(absolute).getByRole('grid')).toBeTruthy()
    expect(within(absolute).queryByLabelText('Start')).toBeNull()
    expect(within(absolute).getByRole('button', { name: 'Enter dates' })).toBeTruthy()
  })

  it('labels the tabs Relative then Absolute, without the word range', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await open(view.getByTestId)
    const tabs = within(within(popover).getByTestId(`${TEST_ID}__mode`)).getAllByRole('radio')
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(['Relative', 'Absolute'])
    expect((tabs[0] as HTMLInputElement).getAttribute('aria-checked')).toBe('true')
  })

  it.each([
    [
      'an absolute value',
      { type: 'absolute', start: '2026-11-10T13:00:00.000Z', end: '2026-11-10T14:00:00.000Z' },
      'absolute'
    ],
    ['a range that ends now', { type: 'since', start: '2026-11-10T13:00:00.000Z' }, 'absolute'],
    ['a relative value', { type: 'relative', amount: 15, unit: 'minute' }, 'relative'],
    ['no value', null, 'relative']
  ] as const)('opens on the matching tab for %s', async (_name, modelValue, tab) => {
    const view = render(DateRangePicker, { props: { now: NOW, modelValue } })
    const popover = await open(view.getByTestId)
    expect(within(popover).getByTestId(`${TEST_ID}__${tab}`)).toBeTruthy()
  })

  it('picks a quick range and commits it only on Apply', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Last hour' }))
    expect(view.emitted()['update:modelValue']).toBeUndefined()
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'relative',
      amount: 1,
      unit: 'hour',
      key: 'last-1-hour'
    })
    await waitFor(() => expect(panel()).toBeNull())
    await view.rerender({ modelValue: lastValue(view.emitted()) })
    expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('Last hour')
  })

  it('Cancel and Escape drop the draft and return focus to the trigger', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, modelValue: { type: 'relative', amount: 15, unit: 'minute' } }
    })
    let popover = await open(view.getByTestId)
    expect(
      (within(popover).getByRole('radio', { name: 'Last 15 minutes' }) as HTMLInputElement).checked
    ).toBe(true)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Last 7 days' }))
    await fireEvent.click(within(popover).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(panel()).toBeNull())
    expect(view.emitted()['update:modelValue']).toBeUndefined()
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByTestId(`${TEST_ID}__trigger`))
    )

    popover = await open(view.getByTestId)
    expect(
      (within(popover).getByRole('radio', { name: 'Last 15 minutes' }) as HTMLInputElement).checked
    ).toBe(true)
    await fireEvent.keyDown(popover, { key: 'Escape' })
    await waitFor(() => expect(panel()).toBeNull())
    await waitFor(() =>
      expect(document.activeElement).toBe(view.getByTestId(`${TEST_ID}__trigger`))
    )
  })

  it('validates and applies a custom duration', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await openCustom(popover)
    expect(within(popover).getByRole('group', { name: 'Custom range' })).toBeTruthy()
    const amount = within(popover).getByLabelText('Duration')
    await fireEvent.update(amount, '0')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(within(popover).getByRole('alert').textContent).toContain(
      'Enter a whole number greater than 0.'
    )
    expect(amount.getAttribute('aria-describedby')).toBe(
      within(popover).getByRole('alert').getAttribute('id')
    )
    expect(view.emitted()['update:modelValue']).toBeUndefined()
    await fireEvent.update(amount, '3')
    const unit = within(popover).getByLabelText('Unit') as HTMLSelectElement
    unit.value = 'day'
    await fireEvent.change(unit)
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({ type: 'relative', amount: 3, unit: 'day' })
    await view.rerender({ modelValue: lastValue(view.emitted()) })
    expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('Last 3 days')
  })

  it('applies an absolute range typed as wall-clock time in the zone', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'America/Sao_Paulo',
        rangeSelectorMode: 'absolute-only',
        modelValue: {
          type: 'absolute',
          start: '2026-11-01T03:00:00.000Z',
          end: '2026-11-01T15:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    expect(within(popover).queryByRole('radio')).toBeNull()
    expect((within(popover).getByLabelText('Start time') as HTMLInputElement).value).toBe('00:00')
    await setField(within(popover).getByLabelText('Start'), '11/3/2026')
    await setField(within(popover).getByLabelText('Start time'), '09:30')
    await setField(within(popover).getByLabelText('End'), '11/5/2026')
    await setField(within(popover).getByLabelText('End time'), '17:00')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-03T12:30:00.000Z',
      end: '2026-11-05T20:00:00.000Z'
    })
  })

  it('picks whole days with show-time="false": no time fields, start of the first day to end of the last', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        rangeSelectorMode: 'absolute-only',
        showTime: false,
        modelValue: null
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    expect(within(popover).queryByLabelText('Start time')).toBeNull()
    expect(within(popover).queryByLabelText('End time')).toBeNull()
    await setField(within(popover).getByLabelText('Start'), '11/3/2026')
    await setField(within(popover).getByLabelText('End'), '11/5/2026')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    const value = lastValue(view.emitted())
    expect(value?.type).toBe('absolute')
    const { start, end } = value as { start: string; end: string }
    expect(start.slice(0, 10)).toBe('2026-11-03')
    expect(end.slice(0, 10)).toBe('2026-11-05')
    expect(new Date(end).getTime()).toBeGreaterThan(new Date(start).getTime())
  })

  describe('whole days with show-time="false"', () => {
    const mount = (modelValue: DateRangeValue | null, props: Record<string, unknown> = {}) =>
      render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', showTime: false, modelValue, ...props }
      })
    const day = (popover: HTMLElement, label: string) =>
      within(popover)
        .getAllByTestId(`${TEST_ID}__day`)
        .find((el) => !el.hasAttribute('data-outside') && shown(el) === label) as HTMLElement
    const applied = async (view: ReturnType<typeof mount>, popover: HTMLElement) => {
      await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
      return lastValue(view.emitted())
    }

    it('seeds a relative value as whole days', async () => {
      const view = mount({ type: 'relative', amount: 7, unit: 'day' })
      const popover = await open(view.getByTestId)
      await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
      expect(await applied(view, popover)).toEqual({
        type: 'absolute',
        start: '2026-11-03T00:00:00.000Z',
        end: '2026-11-10T23:59:00.000Z'
      })
    })

    it('ends at the end of today after End at now is turned off', async () => {
      const view = mount({ type: 'since', start: '2026-11-03T09:30:00.000Z' })
      const popover = await open(view.getByTestId)
      await fireEvent.click(within(popover).getByRole('checkbox', { name: 'End at now' }))
      expect(await applied(view, popover)).toEqual({
        type: 'absolute',
        start: '2026-11-03T00:00:00.000Z',
        end: '2026-11-10T23:59:00.000Z'
      })
    })

    it.each([true, false])(
      'ends at the end of the day picked first when the days are picked backwards (show-time %s)',
      async (showTime) => {
        const view = mount(null, { rangeSelectorMode: 'absolute-only', showTime })
        const popover = await open(view.getByTestId)
        await fireEvent.click(day(popover, '5'))
        await fireEvent.click(day(popover, '3'))
        expect(await applied(view, popover)).toEqual({
          type: 'absolute',
          start: '2026-11-03T00:00:00.000Z',
          end: '2026-11-05T23:59:00.000Z'
        })
      }
    )
  })

  it('refuses an end before the start', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        modelValue: {
          type: 'absolute',
          start: '2026-11-03T10:00:00.000Z',
          end: '2026-11-03T12:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    await setField(within(popover).getByLabelText('End time'), '09:00')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(within(popover).getByRole('alert').textContent).toContain(
      'The end must be after the start.'
    )
    expect(view.emitted()['update:modelValue']).toBeUndefined()
    expect(panel()).toBeTruthy()
  })

  it('lists the times in 30-minute steps under a time field and keeps the panel open on a pick', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        modelValue: {
          type: 'absolute',
          start: '2026-11-03T10:00:00.000Z',
          end: '2026-11-03T12:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    const input = within(popover).getByTestId('date-range-picker__start-time__input')
    await fireEvent.focus(input)
    const list = await waitFor(() => {
      const found = document.body.querySelector<HTMLElement>(
        '[data-testid="date-range-picker__start-time__listbox"]'
      )
      expect(found?.style.display).not.toBe('none')
      return found as HTMLElement
    })
    const times = within(list).getAllByRole('option')
    expect(times).toHaveLength(48)
    expect(times[1]?.textContent?.trim()).toBe('00:30')
    const current = within(list).getByRole('option', { selected: true })
    expect(current.textContent?.trim()).toBe('10:00')
    await fireEvent.mouseDown(within(list).getByRole('option', { name: '09:30' }))
    await fireEvent.click(within(list).getByRole('option', { name: '09:30' }))
    await nextTick()
    expect(panel()).toBeTruthy()
    expect((input as HTMLInputElement).value).toBe('09:30')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-03T09:30:00.000Z',
      end: '2026-11-03T12:00:00.000Z'
    })
  })

  it('puts a time between two steps in the list, so it opens on it', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        modelValue: {
          type: 'absolute',
          start: '2026-11-03T07:32:00.000Z',
          end: '2026-11-03T12:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    await fireEvent.focus(within(popover).getByTestId('date-range-picker__start-time__input'))
    const list = await waitFor(() => {
      const found = document.body.querySelector<HTMLElement>(
        '[data-testid="date-range-picker__start-time__listbox"]'
      )
      expect(found?.style.display).not.toBe('none')
      return found as HTMLElement
    })
    const times = within(list)
      .getAllByRole('option')
      .map((el) => el.textContent?.trim())
    expect(times).toHaveLength(49)
    expect(times.slice(15, 18)).toEqual(['07:30', '07:32', '08:00'])
    expect(within(list).getByRole('option', { selected: true }).textContent?.trim()).toBe('07:32')
  })

  it('flags an end before the start as soon as it is typed', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        modelValue: {
          type: 'absolute',
          start: '2026-11-05T10:00:00.000Z',
          end: '2026-11-05T12:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    expect(within(popover).queryByRole('alert')).toBeNull()
    await setField(within(popover).getByLabelText('End'), '6/30/2026')
    expect(within(popover).getByRole('alert').textContent).toContain(
      'The end must be after the start.'
    )
  })

  it('shows date and time placeholders as hints, never as a value', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, timeZone: 'UTC', rangeSelectorMode: 'absolute-only' }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    const end = within(popover).getByLabelText('End') as HTMLInputElement
    expect(end.value).toBe('')
    expect(end.placeholder).toMatch(/^e\.g\. /)
    expect(
      (within(popover).getByTestId('date-range-picker__end-time__input') as HTMLInputElement)
        .placeholder
    ).toBe('hh:mm')
  })

  it('re-labels an absolute range when the time zone changes', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        modelValue: {
          type: 'absolute',
          start: '2026-11-10T12:00:00.000Z',
          end: '2026-11-10T18:30:00.000Z'
        }
      }
    })
    const trigger = view.getByTestId(`${TEST_ID}__trigger`)
    expect(trigger.textContent).toContain('12:00')
    expect(trigger.textContent).toContain('18:30')
    expect(trigger.textContent).toContain('UTC+00:00')
    await view.rerender({ timeZone: 'Asia/Tokyo' })
    expect(trigger.textContent).toContain('21:00')
    expect(trigger.textContent).toContain('3:30')
    expect(trigger.textContent).toContain('UTC+09:00')
  })

  it.each([
    ['UntilNow', UntilNow],
    ['TimeZone', TimeZone],
    ['AutoRefresh', AutoRefresh]
  ])('keeps raw emitted values out of the %s example', (_name, example) => {
    const view = render(example)
    const text = view.container.textContent ?? ''
    expect(text).not.toMatch(/\d{4}-\d{2}-\d{2}T\d{2}/)
    expect(text).not.toContain('{"type"')
    expect(text).not.toMatch(/refreshed \d+ times/)
    expect(view.container.querySelector('code')).toBeNull()
  })

  it('applies typed times in the zone the Default example prints, whatever the device zone', async () => {
    const resolved = Intl.DateTimeFormat.prototype.resolvedOptions
    const device = vi
      .spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions')
      .mockImplementation(function (this: Intl.DateTimeFormat) {
        return { ...resolved.call(this), timeZone: 'America/Sao_Paulo' }
      })
    try {
      const view = render(Default)
      expect(view.container.textContent).toContain('Times in UTC')
      const popover = await open(view.getByTestId)
      await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
      await showFields(popover)
      await setField(within(popover).getByLabelText('Start'), '11/3/2026')
      await setField(within(popover).getByLabelText('Start time'), '09:00')
      await setField(within(popover).getByLabelText('End'), '11/5/2026')
      await setField(within(popover).getByLabelText('End time'), '17:00')
      await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
      await waitFor(() =>
        expect(view.container.textContent).toContain('Nov 3, 9:00 – Nov 5, 17:00 (UTC+00:00)')
      )
    } finally {
      device.mockRestore()
    }
  })

  it('leaves the zone to the page unless show-time-zone asks for the selector', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, timeZone: 'America/New_York', rangeSelectorMode: 'absolute-only' }
    })
    const popover = await open(view.getByTestId)
    expect(within(popover).queryByLabelText('Timezone')).toBeNull()
    expect(popover.textContent).not.toContain('Times in')
    await view.rerender({ showTimeZone: true })
    await nextTick()
    expect(within(popover).getByLabelText('Timezone')).toBeTruthy()
  })

  it('searches the zone list from the keyboard and labels each zone offset first', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, timeZone: 'UTC', showTimeZone: true, rangeSelectorMode: 'absolute-only' }
    })
    const popover = await open(view.getByTestId)
    const zone = within(popover).getByLabelText('Timezone')
    expect(zone.textContent).toContain('(UTC+00:00)')
    zone.focus()
    await userEvent.keyboard('{Enter}')
    const search = await waitFor(() => {
      const field = document.querySelector<HTMLInputElement>(
        '[data-testid="date-range-picker__timezone-search"] input, input[data-testid="date-range-picker__timezone-search"]'
      )
      expect(field).toBeTruthy()
      return field as HTMLInputElement
    })
    await waitFor(() => expect(document.activeElement).toBe(search))
    const zones = document.querySelector(
      '[data-testid="date-range-picker__timezone-list"]'
    ) as HTMLElement
    const selected = within(zones).getByRole('option', { selected: true })
    expect(selected.textContent).toContain('(UTC+00:00)')
    await userEvent.keyboard('tokyo')
    await waitFor(() =>
      expect(
        within(zones)
          .getAllByRole('option')
          .map((option) => option.textContent?.trim())
      ).toEqual(['(UTC+09:00) Tokyo'])
    )
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(zone.textContent).toContain('(UTC+09:00) Tokyo'))
    expect(document.activeElement).toBe(zone)
  })

  it('keeps the instants when the zone changes in the panel and emits the zone on Apply', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        timeZones: ['UTC', 'Asia/Tokyo'],
        showTimeZone: true,
        modelValue: {
          type: 'absolute',
          start: '2026-11-10T12:00:00.000Z',
          end: '2026-11-10T18:30:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await showFields(popover)
    const zone = within(popover).getByLabelText('Timezone')
    expect(zone.tagName).toBe('BUTTON')
    expect(
      within(popover).getByTestId('date-range-picker__timezone').querySelector('input')
    ).toBeNull()
    await userEvent.click(zone)
    const zones = await listbox('date-range-picker__timezone-list')
    await userEvent.click(await within(zones).findByRole('option', { name: /Tokyo/ }))
    await waitFor(() =>
      expect((within(popover).getByLabelText('Start time') as HTMLInputElement).value).toBe('21:00')
    )
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(view.emitted()['update:timeZone']?.at(-1)).toEqual(['Asia/Tokyo'])
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-10T12:00:00.000Z',
      end: '2026-11-10T18:30:00.000Z'
    })
  })

  it('steps an absolute range back and forward by its own length, never past now', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        showStep: true,
        modelValue: {
          type: 'absolute',
          start: '2026-11-10T13:00:00.000Z',
          end: '2026-11-10T14:00:00.000Z'
        }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Previous range' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-10T12:00:00.000Z',
      end: '2026-11-10T13:00:00.000Z'
    })
    await fireEvent.click(view.getByRole('button', { name: 'Next range' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-10T13:00:00.000Z',
      end: '2026-11-10T14:00:00.000Z'
    })
    await view.rerender({
      modelValue: {
        type: 'absolute',
        start: '2026-11-10T14:30:00.000Z',
        end: '2026-11-10T15:30:00.000Z'
      }
    })
    expect((view.getByRole('button', { name: 'Next range' }) as HTMLButtonElement).disabled).toBe(
      true
    )
    await view.rerender({ modelValue: { type: 'relative', amount: 1, unit: 'hour' } })
    expect((view.getByRole('button', { name: 'Next range' }) as HTMLButtonElement).disabled).toBe(
      true
    )
    await fireEvent.click(view.getByRole('button', { name: 'Previous range' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-10T14:00:00.000Z',
      end: '2026-11-10T15:00:00.000Z'
    })
  })

  it('steps a whole-day range to the days beside it', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        showStep: true,
        min: new Date('2026-10-27T00:00:00.000Z'),
        max: new Date('2026-11-09T23:59:00.000Z'),
        modelValue: {
          type: 'absolute',
          start: '2026-11-03T00:00:00.000Z',
          end: '2026-11-09T23:59:00.000Z'
        }
      }
    })
    expect(view.getByRole('button', { name: 'Next range' })).toBeDisabled()
    await fireEvent.click(view.getByRole('button', { name: 'Previous range' }))
    expect(shown(view.getByTestId(`${TEST_ID}__trigger`))).toContain('Oct 27 – Nov 2')
    expect(view.getByRole('button', { name: 'Previous range' })).toBeDisabled()
    expect(view.getByRole('button', { name: 'Next range' })).toBeEnabled()
  })

  it('moves between quick ranges with the arrow keys', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    const first = within(popover).getByRole('radio', { name: 'Last 5 minutes' })
    first.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(
      (within(popover).getByRole('radio', { name: 'Last 15 minutes' }) as HTMLInputElement).checked
    ).toBe(true)
    await userEvent.keyboard('{Enter}')
  })

  it('opens the Relative tab of an absolute value with the custom fields matching the first quick range', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        modelValue: {
          type: 'absolute',
          start: '2026-11-10T13:00:00.000Z',
          end: '2026-11-10T14:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Relative' }))
    expect(
      (within(popover).getByRole('radio', { name: 'Today' }) as HTMLInputElement).checked
    ).toBe(true)
    await openCustom(popover)
    expect((within(popover).getByLabelText('Duration') as HTMLInputElement).value).toBe('1')
    expect(shown(within(popover).getByLabelText('Unit'))).toBe('Days')
  })

  it('lists the twelve default quick ranges above the Custom range row', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    expect(
      within(popover)
        .getAllByTestId(`${TEST_ID}__option`)
        .map((option) => option.textContent?.trim())
    ).toEqual([
      'Today',
      'This week',
      'Last minute',
      'Last 5 minutes',
      'Last 15 minutes',
      'Last 30 minutes',
      'Last hour',
      'Last 24 hours',
      'Last 7 days',
      'Last 30 days',
      'Last 90 days',
      'Last year'
    ])
    const quick = within(popover).getByTestId(`${TEST_ID}__quick`)
    const custom = within(popover).getByTestId(`${TEST_ID}__custom-range`)
    expect(quick.compareDocumentPosition(custom) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(popover).queryByTestId(`${TEST_ID}__custom`)).toBeNull()
    expect(within(popover).queryByLabelText('Duration')).toBeNull()
  })

  it.each([
    ['Last 90 days', { amount: 90, unit: 'day', key: 'last-90-days' }],
    ['Last year', { amount: 1, unit: 'year', key: 'last-1-year' }],
    ['Last minute', { amount: 1, unit: 'minute', key: 'last-1-minute' }]
  ] as const)('commits %s and prints it on the trigger', async (name, value) => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name }))
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({ type: 'relative', ...value })
    await waitFor(() => expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain(name))
  })

  it('mirrors a picked quick range in the custom duration and unit', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Last 7 days' }))
    await openCustom(popover)
    expect((within(popover).getByLabelText('Duration') as HTMLInputElement).value).toBe('7')
    expect(shown(within(popover).getByLabelText('Unit'))).toBe('Days')
  })

  it('makes a picked unit a custom duration', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Last 7 days' }))
    await openCustom(popover)
    await choose(within(popover).getByLabelText('Unit'), `${TEST_ID}__unit-list`, 'Hours')
    expect(within(popover).getByTestId(`${TEST_ID}__custom`).hasAttribute('data-selected')).toBe(
      true
    )
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({ type: 'relative', amount: 7, unit: 'hour' })
  })

  it('offers calendar ranges that start at the beginning of the day or week in the zone', async () => {
    expect(
      resolveDateRange({ type: 'relative', amount: 1, unit: 'day', snap: true }, NOW, {
        timeZone: 'America/New_York'
      })?.start.toISOString()
    ).toBe('2026-11-10T05:00:00.000Z')
    expect(
      resolveDateRange({ type: 'relative', amount: 1, unit: 'week', snap: true }, NOW, {
        timeZone: 'UTC'
      })?.start.toISOString()
    ).toBe('2026-11-08T00:00:00.000Z')
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        relativeOptions: [
          { key: 'today', amount: 1, unit: 'day', snap: true },
          { key: 'this-week', amount: 1, unit: 'week', snap: true },
          { key: 'last-1-hour', amount: 1, unit: 'hour' }
        ]
      }
    })
    const popover = await openRelative(view.getByTestId)
    expect(within(popover).getByRole('radio', { name: 'This week' })).toBeTruthy()
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Today' }))
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'relative',
      amount: 1,
      unit: 'day',
      key: 'today',
      snap: true
    })
    await view.rerender({ modelValue: lastValue(view.emitted()) })
    expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('Today')
  })

  it('applies a range that starts at a date and ends now', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        showStep: true,
        modelValue: {
          type: 'absolute',
          start: '2026-11-10T09:30:00.000Z',
          end: '2026-11-10T12:00:00.000Z'
        }
      }
    })
    const popover = await open(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('checkbox', { name: 'End at now' }))
    expect(within(popover).queryByLabelText('End')).toBeNull()
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'since',
      start: '2026-11-10T09:30:00.000Z'
    })
    await view.rerender({ modelValue: lastValue(view.emitted()) })
    expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('9:30 – now')
    expect(view.getByTestId(`${TEST_ID}__next`).hasAttribute('disabled')).toBe(true)
    const back = await reopen(view.getByTestId)
    expect(
      (within(back).getByRole('checkbox', { name: 'End at now' }) as HTMLInputElement).checked
    ).toBe(true)
  })

  it('offers End at now only when the picker also offers relative ranges', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, rangeSelectorMode: 'absolute-only' }
    })
    const popover = await open(view.getByTestId)
    expect(within(popover).queryByRole('checkbox', { name: 'End at now' })).toBeNull()
  })

  it('offers Refresh every by default and sets the interval on Apply, firing refresh on each tick', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    try {
      const view = render(DateRangePicker, {
        props: { now: NOW, modelValue: { type: 'relative', amount: 5, unit: 'minute' } }
      })
      const popover = await open(view.getByTestId)
      const select = within(popover).getByLabelText('Refresh every')
      expect(shown(select)).toBe('5 min')
      await userEvent.click(select)
      const list = await listbox(`${TEST_ID}__refresh-list`)
      expect(
        within(list)
          .getAllByRole('option')
          .map((option) => option.textContent?.trim())
      ).toEqual(['Off', '10 sec', '30 sec', '1 min', '5 min', '15 min', '30 min', '1 hr'])
      await userEvent.click(within(list).getByRole('option', { name: '30 sec' }))
      expect(view.emitted()['update:refreshInterval']).toBeUndefined()
      await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
      expect(view.emitted()['update:refreshInterval']?.at(-1)).toEqual([30])
      await view.rerender({ refreshInterval: 30 })
      expect(view.getByTestId(`${TEST_ID}__trigger`).getAttribute('aria-label')).toContain(
        'refreshes every 30 seconds'
      )
      vi.advanceTimersByTime(61_000)
      expect(view.emitted()['refresh']).toHaveLength(2)
      await view.rerender({ refreshInterval: 0 })
      vi.advanceTimersByTime(61_000)
      expect(view.emitted()['refresh']).toHaveLength(2)
    } finally {
      vi.useRealTimers()
    }
  })

  it('keeps a bound interval that is not in the list and turns it off with Off', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        refreshInterval: 120,
        modelValue: { type: 'relative', amount: 5, unit: 'minute' }
      }
    })
    const popover = await open(view.getByTestId)
    const select = within(popover).getByLabelText('Refresh every')
    expect(shown(select)).toBe('2 min')
    await choose(select, `${TEST_ID}__refresh-list`, 'Off')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(view.emitted()['update:refreshInterval']?.at(-1)).toEqual([0])
  })

  it('refreshes every 5 minutes by default and stops while Refresh every is hidden', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    try {
      const view = render(DateRangePicker, {
        props: { now: NOW, modelValue: { type: 'relative', amount: 1, unit: 'hour' } }
      })
      await nextTick()
      expect(view.getByTestId(`${TEST_ID}__trigger`).getAttribute('aria-label')).toContain(
        'refreshes every 5 minutes'
      )
      expect(view.queryByTestId(`${TEST_ID}__refreshing`)).toBeNull()
      expect(view.getByTestId(`${TEST_ID}__trigger`).querySelector('.az-refresh')).toBeNull()
      vi.advanceTimersByTime(300_000)
      expect(view.emitted()['refresh']).toHaveLength(1)
      await view.rerender({ showRefresh: false })
      vi.advanceTimersByTime(600_000)
      expect(view.emitted()['refresh']).toHaveLength(1)
      expect(view.queryByTestId(`${TEST_ID}__refreshing`)).toBeNull()
    } finally {
      vi.useRealTimers()
    }
  })

  it('renders no native select in the panel', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, showTimeZone: true, timeZones: ['UTC', 'Asia/Tokyo'] }
    })
    const popover = await open(view.getByTestId)
    expect(popover.querySelector('select')).toBeNull()
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
    await nextTick()
    expect(popover.querySelector('select')).toBeNull()
    expect(within(popover).getByLabelText('Month')).toBeTruthy()
  })

  it('moves the calendar to the month and year picked in its caption', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, rangeSelectorMode: 'absolute-only' }
    })
    const popover = await open(view.getByTestId)
    const grid = within(popover).getByRole('grid')
    expect(grid.getAttribute('aria-label')).toBe('November 2026')
    await choose(within(popover).getByLabelText('Month'), 'date-range-picker__month-list', 'March')
    await waitFor(() =>
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('March 2026')
    )
    await choose(within(popover).getByLabelText('Year'), 'date-range-picker__year-list', '2024')
    await waitFor(() =>
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('March 2024')
    )
    expect(panel()).toBeTruthy()
  })

  it('hides Refresh every with show-refresh off or an absolute-only picker', async () => {
    const off = render(DateRangePicker, { props: { now: NOW, showRefresh: false } })
    expect(within(await open(off.getByTestId)).queryByLabelText('Refresh every')).toBeNull()
    off.unmount()
    const absolute = render(DateRangePicker, {
      props: { now: NOW, rangeSelectorMode: 'absolute-only' }
    })
    expect(within(await open(absolute.getByTestId)).queryByLabelText('Refresh every')).toBeNull()
  })

  it('relative-only: opens with the check and the focus on the range the trigger shows', async () => {
    const view = render(RelativeOnly)
    const trigger = view.getByTestId(`${TEST_ID}__trigger`)
    expect(trigger.textContent).toContain('Last 24 hours')
    const popover = await open(view.getByTestId)
    expect(within(popover).queryByTestId(`${TEST_ID}__mode`)).toBeNull()
    const radio = within(popover).getByRole('radio', { name: 'Last 24 hours' })
    expect((radio as HTMLInputElement).checked).toBe(true)
    await waitFor(() => expect(document.activeElement).toBe(radio))
  })

  it('switches between the relative and absolute tabs', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
    await waitFor(() => expect(within(popover).getByTestId(`${TEST_ID}__absolute`)).toBeTruthy())
    expect(within(popover).getByRole('grid')).toBeTruthy()
  })

  it('keeps the custom duration behind the Custom range row, with focus moved in and back', async () => {
    const view = render(DateRangePicker, { props: { now: NOW } })
    const popover = await openRelative(view.getByTestId)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Last 7 days' }))
    expect(within(popover).queryByLabelText('Duration')).toBeNull()
    await openCustom(popover)
    expect(within(popover).queryByTestId(`${TEST_ID}__quick`)).toBeNull()
    expect(within(popover).getByTestId(`${TEST_ID}__relative`).getAttribute('data-view')).toBe(
      'custom'
    )
    await waitFor(() =>
      expect(document.activeElement).toBe(within(popover).getByLabelText('Duration'))
    )
    await fireEvent.click(within(popover).getByRole('button', { name: 'Back to quick ranges' }))
    await waitFor(() =>
      expect(document.activeElement).toBe(within(popover).getByTestId(`${TEST_ID}__custom-range`))
    )
    expect(
      (within(popover).getByRole('radio', { name: 'Last 7 days' }) as HTMLInputElement).checked
    ).toBe(true)

    await openCustom(popover)
    await fireEvent.update(within(popover).getByLabelText('Duration'), '2')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Back to quick ranges' }))
    const row = await waitFor(() => within(popover).getByTestId(`${TEST_ID}__custom-range`))
    expect(row.hasAttribute('data-selected')).toBe(true)
    expect(within(popover).getByTestId(`${TEST_ID}__custom-value`).textContent).toBe('2 days')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({ type: 'relative', amount: 2, unit: 'day' })
  })

  it('bounds the calendar to five years back and today by default', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, timeZone: 'UTC', rangeSelectorMode: 'absolute-only' }
    })
    const popover = await open(view.getByTestId)
    const day = (label: string): HTMLButtonElement =>
      [
        ...popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-range-picker__day"]')
      ].find(
        (button) => !button.hasAttribute('data-outside') && button.textContent?.trim() === label
      ) as HTMLButtonElement
    expect(day('10').getAttribute('aria-disabled') === 'true').toBe(false)
    expect(day('11').getAttribute('aria-disabled') === 'true').toBe(true)
    await userEvent.click(within(popover).getByLabelText('Year'))
    const years = await listbox('date-range-picker__year-list')
    const labels = within(years)
      .getAllByRole('option')
      .map((option) => option.textContent?.trim())
    expect(labels[0]).toBe('2021')
    expect(labels.at(-1)).toBe('2026')
  })

  it('allows future dates when max is later than today', async () => {
    const view = render(DateRangePicker, {
      props: {
        now: NOW,
        timeZone: 'UTC',
        rangeSelectorMode: 'absolute-only',
        min: NOW,
        max: new Date('2027-11-10T23:59:59.000Z')
      }
    })
    const popover = await open(view.getByTestId)
    const days = [
      ...popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-range-picker__day"]')
    ].filter((button) => !button.hasAttribute('data-outside'))
    expect(
      days.find((button) => button.textContent?.trim() === '20')?.getAttribute('aria-disabled') ===
        'true'
    ).toBe(false)
    expect(
      days.find((button) => button.textContent?.trim() === '9')?.getAttribute('aria-disabled') ===
        'true'
    ).toBe(true)
  })

  it('applies maxDuration to the quick ranges, the custom duration and the calendar', async () => {
    const view = render(DateRangePicker, {
      props: { now: NOW, timeZone: 'UTC', maxDuration: { amount: 7, unit: 'day' } }
    })
    let popover = await openRelative(view.getByTestId)
    const labels = within(popover)
      .getAllByTestId(`${TEST_ID}__option`)
      .map((option) => option.textContent?.trim())
    expect(labels).toContain('Last 7 days')
    expect(labels).not.toContain('Last 30 days')
    expect(labels).not.toContain('Last year')
    await openCustom(popover)
    await fireEvent.update(within(popover).getByLabelText('Duration'), '8')
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(within(popover).getByRole('alert').textContent).toContain(
      'Choose a range of 7 days or less.'
    )
    expect(view.emitted()['update:modelValue']).toBeUndefined()

    await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
    const day = (label: string): HTMLButtonElement =>
      [
        ...popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-range-picker__day"]')
      ].find(
        (button) => !button.hasAttribute('data-outside') && button.textContent?.trim() === label
      ) as HTMLButtonElement
    await fireEvent.click(day('1'))
    await waitFor(() => expect(day('8').getAttribute('aria-disabled') === 'true').toBe(true))
    expect(day('7').getAttribute('aria-disabled') === 'true').toBe(false)
    await fireEvent.click(day('7'))
    await waitFor(() => expect(day('9').getAttribute('aria-disabled') === 'true').toBe(false))
    await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
    expect(lastValue(view.emitted())).toEqual({
      type: 'absolute',
      start: '2026-11-01T00:00:00.000Z',
      end: '2026-11-07T23:59:00.000Z'
    })

    popover = await reopen(view.getByTestId)
    await showFields(popover)
    await setField(within(popover).getByLabelText('End'), '11/10/2026')
    await waitFor(() =>
      expect(within(popover).getByRole('alert').textContent).toContain(
        'Choose a range of 7 days or less.'
      )
    )
  })

  it('does not open while disabled', async () => {
    const view = render(DateRangePicker, { props: { disabled: true } })
    await fireEvent.click(view.getByTestId(`${TEST_ID}__trigger`))
    expect(panel()).toBeNull()
  })

  it('has no axe violations closed and open', async () => {
    const view = render(Default)
    await expectNoA11yViolations(view.container)
    const popover = await open(view.getByTestId)
    await expectNoA11yViolations(popover)
    await fireEvent.click(within(popover).getByRole('radio', { name: 'Absolute' }))
    await nextTick()
    await expectNoA11yViolations(popover)
  })

  it('renders the time zone example', async () => {
    const view = render(TimeZone)
    expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('UTC+00:00')
  })

  it('follows the provider: right-to-left and pt-BR labels', async () => {
    const model = ref<DateRangeValue | null>({ type: 'relative', amount: 15, unit: 'minute' })
    const Host = defineComponent({
      setup: () => () =>
        h(
          ConfigProvider,
          { locale: 'pt-BR', dir: 'rtl', catalogs: LOCALES },
          {
            default: () =>
              h(DateRangePicker, {
                modelValue: model.value,
                now: NOW,
                showStep: true,
                'onUpdate:modelValue': (value: DateRangeValue | null) => (model.value = value)
              })
          }
        )
    })
    const view = render(Host)
    expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('Últimos 15 minutos')
    const popover = await open(view.getByTestId)
    expect(popover.getAttribute('dir')).toBe('rtl')
    expect(popover.getAttribute('data-side')).toMatch(/^(bottom|top)$/)
    expect(popover.getAttribute('data-align')).toBe('start')
    expect(popover.getAttribute('lang')).toBe('pt-BR')
    expect(within(popover).getByRole('button', { name: 'Aplicar' })).toBeTruthy()
    await expectNoA11yViolations(popover)
  })

  describe('reference clock from ConfigProvider', () => {
    const host = (pickerProps: Record<string, unknown>) => {
      const values: (DateRangeValue | null)[] = []
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              ConfigProvider,
              { catalogs: LOCALES, now: NOW },
              {
                default: () =>
                  h(DateRangePicker, {
                    timeZone: 'UTC',
                    showStep: true,
                    modelValue: { type: 'relative', amount: 15, unit: 'minute' },
                    'onUpdate:modelValue': (value: DateRangeValue | null) => values.push(value),
                    ...pickerProps
                  })
              }
            )
        })
      )
      return { view, values }
    }

    it('formats in the provider time zone when no time zone is bound', () => {
      const view = render(
        defineComponent({
          setup: () => () =>
            h(
              ConfigProvider,
              { timeZone: 'Asia/Tokyo' },
              {
                default: () =>
                  h(DateRangePicker, {
                    now: NOW,
                    modelValue: {
                      type: 'absolute',
                      start: '2026-11-10T12:00:00.000Z',
                      end: '2026-11-10T18:30:00.000Z'
                    }
                  })
              }
            )
        })
      )
      expect(view.getByTestId(`${TEST_ID}__trigger`).textContent).toContain('UTC+09:00')
    })

    it('steps a relative range from the provider now when the now prop is unset', async () => {
      const { view, values } = host({})
      await fireEvent.click(view.getByRole('button', { name: 'Previous range' }))
      expect(values.at(-1)).toEqual({
        type: 'absolute',
        start: '2026-11-10T15:30:00.000Z',
        end: '2026-11-10T15:45:00.000Z'
      })
    })

    it('opens the calendar on the provider today when the now prop is unset', async () => {
      const { view } = host({ rangeSelectorMode: 'absolute-only' })
      const popover = await open(view.getByTestId)
      expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe('November 2026')
      expect(popover.querySelector('[aria-current="date"]')?.textContent?.trim()).toBe('10')
    })

    it.each([
      ['2030-03-15T12:00:00.000Z', 'UTC', 'March 2030', '15'],
      ['2026-11-10T23:30:00.000Z', 'Pacific/Kiritimati', 'November 2026', '11'],
      ['2026-11-11T06:30:00.000Z', 'America/Los_Angeles', 'November 2026', '10'],
      ['2026-11-30T23:30:00.000Z', 'Pacific/Kiritimati', 'December 2026', '1'],
      ['2026-12-01T06:30:00.000Z', 'America/Los_Angeles', 'November 2026', '30']
    ])(
      'takes the calendar today from the now prop %s in %s, not the real clock',
      async (now, timeZone, month, today) => {
        const view = render(DateRangePicker, {
          props: { now: new Date(now), timeZone, rangeSelectorMode: 'absolute-only' }
        })
        const popover = await open(view.getByTestId)
        expect(within(popover).getByRole('grid').getAttribute('aria-label')).toBe(month)
        expect(popover.querySelector('[aria-current="date"]')?.textContent?.trim()).toBe(today)
      }
    )

    it('lets the now prop override the provider', async () => {
      const { view, values } = host({ now: new Date('2026-11-10T18:00:00.000Z') })
      await fireEvent.click(view.getByRole('button', { name: 'Previous range' }))
      expect(values.at(-1)).toEqual({
        type: 'absolute',
        start: '2026-11-10T17:30:00.000Z',
        end: '2026-11-10T17:45:00.000Z'
      })
    })
  })

  describe('in a Field', () => {
    it('takes the Field label, description, invalid and disabled state on its trigger', async () => {
      const { getByTestId, getByRole } = render({
        components: { Field, FieldLabel, FieldDescription, DateRangePicker },
        template:
          '<Field invalid disabled><FieldLabel>Events window</FieldLabel><DateRangePicker /><FieldDescription>Times are UTC.</FieldDescription></Field>'
      })
      const trigger = getByTestId('date-range-picker__trigger') as HTMLButtonElement
      expect(getByRole('button', { name: 'Events window' })).toBe(trigger)
      expect(trigger.getAttribute('aria-invalid')).toBe('true')
      expect(trigger.disabled).toBe(true)
      await waitFor(() =>
        expect(trigger).toHaveAccessibleDescription(
          /^Select a time range ?, refreshes every 5 minutes Times are UTC\.$/
        )
      )
    })

    it('describes the trigger with the range and the refresh interval when the Field label names it', async () => {
      const { getByTestId } = render({
        components: { Field, FieldLabel, DateRangePicker },
        setup: () => ({ value: { type: 'relative', amount: 15, unit: 'minute' } }),
        template:
          '<Field><FieldLabel>Events window</FieldLabel><DateRangePicker :model-value="value" :refresh-interval="30" /></Field>'
      })
      const trigger = getByTestId('date-range-picker__trigger')
      expect(trigger).toHaveAccessibleName('Events window')
      await waitFor(() =>
        expect(trigger).toHaveAccessibleDescription(
          /^Last 15 minutes ?, refreshes every 30 seconds$/
        )
      )
    })

    it('renders the Disabled example with a disabled trigger', () => {
      const { getByTestId } = render(Disabled)
      expect((getByTestId('date-range-picker__trigger') as HTMLButtonElement).disabled).toBe(true)
      expect(getByTestId('date-range-picker')).toHaveAttribute('data-disabled')
    })

    it('renders the Sizes example with the whole scale in order', async () => {
      const { getAllByTestId, container } = render(Sizes)
      expect(
        getAllByTestId('date-range-picker').map((root) => root.getAttribute('data-size'))
      ).toEqual(['small', 'medium', 'large'])
      await expectNoA11yViolations(container)
    })
  })

  describe('absolute views, Custom range row and footer refresh (F16)', () => {
    const NOVEMBER = {
      type: 'absolute' as const,
      start: '2026-11-03T00:00:00.000Z',
      end: '2026-11-05T23:59:00.000Z'
    }

    const weekRows = (popover: HTMLElement): number =>
      within(within(popover).getByRole('grid')).getAllByRole('row').length - 1

    it('opens Absolute on the calendar with only the weeks the month needs', async () => {
      const view = render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', modelValue: NOVEMBER }
      })
      const popover = await open(view.getByTestId)
      expect(within(popover).getByTestId(`${TEST_ID}__absolute`).getAttribute('data-view')).toBe(
        'calendar'
      )
      expect(weekRows(popover)).toBe(5)
      expect(within(popover).queryByTestId(`${TEST_ID}__bounds`)).toBeNull()
    })

    it('swaps the calendar and the fields both ways, moving focus, and keeps the draft', async () => {
      const view = render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', modelValue: NOVEMBER }
      })
      const popover = await open(view.getByTestId)
      const day = (label: string): HTMLButtonElement =>
        [
          ...popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-range-picker__day"]')
        ].find(
          (button) => !button.hasAttribute('data-outside') && button.textContent?.trim() === label
        ) as HTMLButtonElement
      await fireEvent.click(day('2'))
      await fireEvent.click(day('6'))
      const toFields = within(popover).getByRole('button', { name: 'Enter dates' })
      expect(toFields.tagName).toBe('BUTTON')
      expect(toFields.getAttribute('data-variant')).toBe('ghost')
      await fireEvent.click(toFields)
      const bounds = await waitFor(() => within(popover).getByTestId(`${TEST_ID}__bounds`))
      const start = within(bounds).getByLabelText('Start') as HTMLInputElement
      await waitFor(() => expect(document.activeElement).toBe(start))
      expect(start.value).toBe('Nov 2, 2026')
      expect((within(bounds).getByLabelText('End') as HTMLInputElement).value).toBe('Nov 6, 2026')
      expect(
        within(bounds).getByTestId('date-range-picker__fields').hasAttribute('data-inline-labels')
      ).toBe(true)
      await setField(within(bounds).getByLabelText('End'), '11/9/2026')
      await fireEvent.click(within(popover).getByRole('button', { name: 'Show calendar' }))
      await waitFor(() => expect(within(popover).getByRole('grid')).toBeTruthy())
      await waitFor(() =>
        expect(document.activeElement?.getAttribute('data-testid')).toBe('date-range-picker__day')
      )
      expect(day('9').getAttribute('data-band')).toBe('end')
      expect(within(popover).queryByTestId(`${TEST_ID}__bounds`)).toBeNull()
    })

    it('R2-A-6: the keys preview the range end, and Escape first drops an unfinished range', async () => {
      const view = render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', modelValue: NOVEMBER }
      })
      const popover = await open(view.getByTestId)
      const day = (label: string): HTMLButtonElement =>
        [
          ...popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-range-picker__day"]')
        ].find(
          (button) => !button.hasAttribute('data-outside') && button.textContent?.trim() === label
        ) as HTMLButtonElement
      await fireEvent.click(day('10'))
      day('10').focus()
      await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
      await waitFor(() => expect(document.activeElement).toBe(day('8')))
      expect(day('8').getAttribute('data-band')).toBe('start')
      expect(day('9').getAttribute('data-band')).toBe('middle')
      expect(day('10').getAttribute('data-band')).toBe('end')
      expect(day('8').closest('[role="gridcell"]')?.hasAttribute('aria-selected')).toBe(false)

      await userEvent.keyboard('{Escape}')
      expect(panel()).not.toBeNull()
      await waitFor(() => expect(day('3').getAttribute('data-band')).toBe('start'))
      expect(day('5').getAttribute('data-band')).toBe('end')
      expect(day('10').getAttribute('data-band')).toBe('none')

      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(panel()).toBeNull())
    })

    it('ends at now from the calendar view, picking only the start day', async () => {
      const view = render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', modelValue: NOVEMBER }
      })
      const popover = await open(view.getByTestId)
      await fireEvent.click(within(popover).getByRole('checkbox', { name: 'End at now' }))
      const day = [
        ...popover.querySelectorAll<HTMLButtonElement>('[data-testid="date-range-picker__day"]')
      ].find((button) => !button.hasAttribute('data-outside') && button.textContent?.trim() === '4')
      await fireEvent.click(day as HTMLButtonElement)
      expect(day?.getAttribute('data-band')).toBe('single')
      await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
      expect(lastValue(view.emitted())).toEqual({
        type: 'since',
        start: '2026-11-04T00:00:00.000Z'
      })
    })

    it('ends at now from the fields view', async () => {
      const view = render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', modelValue: NOVEMBER }
      })
      const popover = await open(view.getByTestId)
      await showFields(popover)
      await fireEvent.click(within(popover).getByRole('checkbox', { name: 'End at now' }))
      expect(within(popover).queryByLabelText('End')).toBeNull()
      await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
      expect(lastValue(view.emitted())).toEqual({ type: 'since', start: NOVEMBER.start })
      await expectNoA11yViolations(document.body)
    })

    it('marks the selected quick range with a check and reserves its space on every row', async () => {
      const view = render(DateRangePicker, { props: { now: NOW, timeZone: 'UTC' } })
      const popover = await openRelative(view.getByTestId)
      const options = within(popover).getAllByTestId(`${TEST_ID}__option`)
      const selected = options.filter((option) => option.hasAttribute('data-selected'))
      expect(selected).toHaveLength(1)
      for (const option of options) {
        const check = option.querySelector('.az-check') as HTMLElement
        expect(check).toBeTruthy()
        expect(check.getAttribute('aria-hidden')).toBe('true')
      }
      expect(selected[0]?.querySelector('.az-check')?.className).toContain(
        'group-data-[selected]/option:visible'
      )
    })

    it('shows Custom range as a row under a divider after the quick ranges, with no link controls', async () => {
      const view = render(DateRangePicker, { props: { now: NOW, timeZone: 'UTC' } })
      const popover = await openRelative(view.getByTestId)
      const row = within(popover).getByRole('button', { name: 'Custom range' })
      expect(row.tagName).toBe('BUTTON')
      expect(row.getAttribute('data-variant')).toBeNull()
      expect(row.querySelector('.az-chevron-right')).toBeTruthy()
      const divided = row.parentElement as HTMLElement
      expect(divided.previousElementSibling).toBe(within(popover).getByTestId(`${TEST_ID}__quick`))
      expect(divided.hasAttribute('data-divided')).toBe(true)
      expect(popover.querySelector('[data-variant="link"]')).toBeNull()
      await openCustom(popover)
      const back = within(popover).getByRole('button', { name: 'Back to quick ranges' })
      expect(back.getAttribute('data-variant')).toBeNull()
      expect(back.querySelector('.az-chevron-left')).toBeTruthy()
      expect(popover.querySelector('[data-variant="link"]')).toBeNull()
      await fireEvent.update(within(popover).getByLabelText('Duration'), '3')
      await fireEvent.click(within(popover).getByRole('button', { name: 'Apply' }))
      expect(lastValue(view.emitted())).toEqual({ type: 'relative', amount: 3, unit: 'day' })
    })

    it('puts Refresh every in the footer beside Cancel and Apply on both tabs', async () => {
      const view = render(DateRangePicker, {
        props: { now: NOW, timeZone: 'UTC', modelValue: NOVEMBER }
      })
      const popover = await open(view.getByTestId)
      const check = (): void => {
        const refresh = within(popover).getByRole('combobox', { name: 'Refresh every' })
        const apply = within(popover).getByRole('button', { name: 'Apply' })
        expect(shown(refresh)).toBe('5 min')
        expect(refresh.closest('[data-testid$="__refresh-select"]')?.parentElement).toBe(
          apply.parentElement
        )
      }
      check()
      await fireEvent.click(within(popover).getByRole('radio', { name: 'Relative' }))
      check()
      await expectNoA11yViolations(document.body)
    })
  })
})

describeGridPattern(PatternDateRangePickerAbsolute, { trigger: 'button', corners: false })
