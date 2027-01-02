<script setup lang="ts">
  import { sampleGeneralSettings } from '../sample'
  import SettingsGeneral from '../settings-general.vue'
</script>

<template>
  <SettingsGeneral
    :settings="sampleGeneralSettings"
    :default-draft="{ timezone: 'America/New_York' }"
    save-error="The request didn't reach the server. Your changes are kept."
  />
</template>
