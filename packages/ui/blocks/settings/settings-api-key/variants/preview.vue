<script setup lang="ts">
  import { sampleGroups, sampleSavedKeys } from '../sample'
  import SettingsApiKey from '../settings-api-key.vue'
</script>

<template>
  <SettingsApiKey
    :groups="sampleGroups"
    :saved-keys="sampleSavedKeys"
  />
</template>
