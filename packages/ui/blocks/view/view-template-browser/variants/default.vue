<script setup lang="ts">
  import StarterReadme from '../parts/starter-readme.vue'
  import { sampleTemplates } from '../sample'
  import ViewTemplateBrowser from '../view-template-browser.vue'
</script>

<template>
  <ViewTemplateBrowser :templates="sampleTemplates">
    <template #readme><StarterReadme /></template>
  </ViewTemplateBrowser>
</template>
