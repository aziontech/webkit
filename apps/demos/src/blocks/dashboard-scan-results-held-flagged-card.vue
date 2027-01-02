<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { SCAN_RESULTS_COPY, type ScanResultsCopy } from './dashboard-scan-results.scan-results-copy'
  import type { ScanResultsSummary } from './dashboard-scan-results.vue'

  export interface HeldFlaggedCardProps {
    /** The summary figures; left out, each count reads as a dash. */
    summary?: ScanResultsSummary
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load; the card shows a quiet band in place of its content, and the page alert carries the message. */
    error: string
    /** Writes a count. */
    formatCount: (value: number) => string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ScanResultsCopy>
  }

  const props = withDefaults(defineProps<HeldFlaggedCardProps>(), {
    summary: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    'view-held': [event: MouseEvent]
    'view-alerts': [event: MouseEvent]
  }>()

  const copy = computed<ScanResultsCopy>(() => ({ ...SCAN_RESULTS_COPY, ...props.labels }))

  const count = (key: keyof ScanResultsSummary) =>
    props.summary ? props.formatCount(props.summary[key]) : '–'
</script>

<template>
  <div class="flex min-w-0 flex-col @min-[64rem]/dashboard:col-span-4">
    <Card
      :title="copy.heldFlagged"
      class="flex-1"
    >
      <template #default>
        <div
          v-if="error"
          data-slot="unavailable-band"
          aria-hidden="true"
          class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
        />
        <div
          v-else-if="loading"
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
              {{ copy.heldSentence(count('held'), count('heldLast24h')) }}
            </p>
            <Button
              variant="link"
              :label="copy.heldLink"
              @click="(event: MouseEvent) => emit('view-held', event)"
            />
          </div>
          <div class="flex flex-col items-start gap-(--spacing-2xs)">
            <p class="text-pretty text-body-sm text-(--text-default)">
              {{ copy.alertsSentence(count('alertsOpen'), count('alertsTotal')) }}
            </p>
            <Button
              variant="link"
              :label="copy.alertsLink"
              @click="(event: MouseEvent) => emit('view-alerts', event)"
            />
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
