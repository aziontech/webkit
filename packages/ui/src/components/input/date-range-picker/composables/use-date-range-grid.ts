import { computed, type ComputedRef, provide, type Ref } from 'vue'

import { startOfDay } from '../../date-picker/format'
import {
  type DatePickerDraft,
  DatePickerInjectionKey,
  type DatePickerRange,
  type DatePickerSize
} from '../../date-picker/injection-key'
import { type DateRangeDuration, shiftWallClock, toWallClock } from '../date-range'
import { earliestWall, latestWall } from '../lib/range-bounds'
import {
  type DateRangePanel,
  selectDay,
  selectValue,
  setEndpoint,
  setZone
} from '../lib/range-panel'

/** Remembers the range before the first click of a pick so `Escape` can put it back. */
function createPickUndo(panel: Ref<DateRangePanel>, pickingEnd: () => boolean) {
  let beforePick: DatePickerRange | null = null
  return {
    remember: () => {
      beforePick = pickingEnd() ? beforePick : { ...panel.value.range }
    },
    cancelPick: (): boolean => {
      if (!pickingEnd() || !beforePick) return false
      panel.value.range = beforePick
      beforePick = null
      return true
    }
  }
}

function wallBounds(
  maxDuration: DateRangeDuration | undefined,
  panel: Ref<DateRangePanel>,
  open: ComputedRef<boolean>,
  bounds: { min: () => Date; max: () => Date },
  anchor: () => Date | null,
  pickingEnd: () => boolean
) {
  const minWall = computed<Date>(() => {
    const floor = toWallClock(bounds.min(), panel.value.zone)
    return open.value ? earliestWall(floor, maxDuration, anchor()) : floor
  })
  const maxWall = computed<Date>(() => {
    const ceiling = toWallClock(bounds.max(), panel.value.zone)
    if (!open.value || !pickingEnd()) return ceiling
    return latestWall(ceiling, maxDuration, panel.value.range.start)
  })
  return { minWall, maxWall }
}

export function provideDateRangeGrid(
  props: {
    size: DatePickerSize
    showTime: boolean
    timeZones: string[]
    maxDuration?: DateRangeDuration
  },
  panel: Ref<DateRangePanel>,
  testId: string,
  open: ComputedRef<boolean>,
  disabled: ComputedRef<boolean>,
  bounds: { min: () => Date; max: () => Date; now: () => Date }
): void {
  const pickingEnd = (): boolean =>
    !panel.value.untilNow && Boolean(panel.value.range.start) && !panel.value.range.end
  const anchor = (): Date | null => {
    const start = panel.value.range.start
    if (panel.value.untilNow) return toWallClock(bounds.now(), panel.value.zone)
    return pickingEnd() && start ? shiftWallClock(startOfDay(start), 1, 'day') : null
  }
  const undo = createPickUndo(panel, pickingEnd)
  const { minWall, maxWall } = wallBounds(
    props.maxDuration,
    panel,
    open,
    bounds,
    anchor,
    pickingEnd
  )

  provide(DatePickerInjectionKey, {
    testId,
    mode: computed(() => (panel.value.untilNow ? ('single' as const) : ('range' as const))),
    size: computed(() => props.size),
    disabled,
    min: minWall,
    max: maxWall,
    showTime: computed(() => props.showTime),
    horizontal: computed(() => false),
    trimWeeks: computed(() => true),
    now: () => toWallClock(bounds.now(), panel.value.zone),
    draft: computed<DatePickerDraft>(() =>
      panel.value.untilNow ? panel.value.range.start : panel.value.range
    ),
    hasSelection: computed(() => Boolean(panel.value.range.start || panel.value.range.end)),
    timezone: computed(() => panel.value.zone),
    timezones: computed(() => props.timeZones),
    selectDay: (date) => {
      undo.remember()
      selectDay(panel.value, date)
    },
    cancelPick: undo.cancelPick,
    selectValue: (_event, value) => selectValue(panel.value, value),
    setEndpoint: (which, date) => setEndpoint(panel.value, which, date),
    clear: () => {
      panel.value.range = { start: null, end: null }
    },
    setTimezone: (next) => setZone(panel.value, next),
    changeMonth: () => undefined
  })
}
