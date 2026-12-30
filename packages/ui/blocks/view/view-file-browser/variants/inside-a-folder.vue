<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleDestinations, sampleFolders, sampleStorageName } from '../sample'
  import ViewFileBrowser from '../view-file-browser.vue'

  const path = ref('20260622162046/')
  const entries = computed(() => sampleFolders[path.value] ?? [])

  const eventsHref = `/real-time-events?${new URLSearchParams({ bucket: sampleStorageName, period: '15m' })}`
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    :storage-name="sampleStorageName"
    :events-href="eventsHref"
    :entries="entries"
    :destinations="sampleDestinations"
  />
</template>
