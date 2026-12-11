<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import { application as sampleApplication } from '../blocks/resource-detail.sample'
  import ResourceDetailApplication from '../blocks/resource-detail-application.vue'
  import { findApplication } from '../lib/products'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const found = computed(() => findApplication(route.params.id))
  const application = computed(() =>
    found.value
      ? {
          name: found.value.name,
          host: found.value.domain,
          deployment: sampleApplication.deployment,
          version: sampleApplication.version
        }
      : undefined
  )
</script>

<template>
  <ResourceDetailApplication
    v-if="found && application"
    :key="found.id"
    :application="application"
  />
  <NotFoundPage v-else />
</template>
