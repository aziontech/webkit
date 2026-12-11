<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleSavedKeys } from '../blocks/settings-api-key.sample'
  import SettingsApiKey, {
    type SettingsApiKeySavedKey,
    type SettingsApiKeySaveValue,
    type SettingsApiKeyStatus
  } from '../blocks/settings-api-key.vue'

  const route = useRoute()
  const queryProvider = () => (typeof route.query.provider === 'string' ? route.query.provider : '')
  const provider = ref(queryProvider())
  const savedKeys = ref<SettingsApiKeySavedKey[]>(sampleSavedKeys.map((key) => ({ ...key })))
  const status = ref<SettingsApiKeyStatus>('pending')
  const saving = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  watch(queryProvider, (next) => {
    if (next) provider.value = next
  })

  watch(provider, () => {
    status.value = 'pending'
  })

  const onSave = (_event: Event, value: SettingsApiKeySaveValue) => {
    saving.value = true
    timer = setTimeout(() => {
      savedKeys.value = [
        ...savedKeys.value.filter((item) => item.provider !== value.provider),
        { provider: value.provider, masked: `••••${value.key.slice(-4)}` }
      ]
      saving.value = false
    }, 600)
  }

  const onTest = () => {
    status.value = 'running'
    clearTimeout(timer)
    timer = setTimeout(() => {
      status.value = 'success'
    }, 900)
  }

  const onRemove = (_event: MouseEvent, removed: string) => {
    savedKeys.value = savedKeys.value.filter((item) => item.provider !== removed)
    status.value = 'pending'
  }
</script>

<template>
  <SettingsApiKey
    v-model:provider="provider"
    title="Credentials"
    :saved-keys="savedKeys"
    :status="status"
    :loading="saving"
    @save="onSave"
    @test="onTest"
    @remove="onRemove"
  />
</template>
