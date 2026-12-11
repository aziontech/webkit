<script setup lang="ts">
  import { ref } from 'vue'

  import {
    sampleCategories,
    sampleEvents,
    sampleFields,
    sampleNow
  } from '../blocks/view-events-explorer.sample'
  import ViewEventsExplorer from '../blocks/view-events-explorer.vue'

  const loading = ref(false)

  const refresh = () => {
    if (loading.value) return
    loading.value = true
    setTimeout(() => {
      loading.value = false
    }, 600)
  }
</script>

<template>
  <ViewEventsExplorer
    :events="sampleEvents"
    :fields="sampleFields"
    :categories="sampleCategories"
    :now="sampleNow"
    :loading="loading"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
