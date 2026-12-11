<script setup lang="ts">
  import UsageGauge from './shell-console-usage-gauge.vue'

  defineProps<{
    /** What is metered. */
    label: string
    /** The amount used, as shown. */
    used: string
    /** The amount the plan includes, as shown. */
    included: string
    /** Share of the limit used, from 0 to 100. */
    percent: number
    /** Whether the limit is close to full. */
    near: boolean
  }>()
</script>

<template>
  <li
    :data-near="near ? '' : undefined"
    data-testid="sidebar-limits__item"
    class="flex min-w-0 items-center gap-(--spacing-xs) py-(--spacing-2xs)"
  >
    <UsageGauge
      :value="percent"
      :near="near"
    />
    <span class="min-w-0 flex-1 truncate text-label-sm text-(--text-default)">{{ label }}</span>
    <span class="shrink-0 text-label-sm whitespace-nowrap text-(--text-default) tabular-nums">
      {{ used
      }}<span
        class="px-(--spacing-2xs) text-(--text-muted)"
        aria-hidden="true"
        >/</span
      ><span class="sr-only"> of </span>{{ included }}
    </span>
    <span class="sr-only">, {{ percent }}% used{{ near ? ', near the limit' : '' }}</span>
  </li>
</template>
