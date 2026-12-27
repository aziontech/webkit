<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleTopics } from '../../blocks/shell-docs.sample'
  import ShellDocsTopicPage from '../../blocks/shell-docs-topic-page.vue'
  import { findDocsTopic } from '../../lib/docs'

  const route = useRoute()

  const href = computed(() => findDocsTopic(route.params.page ?? '')?.href)
</script>

<template>
  <ShellDocsTopicPage
    :href="href"
    :topics="sampleTopics"
  />
</template>
