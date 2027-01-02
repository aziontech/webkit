<script setup lang="ts">
  import { sampleTemplates } from '../sample'
  import ViewTemplateBrowser from '../view-template-browser.vue'
</script>

<template>
  <ViewTemplateBrowser
    :templates="sampleTemplates"
    default-text="kubernetes"
  />
</template>
