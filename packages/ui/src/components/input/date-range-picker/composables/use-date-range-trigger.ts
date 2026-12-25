import { computed, type ComputedRef, type Ref } from 'vue'

import {
  type DateRangeValue,
  endsNow,
  type RelativeOption,
  type ResolveDateRangeOptions,
  stepDateRange
} from '../date-range'
import { type DateRangeTranslate, refreshText, triggerText } from '../lib/range-text'

export interface UseDateRangeTriggerReturn {
  triggerParts: ComputedRef<{ text: string; zone: string }>
  triggerText: ComputedRef<string>
  triggerLabel: ComputedRef<string>
  liveNote: ComputedRef<string>
  step: (direction: -1 | 1) => void
  canStepBack: ComputedRef<boolean>
  canStepForward: ComputedRef<boolean>
}

export function useDateRangeTrigger(
  model: Ref<DateRangeValue | null>,
  props: { relativeOptions: RelativeOption[]; placeholder: string; ariaLabel: string; max?: Date },
  text: { t: DateRangeTranslate; locale: Ref<string>; refresh: () => number },
  state: { disabled: ComputedRef<boolean>; zone: ComputedRef<string> },
  options: ComputedRef<ResolveDateRangeOptions>,
  bounds: { min: () => Date; now: () => Date }
): UseDateRangeTriggerReturn {
  const { t } = text
  const parts = computed(() =>
    triggerText(
      t,
      model.value,
      props.relativeOptions,
      state.zone.value,
      text.locale.value,
      bounds.now()
    )
  )
  const full = computed<string>(() =>
    [parts.value.text, parts.value.zone].filter(Boolean).join(' ')
  )
  const stepped = (direction: -1 | 1): { start: number; end: number } | null => {
    const next = stepDateRange(model.value, direction, bounds.now(), options.value)
    return next?.type === 'absolute'
      ? { start: Date.parse(next.start), end: Date.parse(next.end) }
      : null
  }
  const liveNote = computed<string>(() => {
    const refresh = refreshText(t, text.refresh())
    return refresh ? `, ${refresh}` : ''
  })
  return {
    liveNote,
    triggerParts: parts,
    triggerText: full,
    triggerLabel: computed<string>(() => {
      const shown = full.value || props.placeholder || t('dateRangePicker.placeholder')
      return `${props.ariaLabel || t('dateRangePicker.label')}: ${shown}${liveNote.value}`
    }),
    step: (direction) => {
      if (state.disabled.value) return
      const next = stepDateRange(model.value, direction, bounds.now(), options.value)
      if (next) model.value = next
    },
    canStepBack: computed<boolean>(() => {
      const previous = state.disabled.value ? null : stepped(-1)
      return Boolean(previous && previous.start >= bounds.min().getTime())
    }),
    canStepForward: computed<boolean>(() => {
      const next = state.disabled.value || endsNow(model.value) ? null : stepped(1)
      return Boolean(next && next.end <= (props.max ?? bounds.now()).getTime())
    })
  }
}
