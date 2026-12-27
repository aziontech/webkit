<script setup lang="ts">
  import { sampleStorageName } from '../sample'
  import ViewFileBrowser from '../view-file-browser.vue'
</script>

<template>
  <ViewFileBrowser
    :storage-name="sampleStorageName"
    loading
  />
</template>
