<script setup lang="ts">
  import SettingsApiKey from '../settings-api-key.vue'
</script>

<template>
  <SettingsApiKey :load-error="{ status: 403, detail: 'Forbidden' }" />
</template>
