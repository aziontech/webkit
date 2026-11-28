<script setup>
  import Timeline from '@aziontech/ui/timeline'
  import { ref } from 'vue'

  const events = [
    { id: '1', title: 'Status changed to Solved', actor: 'Sam Lee', time: '2026-11-21T15:30:00Z' },
    { id: '2', title: 'Ticket opened', actor: 'Acme Inc.', time: '2026-11-21T09:12:00Z' }
  ]
  const failed = ref(true)
</script>

<template>
  <Timeline
    aria-label="Ticket activity"
    :error="
      failed ? 'The activity service did not answer. Check your connection and try again.' : ''
    "
    @retry="failed = false"
  >
    <Timeline.Item
      v-for="event in events"
      :key="event.id"
      :title="event.title"
      :actor="event.actor"
      :time="event.time"
    />
  </Timeline>
</template>
