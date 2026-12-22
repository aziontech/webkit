<script setup lang="ts">
  import { useShellDocsPage } from './shell-docs.use-shell-docs-page'
  import TopicPage from './shell-docs-topic-page.vue'

  useShellDocsPage('functions-overview')
</script>

<template>
  <TopicPage href="/docs/functions" />
</template>
