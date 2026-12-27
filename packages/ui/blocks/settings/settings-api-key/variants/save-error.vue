<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleGroups, sampleSavedKeys } from '../sample'
  import SettingsApiKey from '../settings-api-key.vue'

  const editingKey = ref('anthropic')
  const apiKey = ref('acme-replacement-key')
</script>

<template>
  <SettingsApiKey
    v-model:editing-key="editingKey"
    v-model:api-key="apiKey"
    :groups="sampleGroups"
    :saved-keys="sampleSavedKeys"
    error="The key could not be stored. Check your connection or permissions and try again."
  />
</template>
