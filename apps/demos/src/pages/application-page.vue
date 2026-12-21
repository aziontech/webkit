<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'

  import { findApplication } from '../lib/products'
  import ApplicationTabsPage from './application-tabs-page.vue'
  import NotFoundPage from './not-found-page.vue'

  const route = useRoute()
  const application = computed(() => findApplication(route.params.id))
</script>

<template>
  <ApplicationTabsPage
    v-if="application"
    :key="application.id"
    :application="application"
  />
  <NotFoundPage v-else />
</template>
