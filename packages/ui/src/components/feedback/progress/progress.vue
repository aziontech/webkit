<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import type { Severity } from '../../../utils/severity'

  export type ProgressVariant = 'rounded' | 'flat'
  export type ProgressSize = 'tiny' | 'small' | 'medium' | 'large'
  /** Status colour of the fill: the shared severity scale. */
  export type ProgressSeverity = Severity

  defineOptions({
    name: 'Progress',
    inheritAttrs: false
  })

  export interface ProgressProps {
    /** Current progress, relative to `max`. */
    value?: number
    /** Upper bound; percentage = `value / max * 100`. */
    max?: number
    /** Track and fill corner-radius variant. */
    variant?: ProgressVariant
    /** Bar height token. */
    size?: ProgressSize
    /** Loading state; animates a sliding segment and ignores `value`. */
    indeterminate?: boolean
    /** Status colour of the fill; unset keeps the brand fill. */
    severity?: ProgressSeverity
  }

  const props = withDefaults(defineProps<ProgressProps>(), {
    value: 0,
    max: 100,
    variant: 'flat',
    size: 'medium',
    indeterminate: false,
    severity: undefined
  })

  const attrs = useAttrs()

  const { t } = useTranslate({ progress: en.progress })

  const accessibleName = computed(
    () =>
      (attrs['aria-label'] as string | undefined) ??
      (attrs['aria-labelledby'] ? undefined : t('progress.label'))
  )

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'progress')

  const top = computed(() => Math.max(0, props.max) || 0)
  const current = computed(() => Math.min(top.value, Math.max(0, props.value)) || 0)
  const percent = computed(() => (current.value ? (current.value / top.value) * 100 : 0))

  const ROOT_CLASS =
    'relative block w-full overflow-hidden bg-(--bg-placeholder) ' +
    'data-[size=tiny]:h-1 data-[size=small]:h-2 data-[size=medium]:h-3 data-[size=large]:h-4 ' +
    'data-[variant=rounded]:rounded-(--shape-control) data-[variant=flat]:rounded-(--shape-flat)'

  const INDICATOR_CLASS =
    'absolute inset-0 rounded-[inherit] [--progress-fill-color:var(--primary)] not-data-[indeterminate]:bg-(--progress-fill-color) ' +
    'transition-transform duration-moderate-02 ease-productive-entrance ' +
    'not-data-[indeterminate]:translate-x-(--progress-fill-offset) rtl:not-data-[indeterminate]:translate-x-[calc(-1*var(--progress-fill-offset))] ' +
    'motion-reduce:transition-none motion-reduce:animate-none ' +
    'data-[severity=neutral]:[--progress-fill-color:var(--text-muted)] data-[severity=info]:[--progress-fill-color:var(--info-mark)] ' +
    'data-[severity=success]:[--progress-fill-color:var(--success-mark)] ' +
    'data-[severity=warning]:[--progress-fill-color:var(--warning-mark)] data-[severity=danger]:[--progress-fill-color:var(--danger-mark)] ' +
    'data-[indeterminate]:before:absolute data-[indeterminate]:before:inset-y-0 ' +
    "data-[indeterminate]:before:rounded-[inherit] data-[indeterminate]:before:bg-(--progress-fill-color) data-[indeterminate]:before:content-[''] " +
    'data-[indeterminate]:before:animate-progress-indeterminate ' +
    'motion-reduce:data-[indeterminate]:before:animate-none motion-reduce:before:inset-x-1/3 ' +
    'data-[indeterminate]:after:absolute data-[indeterminate]:after:inset-y-0 data-[indeterminate]:after:rounded-[inherit] data-[indeterminate]:after:bg-(--progress-fill-color) ' +
    "data-[indeterminate]:after:content-[''] data-[indeterminate]:after:animate-progress-indeterminate-short " +
    'motion-reduce:data-[indeterminate]:after:animate-none motion-reduce:after:hidden'
</script>

<template>
  <div
    data-slot="progress"
    v-bind="$attrs"
    role="progressbar"
    :aria-label="accessibleName"
    :data-testid="testId"
    :data-variant="variant"
    :data-size="size"
    :data-severity="severity"
    :data-indeterminate="indeterminate || null"
    :aria-valuemin="indeterminate ? undefined : 0"
    :aria-valuemax="indeterminate ? undefined : top"
    :aria-valuenow="indeterminate ? undefined : current"
    :aria-busy="indeterminate || undefined"
    :class="ROOT_CLASS"
  >
    <div
      :data-severity="severity"
      :data-indeterminate="indeterminate || null"
      :style="indeterminate ? undefined : { '--progress-fill-offset': percent - 100 + '%' }"
      :class="INDICATOR_CLASS"
    />
  </div>
</template>
