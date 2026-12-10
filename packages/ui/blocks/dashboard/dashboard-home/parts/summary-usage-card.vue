<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import { sampleSummaryUsage } from '../sample'

  export interface SummaryUsageCardProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryUsageCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))

  const monthlyUsage = sampleSummaryUsage
</script>

<template>
  <Card :title="copy.monthlyUsage">
    <template #default>
      <dl class="flex flex-col gap-(--spacing-sm)">
        <div
          v-for="usage in monthlyUsage"
          :key="usage.id"
          class="flex items-center justify-between gap-(--spacing-md)"
        >
          <dt class="min-w-0 truncate text-body-sm text-(--text-muted)">
            {{ usage.label }}
          </dt>
          <dd class="m-0 shrink-0 text-label-sm tabular-nums text-(--text-default)">
            {{ usage.value }}
          </dd>
        </div>
      </dl>
    </template>
    <template #footer>
      <Link
        :label="copy.viewAllUsage"
        size="medium"
        href="/usage"
      />
    </template>
  </Card>
</template>
