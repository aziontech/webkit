<script setup lang="ts">
  export interface SummaryFactProps {
    /** The muted label over the value. */
    label?: string
    /** The utilities the value row adds, such as its gap. */
    valueClass?: string
    /** The muted text shown when no value is given, such as None. */
    empty?: string
  }

  withDefaults(defineProps<SummaryFactProps>(), {
    label: '',
    valueClass: 'gap-(--spacing-xs)',
    empty: ''
  })

  defineSlots<{
    default?(): unknown
    label?(): unknown
  }>()
</script>

<template>
  <div
    class="flex max-w-full min-w-[calc((100%-var(--spacing-lg))/2)] flex-col sm:min-w-0 gap-(--spacing-2xs)"
  >
    <dt class="min-w-0 text-label-sm text-(--text-muted)">
      <slot name="label">{{ label }}</slot>
    </dt>
    <dd
      class="m-0 flex min-h-(--height-control-sm) min-w-0 items-center wrap-anywhere"
      :class="valueClass"
    >
      <slot>
        <span class="text-body-sm text-(--text-muted)">{{ empty }}</span>
      </slot>
    </dd>
  </div>
</template>
