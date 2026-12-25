<script setup lang="ts">
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { onMounted } from 'vue'

  import OnboardingWire from '../parts/onboarding-wire.vue'

  const { announce } = useAnnouncer()
  onMounted(() => announce('Loading Home.'))
</script>

<template>
  <div
    data-block="state/state-page-skeleton"
    aria-busy="true"
    class="layout-column layout-boundary relative flex min-h-full flex-col"
  >
    <p class="sr-only">Loading Home.</p>
    <OnboardingWire />
  </div>
</template>
