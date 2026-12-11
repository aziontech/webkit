<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import ResourceDetailApplication from '../blocks/resource-detail-application.vue'
  import { findApplication } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const application = computed(() => findApplication(route.params.id))
</script>

<template>
  <ResourceDetailApplication v-if="application" />
  <NotFoundPage v-else />
</template>
