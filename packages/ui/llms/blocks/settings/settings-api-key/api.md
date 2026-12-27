# SettingsApiKey API (`settings/settings-api-key`)

> The sections of [SettingsApiKey](../settings-api-key.md) this page holds in full: Data.

## Data

The block takes the provider sections, the saved keys' masked tails and the save state through props and emits what the reader asked for; it never holds a saved key, stores nothing and calls no provider. `SettingsApiKeyProvider`, `SettingsApiKeyGroup`, `SettingsApiKeySavedKey`, `SettingsApiKeyStatus`, `SettingsApiKeyAction`, `SettingsApiKeySaveValue` and `SettingsApiKeyProps` are exported from `settings-api-key.vue`; `sample.ts` holds the sections and saved keys the preview passes, and the page never imports it: with no `groups` it says No integrations to connect, and with no `savedKeys` every row offers Add key.

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | Heading shown in the page header. Defaults to `Integration keys`. |
| `description` | `string` | One-sentence purpose under the heading. Override per surface (for example, GitHub integration or AI model providers). |
| `groups` | `SettingsApiKeyGroup[]` | The sections (`key`, `title`, `description`) and their providers (`value` is the provider id, `label` its name, `description`, `icon` its colour logo). |
| `savedKeys` | `SettingsApiKeySavedKey[]` | One entry per provider with a saved key: masked tail, `addedAt`, and the last test's `status`; `[]` is empty. |
| `loading` | `boolean` | A save is in flight: the key drawer locks and its submit button spins. |
| `error` | `string` | Why the save failed, shown in the key drawer's `Alert`. |
| `loadError` | `ResourceErrorInput` | Why the keys did not load: 403 the permission state, 404 not found, anything else an `Alert` with Try again. |
| `labels` | `SettingsApiKeyLabels` | Copy that replaces the English defaults from `api-key-copy.ts`, key by key. |
| `storageNote` | `string` | Where keys are kept, under the key field. Match it to the app's actual storage (server-side encrypted store or browser-only storage). |

| Model | Type | What it does |
| --- | --- | --- |
| `v-model:editingKey` | `string` | The provider id whose key drawer is open; empty closes it. |
| `v-model:apiKey` | `string` | The key the reader is typing; starts empty, never the saved key, and clears once the save lands. |

| Event | Payload | When |
| --- | --- | --- |
| `save` | `(event, { provider, key })` | Save key or Replace key with a key typed; the key leaves the block here. |
| `test` | `(event, provider)` | Test key in a row's menu; set the entry's `status` to `running`, then result. |
| `remove` | `(event, provider)` | Remove key, after the confirmation. |
| `retry` | `(event)` | Try again in the load failure `Alert`; load the keys again. |

To go live with a platform integration store, bind `groups`, `savedKeys` and the handlers to your API:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import {
    deleteIntegrationKey,
    integrationGroups,
    loadIntegrationKeys,
    saveIntegrationKey,
    testIntegrationKey
  } from '@/api'
  import SettingsApiKey, {
    type SettingsApiKeySavedKey,
    type SettingsApiKeySaveValue
  } from './settings-api-key.vue'

  const savedKeys = ref<SettingsApiKeySavedKey[]>(await loadIntegrationKeys())
  const saving = ref(false)
  const error = ref('')

  const setStatus = (provider: string, patch: Partial<SettingsApiKeySavedKey>) => {
    savedKeys.value = savedKeys.value.map((entry) =>
      entry.provider === provider ? { ...entry, ...patch } : entry
    )
  }

  const test = async (_event: Event, provider: string) => {
    setStatus(provider, { status: 'running' })
    try {
      await testIntegrationKey(provider)
      setStatus(provider, { status: 'success' })
    } catch {
      setStatus(provider, { status: 'error' })
    }
  }

  const save = async (event: Event, value: SettingsApiKeySaveValue) => {
    saving.value = true
    error.value = ''
    try {
      const saved = await saveIntegrationKey(value.provider, value.key)
      savedKeys.value = [
        ...savedKeys.value.filter((entry) => entry.provider !== value.provider),
        { provider: value.provider, masked: saved.masked, addedAt: saved.addedAt, status: 'pending' }
      ]
      saving.value = false
      await test(event, value.provider)
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : 'The key could not be stored.'
      saving.value = false
    }
  }

  const remove = async (_event: MouseEvent, provider: string) => {
    await deleteIntegrationKey(provider)
    savedKeys.value = savedKeys.value.filter((entry) => entry.provider !== provider)
  }
</script>

<template>
  <SettingsApiKey
    :groups="integrationGroups"
    :saved-keys="savedKeys"
    :loading="saving"
    :error="error"
    @save="save"
    @test="test"
    @remove="remove"
  />
</template>
```

For browser-only AI bring-your-own-key (BYOK) with TanStack AI, wire the same events to `defineByok()` / `useByok(byok)` (`byok.update`, `byok.unlock`, `byok.clear`), await `byok.ready()` before rendering so the rows do not flash Add key, pass `title="Model provider keys"` and one group of model providers, and set `storage-note="Saved in this browser only and sent with your own requests to the provider."`. For a single-integration screen such as GitHub settings, pass one group with one provider and a tailored `title` and `description`. Then delete `sample.ts`; the page never imports it.
