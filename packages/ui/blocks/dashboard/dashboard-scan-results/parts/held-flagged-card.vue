<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'

  import type { ScanResultsSummary } from '../dashboard-scan-results.vue'

  export interface HeldFlaggedCardProps {
    /** The summary figures; null holds the skeleton. */
    summary: ScanResultsSummary | null
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load; shows a danger alert with Retry. */
    error: string
    /** Writes a count. */
    formatCount: (value: number) => string
  }

  defineProps<HeldFlaggedCardProps>()

  const emit = defineEmits<{
    'view-held': [event: MouseEvent]
    'view-alerts': [event: MouseEvent]
  }>()
</script>

<template>
  <div class="lg:col-span-4">
    <Card title="Held and flagged">
      <template #default>
        <div
          v-if="error"
          data-slot="unavailable-band"
          aria-hidden="true"
          class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
        />
        <div
          v-else-if="loading || !summary"
          aria-busy="true"
          class="flex flex-col gap-(--spacing-sm)"
        >
          <Skeleton
            v-for="width in ['90%', '30%', '80%', '40%']"
            :key="width"
            :width="width"
            height="1rem"
          />
        </div>
        <div
          v-else
          class="flex flex-col gap-(--spacing-md)"
        >
          <div class="flex flex-col items-start gap-(--spacing-2xs)">
            <p class="text-pretty text-body-sm text-(--text-default)">
              {{ formatCount(summary.held) }} deliveries held for a verdict now,
              {{ formatCount(summary.heldLast24h) }} in the last 24 hours.
            </p>
            <Button
              variant="link"
              label="Held deliveries"
              @click="(event: MouseEvent) => emit('view-held', event)"
            />
          </div>
          <div class="flex flex-col items-start gap-(--spacing-2xs)">
            <p class="text-pretty text-body-sm text-(--text-default)">
              {{ formatCount(summary.alertsOpen) }} open alerts of
              {{ formatCount(summary.alertsTotal) }} for items delivered before they were flagged.
            </p>
            <Button
              variant="link"
              label="Early delivery alerts"
              @click="(event: MouseEvent) => emit('view-alerts', event)"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
