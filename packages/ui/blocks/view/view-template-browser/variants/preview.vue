<script setup lang="ts">
  import StarterReadme from '../parts/starter-readme.vue'
  import { sampleTemplates } from '../sample'
  import ViewTemplateBrowser from '../view-template-browser.vue'
</script>

<template>
  <ViewTemplateBrowser
    :templates="sampleTemplates"
    default-preview="next-starter"
  >
    <template #readme><StarterReadme /></template>
  </ViewTemplateBrowser>
</template>
