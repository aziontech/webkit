<script setup lang="ts">
  import { useShellDocsPage } from '../composables/use-shell-docs-page'
  import TopicPage from '../parts/topic-page.vue'

  useShellDocsPage('functions-overview')
</script>

<template>
  <TopicPage href="/docs/functions" />
</template>
