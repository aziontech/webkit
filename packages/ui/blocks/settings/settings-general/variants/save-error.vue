<script setup lang="ts">
  import SettingsGeneral from '../settings-general.vue'
</script>

<template>
  <SettingsGeneral
    :default-draft="{ timezone: 'America/New_York' }"
    save-error="The request didn't reach the server. Your changes are kept."
  />
</template>
