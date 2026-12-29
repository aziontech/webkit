<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleGroups, sampleSavedKeys } from '../sample'
  import SettingsApiKey, { type SettingsApiKeySavedKey } from '../settings-api-key.vue'

  const savedKeys = ref<SettingsApiKeySavedKey[]>(sampleSavedKeys)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onRemove = (_event: Event, provider: string) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      savedKeys.value = savedKeys.value.filter((entry) => entry.provider !== provider)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <SettingsApiKey
    :groups="sampleGroups"
    :saved-keys="savedKeys"
    :deleting="deleting"
    @remove="onRemove"
  />
</template>
