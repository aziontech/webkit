<script setup lang="ts">
  import { computed, useId } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'

  defineOptions({ name: 'ChartPlaceholder' })

  /** Shape of the gray ghost drawn behind the label, the shape of the content that is missing. */
  export type ChartPlaceholderShape =
    | 'line'
    | 'bar'
    | 'list'
    | 'donut'
    | 'gauge'
    | 'grid'
    | 'strip'
    | 'map'
  /** Why there is nothing to draw. */
  export type ChartPlaceholderType = 'empty' | 'error'

  interface Props {
    /** Shape of the ghost. */
    shape: ChartPlaceholderShape
    /** Why there is nothing to draw: empty is neutral, error is danger. */
    type: ChartPlaceholderType
    /** First line: the reason in a few words. */
    title: string
    /** Second line: the error message, or what to do next. */
    description?: string
    /** Shows the built-in Try again button on an error. */
    retryable?: boolean
    /** Test id of the component, the prefix of the inner ids. */
    testId: string
  }

  const props = withDefaults(defineProps<Props>(), { description: '', retryable: false })

  const emit = defineEmits<{
    /** The Try again button was pressed. */
    retry: [event: MouseEvent]
  }>()

  defineSlots<{
    /** Replaces the content of the label card; the ghost stays behind it. */
    default(): unknown
    /** Actions under the label, such as Clear filters or a setup link. */
    actions(): unknown
  }>()

  const { t } = useTranslate({ chart: en.chart })
  const patternId = `${useId()}-placeholder`

  const failed = computed(() => props.type === 'error')
  const cardId = computed(() => `${props.testId}__${failed.value ? 'error' : 'empty'}`)
  const BARS = [38, 62, 46, 78, 54, 88, 66, 72]
  const LIST = [92, 74, 58, 41, 27]
  const WAVE =
    'M0 72 C8 64 14 66 20 68 S32 56 40 58 S54 50 60 54 S74 42 80 46 S94 36 100 38 L100 100 L0 100 Z'
  const ROOT_CLASS =
    'relative flex h-full min-h-0 w-full flex-1 items-center justify-center overflow-hidden ' +
    'data-[round]:flex-col data-[round]:gap-(--spacing-xs) data-[round]:py-(--spacing-sm)'
  const CARD_CLASS =
    'relative m-(--spacing-sm) flex max-w-(--container-xs) flex-col items-center gap-(--spacing-2xs) in-data-[round]:my-0 ' +
    'rounded-(--shape-card) bg-(--bg-surface) px-(--spacing-sm) py-(--spacing-xs) text-center'
  const round = computed(() => props.shape === 'donut' || props.shape === 'gauge')
  const STRIP = Array.from({ length: 30 }, (_, index) => index)
</script>

<template>
  <div
    :data-type="type"
    :data-shape="shape"
    :data-round="round || null"
    :data-testid="`${testId}__placeholder`"
    :class="ROOT_CLASS"
  >
    <svg
      v-if="shape === 'line'"
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      class="absolute inset-0 size-full fill-(--chart-series-other) opacity-40 rtl:-scale-x-100"
    >
      <path :d="WAVE" />
    </svg>
    <svg
      v-else-if="shape === 'bar'"
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      class="absolute inset-0 size-full fill-(--chart-series-other) opacity-40 rtl:-scale-x-100"
    >
      <rect
        v-for="(height, index) in BARS"
        :key="index"
        :x="index * 12.5 + 2"
        :y="100 - height * 0.8"
        width="8.5"
        :height="height * 0.8"
      />
    </svg>
    <svg
      v-else-if="shape === 'list'"
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      class="absolute inset-0 size-full fill-(--chart-series-other) opacity-40 rtl:-scale-x-100"
    >
      <rect
        v-for="(width, index) in LIST"
        :key="index"
        x="0"
        :y="index * 20 + 4"
        :width="width"
        height="12"
      />
    </svg>
    <svg
      v-else-if="round"
      aria-hidden="true"
      :data-testid="`${testId}__placeholder-ghost`"
      :viewBox="shape === 'donut' ? '0 0 100 100' : '0 0 100 56'"
      class="relative min-h-0 w-full max-h-40 grow basis-0 fill-none stroke-(--chart-series-other) opacity-40"
    >
      <circle
        v-if="shape === 'donut'"
        cx="50"
        cy="50"
        r="38"
        stroke-width="14"
      />
      <path
        v-else
        d="M10 50 A40 40 0 0 1 90 50"
        stroke-width="12"
      />
    </svg>
    <svg
      v-else-if="shape === 'strip'"
      aria-hidden="true"
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      class="absolute inset-0 size-full fill-(--chart-series-other) opacity-40"
    >
      <rect
        v-for="index in STRIP"
        :key="index"
        :x="index * 4"
        y="0"
        width="3"
        height="10"
      />
    </svg>
    <svg
      v-else-if="shape === 'grid'"
      aria-hidden="true"
      class="absolute inset-0 size-full fill-(--chart-series-other) opacity-40"
    >
      <defs>
        <pattern
          :id="`${patternId}-cells`"
          width="13"
          height="13"
          patternUnits="userSpaceOnUse"
        >
          <rect
            width="11"
            height="11"
            rx="2"
          />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        :fill="`url(#${patternId}-cells)`"
      />
    </svg>
    <svg
      v-else
      aria-hidden="true"
      class="absolute inset-0 size-full fill-(--chart-series-other) opacity-40"
    >
      <defs>
        <pattern
          :id="`${patternId}-dots`"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <circle
            cx="6"
            cy="6"
            r="2"
          />
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        :fill="`url(#${patternId}-dots)`"
      />
    </svg>

    <div
      :role="failed && !Boolean($slots['default']) ? 'alert' : undefined"
      :data-testid="Boolean($slots['default']) ? `${testId}__placeholder-card` : cardId"
      :class="CARD_CLASS"
    >
      <slot>
        <p
          :data-testid="`${cardId}__title`"
          class="m-0 flex items-center gap-(--spacing-2xs) text-label-md text-(--text-default) data-[failed]:text-(--text-danger)"
          :data-failed="failed || null"
        >
          <i
            v-if="failed"
            aria-hidden="true"
            class="az az-circle-alert text-(--danger-mark)"
          />
          {{ title }}
        </p>
        <p
          v-if="description"
          :data-testid="`${cardId}__description`"
          class="m-0 text-body-sm text-(--text-muted)"
        >
          {{ description }}
        </p>
        <div
          v-if="(failed && retryable) || $slots['actions']"
          :data-testid="`${cardId}__actions`"
          class="mt-(--spacing-2xs) flex flex-wrap items-center justify-center gap-(--spacing-xs)"
        >
          <Button
            v-if="failed && retryable"
            :label="t('chart.retry')"
            variant="secondary"
            size="small"
            icon="az az-refresh"
            :data-testid="`${testId}__retry`"
            @click="emit('retry', $event)"
          />
          <slot name="actions" />
        </div>
      </slot>
    </div>
  </div>
</template>
