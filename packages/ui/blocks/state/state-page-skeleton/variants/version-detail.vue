<script setup lang="ts">
  import VersionWire from '../parts/version-wire.vue'
</script>

<template>
  <div
    data-block="state/state-page-skeleton"
    role="status"
    aria-live="polite"
    aria-busy="true"
    class="layout-column-form layout-boundary-inline flex min-w-0 flex-col py-(--layout-section-gap)"
  >
    <span class="sr-only">Loading version.</span>

    <VersionWire />
  </div>
</template>
