<script setup lang="ts">
  import { computed, useAttrs, useId } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { formatCompact } from '../lib/format'
  import { isFiniteNumber, thresholdToken } from '../lib/series'
  import type { ChartThreshold } from '../lib/types'

  defineOptions({ name: 'Meter', inheritAttrs: false })

  export type MeterSize = 'small' | 'medium' | 'large'

  export type { ChartThreshold, ChartThresholdSeverity } from '../lib/types'

  export interface MeterProps {
    /** The reading, on the scale of `min` to `max`. A value past `max` fills the track and keeps its real text. */
    value?: number
    /** Start of the range. */
    min?: number
    /** End of the range: the limit, quota or target. */
    max?: number
    /** Visible name of the reading, shown above the bar with the value; it also names the meter. */
    label?: string
    /** Supporting line under the bar: what the limit is, or what happens when it is reached. */
    description?: string
    /** Bands from low to high; the fill takes the color of the band the value falls in. */
    thresholds?: ChartThreshold[]
    /** Formats the reading and the limit, for example as bytes. */
    formatValue?: (value: number) => string
    /** Bar height: 4, 8 or 12 pixels. */
    size?: MeterSize
  }

  const props = withDefaults(defineProps<MeterProps>(), {
    value: 0,
    min: 0,
    max: 100,
    label: '',
    description: '',
    thresholds: () => [],
    formatValue: formatCompact,
    size: 'medium'
  })

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ meter: en.meter })
  const id = useId()
  const labelId = `${id}-label`
  const descriptionId = `${id}-description`

  const stringAttr = (name: string): string | undefined => {
    const value = attrs[name]
    return typeof value === 'string' ? value : undefined
  }

  const testId = computed(() => stringAttr('data-testid') ?? 'meter')

  const reading = computed(() => (isFiniteNumber(props.value) ? props.value : props.min))
  const span = computed(() => (props.max > props.min ? props.max - props.min : 1))
  const percent = computed(() =>
    Math.min(100, Math.max(0, ((reading.value - props.min) / span.value) * 100))
  )
  const now = computed(() => Math.min(props.max, Math.max(props.min, reading.value)))
  const over = computed(() => reading.value > props.max)

  const band = computed(() => {
    let current: ChartThreshold | null = null
    const bands = [...props.thresholds]
      .filter((entry) => isFiniteNumber(entry.value))
      .sort((a, b) => a.value - b.value)
    for (const entry of bands) if (reading.value >= entry.value) current = entry
    return current
  })

  const format = (value: number): string =>
    props.formatValue === formatCompact
      ? formatCompact(value, locale.value)
      : props.formatValue(value)

  const valueText = computed(() =>
    t('meter.valueOf', { value: format(reading.value), max: format(props.max) })
  )
  const spokenText = computed(() =>
    band.value?.label
      ? t('meter.valueWithStatus', { value: valueText.value, status: band.value.label })
      : valueText.value
  )

  const accessibleName = computed(() =>
    props.label || attrs['aria-labelledby']
      ? undefined
      : (stringAttr('aria-label') ?? t('meter.label'))
  )
  const labelledBy = computed(() => (props.label ? labelId : stringAttr('aria-labelledby')))

  const rootAttrs = computed(() => {
    const rest = { ...attrs }
    delete rest['aria-label']
    delete rest['aria-labelledby']
    delete rest['data-testid']
    return rest
  })
</script>

<template>
  <div
    data-slot="meter"
    v-bind="rootAttrs"
    :data-testid="testId"
    :data-size="size"
    :data-severity="band ? band.severity : null"
    :data-over="over || null"
    class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)"
  >
    <div
      v-if="label"
      class="flex min-w-0 items-baseline justify-between gap-(--spacing-sm)"
    >
      <span
        :id="labelId"
        class="min-w-0 truncate text-label-sm text-(--text-default)"
        >{{ label }}</span
      >
      <span
        aria-hidden="true"
        :data-testid="`${testId}__value`"
        class="shrink-0 text-body-sm text-(--text-muted) tabular-nums data-[over]:text-(--text-danger)"
        :data-over="over || null"
        ><bdi>{{ valueText }}</bdi></span
      >
    </div>
    <div
      role="meter"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="now"
      :aria-valuetext="spokenText"
      :aria-label="accessibleName"
      :aria-labelledby="labelledBy"
      :aria-describedby="description ? descriptionId : undefined"
      :data-testid="`${testId}__track`"
      :data-size="size"
      class="relative block w-full overflow-hidden rounded-(--shape-flat) bg-(--bg-placeholder) data-[size=small]:h-1 data-[size=medium]:h-2 data-[size=large]:h-3"
    >
      <div
        :data-testid="`${testId}__fill`"
        class="absolute inset-y-0 start-0 rounded-[inherit]"
        :style="{
          width: `${percent}%`,
          backgroundColor: band ? thresholdToken(band.severity) : 'var(--chart-series-1)'
        }"
      />
    </div>
    <p
      v-if="description"
      :id="descriptionId"
      class="text-body-sm text-(--text-muted)"
    >
      {{ description }}
    </p>
  </div>
</template>
