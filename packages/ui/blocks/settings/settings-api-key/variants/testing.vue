<script setup lang="ts">
  import { sampleGroups, sampleSavedKeys } from '../sample'
  import SettingsApiKey from '../settings-api-key.vue'

  const savedKeys = sampleSavedKeys.map((entry) =>
    entry.provider === 'datadog' ? { ...entry, status: 'running' as const } : entry
  )
</script>

<template>
  <SettingsApiKey
    :groups="sampleGroups"
    :saved-keys="savedKeys"
  />
</template>
