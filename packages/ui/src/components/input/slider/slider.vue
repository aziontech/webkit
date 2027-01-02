<script setup lang="ts" generic="TValue extends number | [number, number] = number">
  import { computed, ref, type StyleValue, useAttrs, useId } from 'vue'

  import { resolveDirection } from '../../../composables/use-direction'
  import { useFieldControl } from '../../../composables/use-field-control'
  import { intlLocale, useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { useSliderPointer } from './composables/use-slider-pointer'
  import { inputAttrsOf } from './lib/slider-attrs'
  import {
    CONTROL_CLASS,
    FILL_CLASS,
    INPUT_CLASS,
    MARKS_CLASS,
    REFERENCE_CLASS,
    REFERENCES_CLASS,
    ROOT_CLASS,
    THUMB_CLASS,
    TICK_CLASS,
    TICKS_CLASS,
    TRACK_CLASS
  } from './lib/slider-classes'
  import {
    fillStyleOf,
    fractionIn,
    keyTargetOf,
    NAVIGATION_KEYS,
    referenceLabelsOf,
    referencesIn,
    snapTo,
    stepValuesOf,
    thumbStyleOf,
    tickMarksOf
  } from './lib/slider-scale'

  /** Direction of the track. */
  export type SliderOrientation = 'horizontal' | 'vertical'
  /** The start and end values of a range. */
  export type SliderRange = [number, number]
  /** One value, or a range of two. */
  export type SliderValue = number | SliderRange

  export interface SliderProps {
    /** Lowest selectable value; the start end of the track (left in LTR, right in RTL, bottom when vertical). */
    min?: number
    /** Highest selectable value; the end of the track (right in LTR, left in RTL, top when vertical). */
    max?: number
    /** Increment between selectable values, used by dragging and the arrow keys. */
    step?: number
    /** Disables interaction, removes the control from the tab order and applies the disabled tokens. */
    disabled?: boolean
    /** Keeps the control focusable but prevents the value from changing. */
    readonly?: boolean
    /** Applies the danger tokens and sets aria-invalid. */
    invalid?: boolean
    /** Accessible name when no visible label is associated with the slider. */
    ariaLabel?: string
    /** Shows a tick mark at every step when the range has at most 21 positions. */
    ticks?: boolean
    /** Values marked and labelled beside the track; entries outside min and max are ignored. */
    referenceValues?: number[]
    /** Text appended verbatim to the reference labels and to the announced value. */
    unit?: string
    /** Direction of the track: horizontal, or vertical with the minimum at the bottom. */
    orientation?: SliderOrientation
    /** Accessible name of the start thumb of a range; defaults to the slider name plus Minimum. */
    startAriaLabel?: string
    /** Accessible name of the end thumb of a range; defaults to the slider name plus Maximum. */
    endAriaLabel?: string
  }

  defineOptions({ name: 'Slider', inheritAttrs: false })

  const props = withDefaults(defineProps<SliderProps>(), {
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    readonly: false,
    invalid: false,
    ariaLabel: '',
    ticks: false,
    referenceValues: () => [],
    unit: '',
    orientation: 'horizontal',
    startAriaLabel: '',
    endAriaLabel: ''
  })

  const emit = defineEmits<{
    /** Committed value, once per pointer release or keyboard step. */
    change: [value: TValue]
  }>()

  /** Current value: a number for one thumb, a start and end tuple for a range. */
  const model = defineModel<TValue>({ default: undefined as never })

  const attrs = useAttrs()
  const attrText = (key: string) => {
    const value = attrs[key]
    return typeof value === 'string' ? value : undefined
  }

  const {
    field,
    controlId,
    describedBy,
    invalid: isInvalid,
    disabled: isDisabled
  } = useFieldControl({
    id: () => attrText('id'),
    describedBy: () => attrText('aria-describedby'),
    invalid: () => props.invalid,
    disabled: () => props.disabled
  })

  const { t, locale } = useTranslate({ slider: en.slider })

  const uid = useId()
  const nameId = `${uid}-name`
  const thumbNameIds = [`${uid}-start`, `${uid}-end`]

  const controlEl = ref<HTMLElement | null>(null)

  const testId = computed(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'slider'
  })

  const isRange = computed(() => Array.isArray(model.value))
  const isVertical = computed(() => props.orientation === 'vertical')
  const scale = computed(() => ({ min: props.min, max: props.max, step: props.step }))

  const values = computed<number[]>(() => {
    const current: SliderValue = model.value ?? 0
    return Array.isArray(current) ? [current[0], current[1]] : [current]
  })

  const inputAttrs = computed(() => inputAttrsOf(attrs))

  const fractionOf = (value: number) => fractionIn(scale.value, value)
  const fractions = computed(() => values.value.map(fractionOf))

  const fillStyle = computed(() => fillStyleOf(fractions.value, isRange.value, isVertical.value))
  const thumbStyle = (index: number) => thumbStyleOf(fractions.value[index] ?? 0, isVertical.value)

  const rootStyle = computed(() => attrs['style'] as StyleValue)

  const numberFormat = computed(() => new Intl.NumberFormat(intlLocale(locale.value)))
  const withUnit = (value: number) => `${numberFormat.value.format(value)}${props.unit}`

  const baseLabelledBy = computed(() => {
    if (props.ariaLabel) return nameId
    return attrText('aria-labelledby') || field?.labelId.value
  })

  const thumbs = computed(() =>
    values.value.map((value, index) => {
      const own = index === 0 ? props.startAriaLabel : props.endAriaLabel
      const single = !isRange.value
      const id = index === 0 ? controlId.value : controlId.value && `${controlId.value}-end`
      const labelledBy = single
        ? attrText('aria-labelledby')
        : own
          ? undefined
          : [baseLabelledBy.value, thumbNameIds[index]].filter(Boolean).join(' ')
      return {
        index,
        value,
        id,
        ariaLabel: single ? props.ariaLabel || undefined : own || undefined,
        labelledBy: labelledBy || undefined,
        valueText: props.unit ? withUnit(value) : undefined,
        bounds: boundsOf(index),
        style: thumbStyle(index)
      }
    })
  )

  const references = computed(() => referencesIn(scale.value, props.referenceValues))
  const tickMarks = computed(() =>
    tickMarksOf(scale.value, [...stepValuesOf(scale.value, props.ticks), ...references.value])
  )
  const referenceLabels = computed(() => referenceLabelsOf(scale.value, references.value, withUnit))

  const interactive = computed(() => !isDisabled.value && !props.readonly)

  function boundsOf(index: number): [number, number] {
    if (!isRange.value) return [props.min, props.max]
    const [start = props.min, end = props.max] = values.value
    return index === 0 ? [props.min, end] : [start, props.max]
  }

  const toModel = (value: SliderValue) => value as TValue

  function setThumb(index: number, value: number): TValue | null {
    const [low, high] = boundsOf(index)
    const next = Math.min(high, Math.max(low, snapTo(scale.value, value)))
    if (next === values.value[index]) return null
    let updated: SliderValue = next
    if (isRange.value) {
      const pair: SliderRange = [values.value[0] ?? props.min, values.value[1] ?? props.max]
      pair[index] = next
      updated = pair
    }
    const result = toModel(updated)
    model.value = result
    return result
  }

  function onKeydown(event: KeyboardEvent, index: number) {
    if (!NAVIGATION_KEYS.has(event.key) || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    if (!interactive.value) return
    const rtl = resolveDirection(controlEl.value) === 'rtl'
    const current = values.value[index] ?? props.min
    const target = keyTargetOf(event, current, boundsOf(index), props.step, rtl)
    if (target === undefined) return
    const next = setThumb(index, target)
    if (next !== null) emit('change', next)
  }

  let nativeCommit: TValue | null = null

  function onInput(event: Event, index: number) {
    const input = event.target
    if (!(input instanceof HTMLInputElement)) return
    if (interactive.value) nativeCommit = setThumb(index, input.valueAsNumber) ?? nativeCommit
    input.value = String(values.value[index])
  }

  function onChange(event: Event, index: number) {
    const input = event.target
    if (!(input instanceof HTMLInputElement)) return
    input.value = String(values.value[index])
    if (nativeCommit !== null) emit('change', nativeCommit)
    nativeCommit = null
  }

  const { dragging, onPointerdown, onPointermove, onPointerup } = useSliderPointer({
    controlEl,
    scale,
    values,
    vertical: isVertical,
    range: isRange,
    disabled: isDisabled,
    readonly: () => props.readonly,
    setThumb,
    commit: (value) => emit('change', value)
  })
</script>

<template>
  <div
    data-slot="slider"
    :data-testid="testId"
    :data-orientation="orientation"
    :data-range="isRange || null"
    :data-disabled="isDisabled || null"
    :data-readonly="readonly || null"
    :data-invalid="isInvalid || null"
    :style="rootStyle"
    :class="[ROOT_CLASS, attrs['class']]"
  >
    <div
      ref="controlEl"
      :data-testid="`${testId}__control`"
      :data-orientation="orientation"
      :class="CONTROL_CLASS"
      @pointerdown="onPointerdown"
      @mousedown.prevent
      @pointermove="onPointermove"
      @pointerup="onPointerup"
      @pointercancel="onPointerup"
      @lostpointercapture="onPointerup"
    >
      <div
        :data-testid="`${testId}__track`"
        :data-orientation="orientation"
        :class="TRACK_CLASS"
      >
        <div
          :data-testid="`${testId}__fill`"
          :data-orientation="orientation"
          :style="fillStyle"
          :class="FILL_CLASS"
        />
      </div>
      <span
        v-for="thumb in thumbs"
        :key="thumb.index"
        :data-testid="`${testId}__thumb`"
        :data-thumb-index="thumb.index"
        :data-orientation="orientation"
        :data-interactive="interactive || null"
        :data-dragging="dragging === thumb.index || null"
        :style="thumb.style"
        :class="THUMB_CLASS"
      >
        <input
          type="range"
          :value="thumb.value"
          :min="thumb.bounds[0]"
          :max="thumb.bounds[1]"
          :step="step"
          :disabled="isDisabled"
          :aria-label="thumb.ariaLabel"
          :aria-labelledby="thumb.labelledBy"
          :aria-valuetext="thumb.valueText"
          :aria-orientation="orientation === 'vertical' ? 'vertical' : undefined"
          :data-orientation="orientation"
          :aria-readonly="readonly || undefined"
          :aria-invalid="isInvalid || undefined"
          :data-testid="`${testId}__input`"
          v-bind="inputAttrs"
          :id="thumb.id"
          :aria-describedby="describedBy"
          :class="INPUT_CLASS"
          @input="onInput($event, thumb.index)"
          @change="onChange($event, thumb.index)"
          @keydown="onKeydown($event, thumb.index)"
        />
      </span>
    </div>
    <span
      v-if="isRange && ariaLabel"
      :id="nameId"
      hidden
      >{{ ariaLabel }}</span
    >
    <template v-if="isRange">
      <span
        v-for="(id, index) in thumbNameIds"
        :id="id"
        :key="id"
        hidden
        >{{ index === 0 ? t('slider.start') : t('slider.end') }}</span
      >
    </template>
    <div
      v-if="tickMarks.length"
      aria-hidden="true"
      :data-orientation="orientation"
      :class="MARKS_CLASS"
    >
      <div
        :data-orientation="orientation"
        :class="TICKS_CLASS"
      >
        <span
          v-for="mark in tickMarks"
          :key="mark.value"
          :data-testid="`${testId}__tick`"
          :data-orientation="orientation"
          :style="{ '--slider-mark': mark.fraction }"
          :class="TICK_CLASS"
        />
      </div>
      <div
        v-if="referenceLabels.length"
        :data-orientation="orientation"
        :class="REFERENCES_CLASS"
      >
        <span
          v-for="reference in referenceLabels"
          :key="reference.value"
          :data-testid="`${testId}__reference`"
          :data-align="reference.align"
          :data-orientation="orientation"
          :style="{ '--slider-mark': reference.fraction }"
          :class="REFERENCE_CLASS"
        >
          <bdi>{{ reference.label }}</bdi>
        </span>
      </div>
    </div>
  </div>
</template>
