<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import Timeline, { type TimelineItemSeverity } from '@aziontech/ui/timeline'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, onMounted, ref } from 'vue'

  import { CUSTOMER_COPY, type CustomerCopy } from './detail-customer.customer-copy'
  import type { DetailCustomerEvent, DetailCustomerEventType } from './detail-customer.vue'

  export interface CustomerActivityTabProps {
    /** The account activity, newest first. */
    activity: DetailCustomerEvent[]
    /** The customer's name, for the list's accessible name. */
    name?: string
    /** Placeholder items stand in for the activity. */
    loading?: boolean
    /** A fixed reference time; while set, the day headings read in UTC. */
    now?: string | number | Date
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomerCopy>
  }

  const props = withDefaults(defineProps<CustomerActivityTabProps>(), {
    name: '',
    loading: false,
    now: undefined,
    labels: () => ({})
  })

  const copy = computed<CustomerCopy>(() => ({ ...CUSTOMER_COPY, ...props.labels }))

  const markers: Record<DetailCustomerEventType, { icon: string; severity: TimelineItemSeverity }> =
    {
      joined: { icon: 'az az-user-plus', severity: 'info' },
      created: { icon: 'az az-ticket', severity: 'neutral' },
      replied: { icon: 'az az-reply', severity: 'neutral' },
      rated: { icon: 'az az-star', severity: 'warning' },
      merged: { icon: 'az az-git-merge', severity: 'info' },
      solved: { icon: 'az az-circle-check', severity: 'success' }
    }

  const { formatDate } = useLocale()
  const mounted = ref(false)
  onMounted(() => (mounted.value = true))
  const zone = computed(() => (props.now === undefined && mounted.value ? undefined : 'UTC'))

  const days = computed(() => {
    const groups: { label: string; events: DetailCustomerEvent[] }[] = []
    for (const event of props.activity) {
      const label = formatDate(event.at, { dateStyle: 'long', timeZone: zone.value })
      const last = groups.at(-1)
      if (last?.label === label) last.events.push(event)
      else groups.push({ label, events: [event] })
    }
    return groups
  })
</script>

<template>
  <EmptyState
    :heading-level="3"
    v-if="!loading && !activity.length"
    size="small"
    icon="az az-history"
    :title="copy.activityEmptyTitle"
    :description="copy.activityEmptyDescription"
  />
  <Timeline
    v-else
    :loading="loading"
    time-format="relative"
    :aria-label="copy.activityOf(name)"
  >
    <Timeline.Group
      v-for="day in days"
      :key="day.label"
      :label="day.label"
    >
      <Timeline.Item
        v-for="event in day.events"
        :key="event.id"
        :title="event.title"
        :description="event.description"
        :actor="event.actor"
        :time="event.at"
        :icon="markers[event.type].icon"
        :severity="markers[event.type].severity"
      />
    </Timeline.Group>
  </Timeline>
</template>
