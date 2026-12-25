<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Timeline from '@aziontech/ui/timeline'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './detail-ticket.ticket-copy'
  import { activityDays } from './detail-ticket.ticket-fields'
  import type { DetailTicketActivity } from './detail-ticket.vue'

  export interface TicketActivityProps {
    /** The ticket's activity, newest first. */
    activity: DetailTicketActivity[]
    /** The ticket is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketActivityProps>(), {
    loading: false,
    labels: () => ({})
  })

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const days = computed(() => activityDays(props.activity))
</script>

<template>
  <Card :title="copy.activityTitle">
    <Timeline
      size="small"
      time-format="relative"
      :aria-label="copy.activityLabel"
      :heading-level="3"
      :loading="loading"
    >
      <Timeline.Group
        v-for="day in days"
        :key="day.label"
        :label="day.label"
      >
        <Timeline.Item
          v-for="entry in day.items"
          :key="entry.id"
          :title="entry.title"
          :actor="entry.actor"
          :time="entry.time"
          :severity="entry.severity"
          :icon="entry.icon"
        />
      </Timeline.Group>
    </Timeline>
  </Card>
</template>
