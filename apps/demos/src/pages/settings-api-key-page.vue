<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useRoute } from 'vue-router'

  import { sampleGroups } from '../blocks/settings-api-key.sample'
  import SettingsApiKey, {
    type SettingsApiKeySaveValue,
    type SettingsApiKeyStatus
  } from '../blocks/settings-api-key.vue'
  import { providerKeys } from '../lib/account'
  import { useMockSave } from '../lib/mock-request'

  const route = useRoute()
  const queryProvider = () => (typeof route.query.provider === 'string' ? route.query.provider : '')
  const editingKey = ref(queryProvider())
  watch(queryProvider, (next) => {
    if (next) editingKey.value = next
  })
  const saving = ref(false)

  const setStatus = (provider: string, status: SettingsApiKeyStatus) => {
    providerKeys.value = providerKeys.value.map((entry) =>
      entry.provider === provider ? { ...entry, status } : entry
    )
  }

  const runTest = (provider: string) => {
    setStatus(provider, 'running')
    setTimeout(() => setStatus(provider, 'success'), 1100)
  }

  const onSave = (_event: Event, value: SettingsApiKeySaveValue) => {
    saving.value = true
    setTimeout(() => {
      providerKeys.value = [
        ...providerKeys.value.filter((entry) => entry.provider !== value.provider),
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

  const { loading: deleting, run: runDelete } = useMockSave()

  const onRemove = (_event: MouseEvent, provider: string) =>
    runDelete(() => {
      providerKeys.value = providerKeys.value.filter((entry) => entry.provider !== provider)
    })
</script>

<template>
  <SettingsApiKey
    v-model:editing-key="editingKey"
    title="Credentials"
    :groups="sampleGroups"
    :saved-keys="providerKeys"
    :loading="saving"
    :deleting="deleting"
    @save="onSave"
    @test="onTest"
    @remove="onRemove"
  />
</template>
