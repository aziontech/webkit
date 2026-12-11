<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'

  import { sampleSavedKeys } from '../blocks/settings-api-key.sample'
  import SettingsApiKey, {
    type SettingsApiKeySavedKey,
    type SettingsApiKeySaveValue,
    type SettingsApiKeyStatus
  } from '../blocks/settings-api-key.vue'

  const savedKeys = ref<SettingsApiKeySavedKey[]>(sampleSavedKeys.map((entry) => ({ ...entry })))
  const saving = ref(false)
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const later = (run: () => void, delay: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, delay)
    timers.add(timer)
  }

  const setStatus = (provider: string, status: SettingsApiKeyStatus) => {
    savedKeys.value = savedKeys.value.map((entry) =>
      entry.provider === provider ? { ...entry, status } : entry
    )
  }

  const runTest = (provider: string) => {
    setStatus(provider, 'running')
    later(() => setStatus(provider, 'success'), 1100)
  }

  const onSave = (_event: Event, value: SettingsApiKeySaveValue) => {
    saving.value = true
    later(() => {
      savedKeys.value = [
        ...savedKeys.value.filter((entry) => entry.provider !== value.provider),
        {
          provider: value.provider,
          masked: `••••${value.key.slice(-4)}`,
          addedAt: new Date().toISOString(),
          status: 'pending'
        }
      ]
      saving.value = false
      runTest(value.provider)
    }, 700)
  }

  const onTest = (_event: MouseEvent | KeyboardEvent, provider: string) => runTest(provider)

  const onRemove = (_event: MouseEvent, provider: string) => {
    savedKeys.value = savedKeys.value.filter((entry) => entry.provider !== provider)
  }

  onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <SettingsApiKey
    :saved-keys="savedKeys"
    :loading="saving"
    @save="onSave"
    @test="onTest"
    @remove="onRemove"
  />
</template>
