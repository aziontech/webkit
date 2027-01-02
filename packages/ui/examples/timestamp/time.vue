<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import Timestamp from '@aziontech/ui/timestamp'

  const NOW = Date.UTC(2026, 10, 14, 12, 10)
  const events = [
    { id: 'e1', label: 'Deployment started', at: '2026-11-14T12:04:31Z' },
    { id: 'e2', label: 'Deployment finished', at: '2026-11-14T12:07:02Z' }
  ]
</script>

<template>
  <ConfigProvider
    :now="NOW"
    time-zone="America/New_York"
  >
    <section class="flex flex-col gap-(--spacing-xs) text-body-sm text-(--text-default)">
      <h3 class="text-label-sm text-(--text-muted)">November 14, 2026</h3>
      <ul class="flex flex-col gap-(--spacing-xs)">
        <li
          v-for="event in events"
          :key="event.id"
          class="flex flex-wrap items-baseline gap-(--spacing-sm)"
        >
          <Timestamp
            :value="event.at"
            format="time"
          />
          <span>{{ event.label }}</span>
        </li>
      </ul>
    </section>
  </ConfigProvider>
</template>
