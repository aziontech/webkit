<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import ListState from '@aziontech/ui/list-state'
  import ScrollArea from '@aziontech/ui/scroll-area'
  import Timeline from '@aziontech/ui/timeline'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { downloadCsv, toCsv } from '@aziontech/ui/utils/csv'
  import { computed, onMounted, ref, watch } from 'vue'

  import { ACTIVITY_HISTORY_COPY, type ActivityHistoryCopy } from './account-activity-history.activity-history-copy'
  import { categoryIconOf } from './account-activity-history.category-icons'
  import type { ActivityHistoryEvent } from './account-activity-history.vue'

  export interface ActivityTimelineProps {
    /** The events that match the period and the filter. */
    events: ActivityHistoryEvent[]
    /** A request is in flight; the timeline shows its loading items. */
    loading: boolean
    /** How many events show before Load more. */
    pageSize?: number
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ActivityHistoryCopy>
  }

  const props = withDefaults(defineProps<ActivityTimelineProps>(), {
    pageSize: 20,
    labels: () => ({})
  })

  const emit = defineEmits<{
    clear: [event: MouseEvent]
  }>()

  const copy = computed<ActivityHistoryCopy>(() => ({ ...ACTIVITY_HISTORY_COPY, ...props.labels }))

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
            { id: 'event', header: copy.value.event },
            { id: 'category', header: copy.value.category },
            { id: 'user', header: copy.value.user },
            { id: 'ip', header: copy.value.ip },
            { id: 'date', header: copy.value.date }
          ],
          rows: newestFirst.value.map((event) => ({ ...event, date: event.at.toISOString() }))
        })
      )
  })
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <ScrollArea
      v-if="loading || events.length"
      fade
      :aria-label="copy.tableAriaLabel"
      class="min-h-0 flex-1"
    >
      <div class="flex flex-col gap-(--spacing-md) pe-(--spacing-sm) pb-(--spacing-md)">
        <Timeline
          size="small"
          time-format="local"
          :aria-label="copy.tableAriaLabel"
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
                    :aria-label="copy.copyIp"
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
            :label="copy.loadMore"
            variant="outline"
            size="small"
            @click="loadMore"
          />
        </div>
      </div>
    </ScrollArea>
    <ListState
      v-else
      size="medium"
      class="flex-1"
      :count="events.length"
      filtered
      :no-match="copy.noMatchTitle"
      :no-match-description="copy.noMatchDescription"
    >
      <template #no-match-actions>
        <Button
          :label="copy.clearFilters"
          variant="outline"
          size="small"
          @click="emit('clear', $event)"
        />
      </template>
    </ListState>
  </div>
</template>
