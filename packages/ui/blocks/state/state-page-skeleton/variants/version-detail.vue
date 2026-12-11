<script setup lang="ts">
  import VersionWire from '../parts/version-wire.vue'
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    aria-busy="true"
    class="layout-column-form layout-boundary flex min-w-0 flex-col"
  >
    <span class="sr-only">Loading version.</span>

    <VersionWire />
  </div>
</template>
