<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleApplications } from '../sample'
  import ViewCard, { type CardViewApplication } from '../view-card.vue'

  const applications = ref<CardViewApplication[]>(sampleApplications)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: CardViewApplication[]) => {
    const ids = new Set(removed.map((application) => application.id))
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      applications.value = applications.value.filter((application) => !ids.has(application.id))
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))

  const eventsHref = (application: { name: string }) =>
    `/real-time-events?${new URLSearchParams({ application: application.name, period: '15m' })}`
</script>

<template>
  <ViewCard
    :applications="applications"
    :events-href="eventsHref"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
