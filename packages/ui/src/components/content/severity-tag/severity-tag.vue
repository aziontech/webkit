<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'

  defineOptions({ name: 'SeverityTag', inheritAttrs: false })

  /** The findings scale (critical to info), ordered from most to least severe; distinct from the shared status `Severity` scale. */
  export type SeverityTagSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info'

  /** Size token. */
  export type SeverityTagSize = 'small' | 'medium'

  export interface SeverityTagProps {
    /** Severity level; sets how many glyph bars fill, their colour and the default label. */
    severity?: SeverityTagSeverity
    /** Text of the tag. Empty uses the locale catalog (`Critical`, `High`, `Medium`, `Low`, `Info`). */
    label?: string
    /** Size token; `medium` is 24px tall, `small` is 20px. */
    size?: SeverityTagSize
  }

  const props = withDefaults(defineProps<SeverityTagProps>(), {
    severity: 'info',
    label: '',
    size: 'medium'
  })

  defineSlots<{
    /** Replaces the label text. */
    default(): unknown
  }>()

  const attrs = useAttrs()

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'severity-tag'
  )

  const { t } = useTranslate({ severityTag: en.severityTag })

  const displayLabel = computed<string>(() => props.label || t(`severityTag.${props.severity}`))

  const ROOT_CLASS =
    'group inline-flex items-center whitespace-nowrap h-6 ' +
    'data-[size=small]:h-5 ' +
    'px-(--spacing-xs) ' +
    'data-[size=small]:px-(--spacing-2xs) ' +
    'gap-(--spacing-xs) ' +
    'data-[size=small]:gap-(--spacing-2xs) ' +
    'rounded-(--shape-control) border border-(length:--border-width-default) border-(--border-default) bg-(--bg-canvas) text-(--text-default) text-label-sm'

  const FIRST_BAR_CLASS =
    'block w-0.5 h-1 rounded-[1px] bg-(--border-default) ' +
    'group-data-[severity=critical]:bg-(--severity-critical) group-data-[severity=high]:bg-(--severity-high) group-data-[severity=medium]:bg-(--severity-medium) ' +
    'group-data-[severity=low]:bg-(--severity-low)'

  const SECOND_BAR_CLASS =
    'block w-0.5 h-1.5 rounded-[1px] bg-(--border-default) ' +
    'group-data-[severity=critical]:bg-(--severity-critical) group-data-[severity=high]:bg-(--severity-high) group-data-[severity=medium]:bg-(--severity-medium)'
</script>

<template>
  <span
    data-slot="severity-tag"
    v-bind="$attrs"
    :data-testid="testId"
    :data-severity="severity"
    :data-size="size"
    :class="[ROOT_CLASS, attrs.class]"
  >
    <span
      aria-hidden="true"
      :data-testid="`${testId}__glyph`"
      class="inline-flex shrink-0 items-end gap-0.5"
    >
      <span :class="FIRST_BAR_CLASS" />
      <span :class="SECOND_BAR_CLASS" />
      <span
        class="block w-0.5 h-2 rounded-[1px] bg-(--border-default) group-data-[severity=critical]:bg-(--severity-critical) group-data-[severity=high]:bg-(--severity-high)"
      />
      <span
        class="block w-0.5 h-2.5 rounded-[1px] bg-(--border-default) group-data-[severity=critical]:bg-(--severity-critical)"
      />
    </span>
    <span :data-testid="`${testId}__label`">
      <slot>{{ displayLabel }}</slot>
    </span>
  </span>
</template>
