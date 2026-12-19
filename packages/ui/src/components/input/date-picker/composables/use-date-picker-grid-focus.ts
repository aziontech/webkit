import { computed, type ComputedRef, nextTick, readonly, type Ref, ref } from 'vue'

import { eventDirection, logicalArrowKey } from '../../../../composables/use-direction'
import { startOfDay } from '../format'
import type { DatePickerContext } from '../injection-key'
import { addDays, type DatePickerDay } from '../lib/calendar-weeks'

const DAY_STEPS = new Map<string, (day: DatePickerDay) => number>([
  ['ArrowLeft', () => -1],
  ['ArrowRight', () => 1],
  ['ArrowUp', () => -7],
  ['ArrowDown', () => 7],
  ['Home', (day) => -day.date.getDay()],
  ['End', (day) => 6 - day.date.getDay()]
])

const PAGE_STEPS = new Map<string, number>([
  ['PageUp', -1],
  ['PageDown', 1]
])

export interface UseDatePickerGridFocusReturn {
  activeTime: ComputedRef<number | null>
  /** The day keyboard focus moved to since the last pick, for the range end preview; null after a pick or a pointer press. */
  previewTime: Readonly<Ref<number | null>>
  selectDay: (day: DatePickerDay) => void
  onDayKeydown: (event: globalThis.KeyboardEvent, day: DatePickerDay) => void
  /** Moves focus to the grid's tab stop after the next render. */
  focusActiveCell: () => void
}

const pickActive = (days: DatePickerDay[], focused: number | null): number | null => {
  if (focused !== null && days.some((day) => day.time === focused && !day.disabled)) {
    return focused
  }
  const target =
    days.find((day) => day.selected && !day.disabled) ??
    days.find((day) => day.today && !day.disabled) ??
    days.find((day) => !day.disabled)
  return target ? target.time : null
}

const outOfBounds = (ctx: DatePickerContext | null, date: Date) => {
  const min = ctx?.min.value
  const max = ctx?.max.value
  return (min !== undefined && date < startOfDay(min)) || (max !== undefined && date > max)
}

const sameDayIn = (date: Date, months: number) => {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  target.setDate(Math.min(date.getDate(), lastDay))
  return target
}

const focusTabStop = (gridEl: Ref<globalThis.HTMLElement | null>) => {
  nextTick(() => {
    const buttons =
      gridEl.value?.querySelectorAll<globalThis.HTMLButtonElement>('button[tabindex="0"]')
    const target =
      [...(buttons ?? [])].find((button) => !button.closest('.absolute')) ?? buttons?.[0]
    target?.focus()
  })
}

const pageTarget = (
  ctx: DatePickerContext | null,
  day: DatePickerDay,
  page: number,
  byYear: boolean
): Date | null => {
  const target = sameDayIn(day.date, byYear ? page * 12 : page)
  return outOfBounds(ctx, target) ? null : target
}

export function useDatePickerGridFocus(
  ctx: DatePickerContext | null,
  inMonthDays: ComputedRef<DatePickerDay[]>,
  gridEl: Ref<globalThis.HTMLElement | null>,
  showMonthOf: (date: Date) => void,
  turnPage: (step: number, byYear: boolean) => void
): UseDatePickerGridFocusReturn {
  const focusedTime = ref<number | null>(null)
  const previewTime = ref<number | null>(null)

  const activeTime = computed<number | null>(() => pickActive(inMonthDays.value, focusedTime.value))

  const focusActiveCell = () => focusTabStop(gridEl)

  const selectDay = (day: DatePickerDay) => {
    if (day.disabled) {
      return
    }
    focusedTime.value = day.time
    previewTime.value = null
    showMonthOf(day.date)
    ctx?.selectDay(day.date)
  }

  const moveFocus = (fromTime: number, deltaDays: number) => {
    const normalized = addDays(fromTime, deltaDays)
    if (outOfBounds(ctx, normalized)) return
    focusedTime.value = normalized.getTime()
    previewTime.value = focusedTime.value
    showMonthOf(normalized)
    focusActiveCell()
  }

  const onDayKeydown = (event: globalThis.KeyboardEvent, day: DatePickerDay) => {
    const key = logicalArrowKey(event.key, eventDirection(event))
    const step = DAY_STEPS.get(key)
    const page = PAGE_STEPS.get(key)
    if (step) {
      event.preventDefault()
      moveFocus(day.time, step(day))
    } else if (page !== undefined) {
      event.preventDefault()
      const target = pageTarget(ctx, day, page, event.shiftKey)
      if (!target) return
      focusedTime.value = target.getTime()
      turnPage(page, event.shiftKey)
      focusActiveCell()
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      selectDay(day)
    } else if (key === 'Escape' && !event.isComposing && ctx?.cancelPick?.()) {
      event.preventDefault()
      previewTime.value = null
    }
  }

  return {
    activeTime,
    previewTime: readonly(previewTime),
    selectDay,
    onDayKeydown,
    focusActiveCell
  }
}
