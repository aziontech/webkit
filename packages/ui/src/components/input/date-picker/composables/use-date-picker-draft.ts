import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  nextTick,
  type Ref,
  ref,
  toValue,
  watch
} from 'vue'

import { asSingle, startOfDay, withTime } from '../format'
import type { DatePickerRange, DatePickerValue } from '../injection-key'
import { dayOutOfBounds } from '../lib/calendar-bounds'
import { fromPanelValue, toPanelValue } from '../lib/panel-value'

export interface UseDatePickerDraftOptions {
  /** The committed value (v-model). */
  model: MaybeRefOrGetter<DatePickerValue>
  /** Writes the committed value. */
  commit: (value: DatePickerValue) => void
  /** Whether the popover is open; opening resets the draft to the committed value. */
  open: MaybeRefOrGetter<boolean>
  /** Blocks every edit. */
  disabled: MaybeRefOrGetter<boolean>
  /** Commits every edit at once instead of waiting for Apply. */
  immediate: MaybeRefOrGetter<boolean>
  /** IANA zone the panel shows the value in; empty is the local zone. */
  timeZone: MaybeRefOrGetter<string>
  /** Earliest selectable date. */
  min: MaybeRefOrGetter<Date | undefined>
  /** Latest selectable date. */
  max: MaybeRefOrGetter<Date | undefined>
  /** Closes the popover and returns focus to the trigger. */
  close: () => void
  /** Moves focus to the trigger. */
  focus: () => void
  /** Reports an Apply with the committed value. */
  apply: (event: Event, value: DatePickerValue) => void
}

export interface UseDatePickerDraftReturn {
  draft: ComputedRef<DatePickerValue>
  hasSelection: ComputedRef<boolean>
  panelMin: ComputedRef<Date | undefined>
  panelMax: ComputedRef<Date | undefined>
  toPanel: (value: DatePickerValue | undefined) => DatePickerValue
  selectDay: (date: Date) => void
  selectValue: (event: Event, value: Date | DatePickerRange) => void
  setEndpoint: (which: 'start' | 'end', date: Date | null) => void
  clearDraft: () => void
  applySelection: (event: Event) => void
  cancelSelection: () => void
  clearCommitted: () => void
}

const pickedDate = (value: Date | DatePickerRange): DatePickerValue => {
  const date = value instanceof Date ? value : (value.start ?? value.end ?? null)
  return date ? new Date(date.getTime()) : null
}

type DatePickerCommitActions = Pick<
  UseDatePickerDraftReturn,
  'applySelection' | 'cancelSelection' | 'clearCommitted'
>

const commitActions = (
  options: UseDatePickerDraftOptions,
  draft: Ref<DatePickerValue>,
  fromPanel: (value: DatePickerValue) => DatePickerValue,
  reset: () => void
): DatePickerCommitActions => ({
  applySelection: (event) => {
    if (toValue(options.disabled)) return
    const value = fromPanel(draft.value)
    options.commit(value)
    options.apply(event, value)
    options.close()
  },
  cancelSelection: () => {
    reset()
    options.close()
  },
  clearCommitted: () => {
    if (toValue(options.disabled)) return
    options.commit(null)
    draft.value = null
    void nextTick(options.focus)
  }
})

export function useDatePickerDraft(options: UseDatePickerDraftOptions): UseDatePickerDraftReturn {
  const toPanel = (value: DatePickerValue | undefined) =>
    toPanelValue(value, toValue(options.timeZone))
  const fromPanel = (value: DatePickerValue) => fromPanelValue(value, toValue(options.timeZone))
  const locked = () => toValue(options.disabled)

  const draft = ref<DatePickerValue>(toPanel(toValue(options.model)))
  const reset = () => (draft.value = toPanel(toValue(options.model)))

  watch(
    () => toValue(options.open),
    (open) => open && reset()
  )

  const panelMin = computed(() => toPanel(toValue(options.min)) ?? undefined)
  const panelMax = computed(() => toPanel(toValue(options.max)) ?? undefined)

  const edit = (value: DatePickerValue) => {
    draft.value = value
    if (!toValue(options.immediate)) return
    options.commit(fromPanel(value))
    if (asSingle(value)) options.close()
  }

  const selectDay = (date: Date) => {
    if (!locked()) edit(withTime(date, asSingle(draft.value), false))
  }

  const selectValue = (_event: Event, value: Date | DatePickerRange) => {
    if (!locked()) edit(pickedDate(value))
  }

  const setEndpoint = (_which: 'start' | 'end', date: Date | null) => {
    if (locked()) return
    if (date && dayOutOfBounds(startOfDay(date), panelMin.value, panelMax.value)) return
    edit(date)
  }

  const clearDraft = () => {
    if (!locked()) edit(null)
  }

  const { applySelection, cancelSelection, clearCommitted } = commitActions(
    options,
    draft,
    fromPanel,
    reset
  )

  return {
    draft: computed(() => draft.value),
    hasSelection: computed(() => asSingle(draft.value) !== null),
    panelMin,
    panelMax,
    toPanel,
    selectDay,
    selectValue,
    setEndpoint,
    clearDraft,
    applySelection,
    cancelSelection,
    clearCommitted
  }
}
