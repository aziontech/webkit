<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardHome, { type HomeDashboardDomainAvailability } from '../dashboard-home.vue'
  import { sampleRegisteredDomains, sampleUserName } from '../sample'

  const availability = ref<HomeDashboardDomainAvailability>()

  const checkDomain = (_event: Event, name: string) => {
    availability.value = { name, registered: sampleRegisteredDomains.includes(name) }
  }
</script>

<template>
  <DashboardHome
    :user-name="sampleUserName"
    :workloads="[]"
    :applications="[]"
    :domains="[]"
    :recents="[]"
    :domain-availability="availability"
    @check-domain="checkDomain"
  />
</template>
