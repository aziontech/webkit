<script setup>
  import Timeline from '@aziontech/ui/timeline'

  const events = []
</script>

<template>
  <Timeline
    aria-label="Ticket activity"
    empty-title="No activity on this ticket yet"
    empty-description="Status changes, assignments and comments show up here."
  >
    <Timeline.Item
      v-for="event in events"
      :key="event.id"
      :title="event.title"
      :time="event.time"
    />
  </Timeline>
</template>
