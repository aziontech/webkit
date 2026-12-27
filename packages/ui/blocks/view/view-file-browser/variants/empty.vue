<script setup lang="ts">
  import { sampleStorageName } from '../sample'
  import ViewFileBrowser from '../view-file-browser.vue'
</script>

<template>
  <ViewFileBrowser
    path="20260622162046/assets/"
    :storage-name="sampleStorageName"
    :entries="[]"
  />
</template>
