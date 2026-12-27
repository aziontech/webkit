<script setup lang="ts">
  import { useShellDocsPage } from '../composables/use-shell-docs-page'
  import TopicPage from '../parts/topic-page.vue'
  import { sampleTopics } from '../sample'

  useShellDocsPage('functions-overview')
</script>

<template>
  <TopicPage
    href="/docs/functions"
    :topics="sampleTopics"
  />
</template>
