<script setup lang="ts">
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { onMounted } from 'vue'

  import VersionWire from '../parts/version-wire.vue'

  const { announce } = useAnnouncer()
  onMounted(() => announce('Loading version.'))
</script>

<template>
  <div
    data-block="state/state-page-skeleton"
    aria-busy="true"
    class="layout-column-form layout-boundary flex min-w-0 flex-col"
  >
    <span class="sr-only">Loading version.</span>

    <VersionWire />
  </div>
</template>
