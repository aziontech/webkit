<script setup lang="ts">
  import { sampleStorageName } from '../sample'
  import ViewFileBrowser from '../view-file-browser.vue'
</script>

<template>
  <ViewFileBrowser
    :storage-name="sampleStorageName"
    error="Could not load the files in this folder. Check your connection and retry."
  />
</template>
