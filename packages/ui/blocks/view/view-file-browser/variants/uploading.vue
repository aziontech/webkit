<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleFolders, sampleStorageName, sampleTransfers } from '../sample'
  import ViewFileBrowser from '../view-file-browser.vue'

  const path = ref('')
  const entries = computed(() => sampleFolders[path.value] ?? [])
</script>

<template>
  <ViewFileBrowser
    v-model:path="path"
    :storage-name="sampleStorageName"
    :entries="entries"
    :transfers="sampleTransfers"
  />
</template>
