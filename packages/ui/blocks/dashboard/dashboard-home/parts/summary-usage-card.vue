<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { HOME_COPY, type HomeCopy } from '../home-copy'
  import type { SummaryUsage } from '../summary-types'

  export interface SummaryUsageCardProps {
    /** The usage figures of the month, each a label and a formatted value. */
    usage: SummaryUsage[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HomeCopy>
  }

  const props = withDefaults(defineProps<SummaryUsageCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<HomeCopy>(() => ({ ...HOME_COPY, ...props.labels }))
</script>

<template>
  <Card :title="copy.monthlyUsage">
    <template #default>
      <dl class="flex flex-col gap-(--spacing-sm)">
        <div
          v-for="item in usage"
          :key="item.id"
          class="flex items-center justify-between gap-(--spacing-md)"
        >
          <dt class="min-w-0 truncate text-body-sm text-(--text-muted)">
            {{ item.label }}
          </dt>
          <dd class="m-0 shrink-0 text-label-sm tabular-nums text-(--text-default)">
            <bdi>{{ item.value }}</bdi>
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
