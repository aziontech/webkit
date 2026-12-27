<script setup lang="ts">
  import UploadPage from '../parts/upload-page.vue'
  import { sampleAccount, sampleUploadedFiles, sampleUploadedProject } from '../sample'
</script>

<template>
  <UploadPage
    :template="sampleUploadedProject"
    :files="sampleUploadedFiles"
    :account="sampleAccount"
  />
</template>
