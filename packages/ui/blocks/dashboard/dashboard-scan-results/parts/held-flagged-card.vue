<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Link from '@aziontech/ui/link'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import type { ScanResultsSummary } from '../dashboard-scan-results.vue'
  import { SCAN_RESULTS_COPY, type ScanResultsCopy } from '../scan-results-copy'

  export interface HeldFlaggedCardProps {
    /** The summary figures; null holds the skeleton. */
    summary: ScanResultsSummary | null
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error: string
    /** Writes a count. */
    formatCount: (value: number) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ScanResultsCopy>
  }

  const props = withDefaults(defineProps<HeldFlaggedCardProps>(), { labels: () => ({}) })

  const copy = computed<ScanResultsCopy>(() => ({ ...SCAN_RESULTS_COPY, ...props.labels }))
</script>

<template>
  <div class="lg:col-span-4">
    <Card :title="copy.heldFlagged">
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
              {{ copy.heldSentence(formatCount(summary.held), formatCount(summary.heldLast24h)) }}
            </p>
            <Link
              :label="copy.heldLink"
              href="#held"
              size="small"
            />
          </div>
          <div class="flex flex-col items-start gap-(--spacing-2xs)">
            <p class="text-pretty text-body-sm text-(--text-default)">
              {{
                copy.alertsSentence(
                  formatCount(summary.alertsOpen),
                  formatCount(summary.alertsTotal)
                )
              }}
            </p>
            <Link
              :label="copy.alertsLink"
              href="#alerts"
              size="small"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
