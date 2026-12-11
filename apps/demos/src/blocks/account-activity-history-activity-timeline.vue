<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import EmptyState from '@aziontech/ui/empty-state'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Timeline from '@aziontech/ui/timeline'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
  import { computed, onMounted, ref, watch } from 'vue'

  import { categoryIconOf } from './account-activity-history.category-icons'
  import type { ActivityHistoryEvent } from './account-activity-history.vue'

  export interface ActivityTimelineProps {
    /** The events that match the period and the filter. */
    events: ActivityHistoryEvent[]
    /** A request is in flight; the timeline shows its loading items. */
    loading: boolean
    /** How many events show before Load more. */
    pageSize?: number
  }

  const props = withDefaults(defineProps<ActivityTimelineProps>(), { pageSize: 20 })

  const emit = defineEmits<{
    clear: [event: MouseEvent]
  }>()

  const { formatDate } = useLocale()
  const mounted = ref(false)
  onMounted(() => (mounted.value = true))
  const zone = computed(() => (mounted.value ? undefined : 'UTC'))

  const limit = ref(props.pageSize)
  watch(
    () => props.events,
    () => (limit.value = props.pageSize)
  )

  const newestFirst = computed(() =>
    [...props.events].sort((a, b) => b.at.getTime() - a.at.getTime())
  )
  const shown = computed(() => newestFirst.value.slice(0, limit.value))
  const moreRows = computed(() => limit.value < newestFirst.value.length)

  const days = computed(() => {
    const groups: { label: string; events: ActivityHistoryEvent[] }[] = []
    for (const event of shown.value) {
      const label = formatDate(event.at, { dateStyle: 'long', timeZone: zone.value })
      const last = groups.at(-1)
      if (last?.label === label) last.events.push(event)
      else groups.push({ label, events: [event] })
    }
    return groups
  })

  const loadMore = () => (limit.value += props.pageSize)

  defineExpose({
    /** Downloads the matching events as a CSV file. */
    exportCsv: () =>
      downloadCsv(
        'activity-history.csv',
        toCsv({
          columns: [
            { id: 'event', header: 'Event' },
            { id: 'category', header: 'Category' },
            { id: 'user', header: 'User' },
            { id: 'ip', header: 'IP address' },
            { id: 'date', header: 'Date' }
          ],
          rows: newestFirst.value.map((event) => ({ ...event, date: event.at.toISOString() }))
        })
      )
  })
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <EmptyState
      v-if="!loading && !events.length"
      size="small"
      class="flex-1"
      icon="az az-search"
      title="No matching events"
      description="No event in this period matches these filters."
    >
      <template #actions>
        <Button
          label="Clear filters"
          variant="outline"
          size="small"
          @click="emit('clear', $event)"
        />
      </template>
    </EmptyState>
    <ScrollArea
      v-else
      fade
      aria-label="Activity history"
      class="min-h-0 flex-1"
    >
      <div class="flex flex-col gap-(--spacing-md) pe-(--spacing-sm) pb-(--spacing-md)">
        <Timeline
          size="small"
          time-format="local"
          aria-label="Activity history"
          :heading-level="3"
          :loading="loading"
        >
          <Timeline.Group
            v-for="day in days"
            :key="day.label"
            :label="day.label"
          >
            <Timeline.Item
              v-for="event in day.events"
              :key="event.id"
              :title="event.event"
              :actor="event.user"
              :time="event.at"
              :icon="categoryIconOf(event.category)"
            >
              <div
                class="flex min-w-0 flex-wrap items-center gap-x-(--spacing-sm) gap-y-(--spacing-2xs)"
              >
                <span class="text-body-xs text-(--text-muted)">{{ event.category }}</span>
                <span class="flex min-w-0 items-center gap-(--spacing-2xs)">
                  <span
                    class="min-w-0 truncate text-body-xs text-(--text-muted) tabular-nums"
                    dir="ltr"
                    >{{ event.ip }}</span
                  >
                  <CopyButton
                    variant="ghost"
                    :value="event.ip"
                    aria-label="Copy IP address"
                    size="small"
                  />
                </span>
              </div>
            </Timeline.Item>
          </Timeline.Group>
        </Timeline>
        <div
          v-if="moreRows && !loading"
          class="flex justify-center"
        >
          <Button
            label="Load more"
            variant="outline"
            size="small"
            @click="loadMore"
          />
        </div>
      </div>
    </ScrollArea>
  </div>
</template>
