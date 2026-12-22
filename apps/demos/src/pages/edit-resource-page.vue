<script setup lang="ts">
  import { useRoute } from 'vue-router'

  import EditResourceSettingsPage from './edit-resource-settings-page.vue'

  const route = useRoute()
</script>

<template>
  <EditResourceSettingsPage :key="`${String(route.name)}/${String(route.params.id)}`" />
</template>
