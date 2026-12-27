<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleDestinations, sampleFolders, sampleStorageName } from '../sample'
  import ViewFileBrowser from '../view-file-browser.vue'

  const path = ref('20260622162046/')
  const entries = computed(() => sampleFolders[path.value] ?? [])
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    :storage-name="sampleStorageName"
    :entries="entries"
    :destinations="sampleDestinations"
    :selected-keys="['index.html', '404.html']"
    movable
    default-move-open
  />
</template>
