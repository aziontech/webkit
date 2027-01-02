<script setup lang="ts">
  import { sampleGroups } from '../sample'
  import SettingsApiKey from '../settings-api-key.vue'
</script>

<template>
  <SettingsApiKey :groups="sampleGroups" />
</template>
