<script setup lang="ts">
  import OnboardingWire from '../parts/onboarding-wire.vue'
</script>

<template>
  <div
    data-block="state/state-page-skeleton"
    aria-busy="true"
    class="layout-column layout-boundary relative flex min-h-full flex-col"
  >
    <p
      role="status"
      aria-live="polite"
      class="sr-only"
    >
      Loading Home.
    </p>
    <OnboardingWire />
  </div>
</template>
