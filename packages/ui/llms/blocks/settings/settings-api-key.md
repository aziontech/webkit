# SettingsApiKey (`settings/settings-api-key`)

> Integration API key management: the reader picks an external provider or integration (such as GitHub, an AI model provider, or an observability service) in a `Select`, pastes a key in a masked `PasswordInput` (never prefilled, cleared once saved) and saves or replaces it; a status row shows whether a key is saved (only its masked tail) and the result of Test connection, a failure shows in an `Alert`, and Remove key asks in a `ConfirmDialog`. The block stores nothing: it emits save, test and remove for the app's key store (a backend integration store or TanStack AI's `useByok`). Built from `PageHeader`, `Subheader`, `Card`, `Item`, `SettingsRow`, `Select`, `PasswordInput`, `FieldError`, `StatusIndicator`, `Alert`, `Button` and `ConfirmDialog`. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/settings/settings-api-key/settings-api-key.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-api-key")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), `FieldError`, [Item](../../components/item.md), [PageHeader](../../components/page-header.md), [PasswordInput](../../components/password-input.md), [Select](../../components/select.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md)
- Skills: `azion-ui-form`, `azion-ui-states`, `azion-ui-errors`

## Asked as

integration api key; provider api key; external api key; github integration key; github api key; connect third party integration; bring your own key; byok; model provider api key; test api key; chave de api de integração; chave de api do github; usar minha própria chave de api; chave de api do provedor; clave de api de integración; usar mi propia clave de api

The place a reader connects an external service or platform integration with an API key — such as GitHub, an AI model provider (bring your own key), an observability tool, or any future third-party integration. They pick a provider, paste the key once, check that it works, and can replace or remove it later. The key is never shown again after it is saved; only its masked tail says which key is in place. The block stores nothing and calls no provider: it emits `save`, `test` and `remove`, and the app's key store does the work (a backend integration store, or TanStack AI's `useByok` for browser-held model keys). It is a page body for `ConsoleLayout`, rendered in the layout's default slot; the same body fits a settings tab.

## When to use

- Any part of the platform that connects to an external service with a user-supplied API key or token: GitHub integration, AI model providers (BYOK), observability or alerting providers (Datadog, Slack), deployment services, or future third-party integrations.
- One key per provider, picked from a short list of supported integrations (or a single-item list for a dedicated integration settings page).
- A settings page or tab where the reader saves, replaces, tests and removes that key.

## When not to use

- Creating or revoking the platform's own access tokens for scripts and tools: use `account/account-personal-tokens`.
- A secret a resource needs at run time (an environment variable): use `edit/edit-variables`.
- Picking the model for one AI conversation: use the model picker in `ai/ai-chat`.
- General settings that are not about external provider keys: use `settings/settings-form`.

## Building blocks

### A. Page heading — `PageHeader` (required)

A `PageHeader` at `size="small"` opens the form column (`layout-column-form`) with the page name (`title`) and one sentence of purpose (`description`). Its `title-id` names the `form` through `aria-labelledby`. No actions in the heading.

### B. Key card — `Subheader`, `Card`, `Item`, `SettingsRow`, `Select`, `PasswordInput`, `FieldError`, `StatusIndicator` (required)

A `Subheader` at `size="small"` (an `h2`) over a flush `Card :padded="false"` whose `Item.List` holds three `SettingsRow`s; their controls stack under the copy below the row's `md` container. Provider is a large full-width `Select` of the integrations or services the app supports. API key is a large full-width `PasswordInput` in the code face (`monospace`) with its reveal toggle and `autocomplete="off"`; it has no placeholder until a key is saved, then `Replace ••••3f9a` (the saved tail first, so it shows on a phone too), so the empty field reads as kept, not missing; it starts empty, is never filled from the saved key, and clears once the saved key's masked tail changes (the app confirmed the save). Its row description is the storage note, tied to the field with `aria-describedby`; the field's own `dir="auto"` keeps a pasted key in order in right-to-left. Submitting an empty field emits nothing: the field turns `invalid`, a `FieldError` under it says `Enter an API key.` (tied through `aria-describedby`) and focus moves to the field; typing clears the error. Status is a row whose `StatusIndicator`, starting on the controls' column, says what is in place for the picked provider (No key saved, Saved, Testing, Connected, Connection failed) next to the masked tail in the code face (in a `bdi` with `dir="ltr"`, so its dots and characters keep their order in right-to-left), inside a `role="status"` region so a test result is announced.

### C. Actions — `Button` (required)

The card footer carries Remove key (outline) at the inline start (`me-auto`), and Test connection (outline) and Save key (primary) at the end, all medium. Once a key is saved for the picked provider the submit reads `Replace key` and is outline while the field is empty, turning primary when a new key is typed, so a saved screen never looks unsaved and a replacement is named before it happens. The footer wraps: in a narrow card Remove key takes its own row and nothing scrolls sideways at 320 px. Save key is never pre-disabled: with an empty field it shows the field error instead of saving. It spins while `loading`, keeping focus; while saving, the Provider Select and the API key field lock, and Test connection and Remove key lock too. Test connection and Remove key show only when a key is saved for the picked provider. While a test runs, Test connection spins and Remove key and the Provider Select lock; Replace key stays available for a replacement key.

### D. Failure — `Alert` (Error only)

`error` with `status="error"` is a failed test: a danger `Alert` under the card says `The key didn't work.` with the provider's message and Enter a new key, which moves focus to the API key field: a refused key is fixed by replacing it, and Test connection in the card footer stays the retry for a timeout. `error` with any other status is a failed save: the same `Alert` says `The key wasn't saved.` with the message and no action, since the typed key stays in the field and Save key or Replace key is the retry.

### E. Remove confirmation — `ConfirmDialog` (required)

Remove key opens a `variant="danger"` `ConfirmDialog` that names the provider and says what stops working; Remove key confirms and emits `remove`, Cancel returns focus to the button. Once the app has removed the key (its entry leaves `savedKeys`), focus moves to the API key field, since Remove key is gone.

## Data

The block takes the providers, the saved keys' masked tails and the request states through props and emits what the reader asked for; it never holds a saved key, stores nothing and calls no provider. `SettingsApiKeyProvider`, `SettingsApiKeySavedKey`, `SettingsApiKeySaveValue`, `SettingsApiKeyStatus` and `SettingsApiKeyProps` are exported from `settings-api-key.vue`; `sample.ts` holds the providers and the saved key the page renders when `providers` and `savedKeys` are left out (`props.savedKeys ?? sampleSavedKeys`: `loading` and `error` here are a save or a test, not a load, so they do not empty the list).

| Prop          | Type                       | What it does                                                                                                                                   |
| ------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`                   | Heading shown in the page header. Defaults to `Integration keys`.                                                                              |
| `description` | `string`                   | One-sentence purpose under the heading. Override per surface (for example, GitHub integration or AI model providers).                          |
| `providers`   | `SettingsApiKeyProvider[]` | The integrations or services the reader can connect with a key (`value` is the provider id, `label` its name).                                 |
| `savedKeys`   | `SettingsApiKeySavedKey[]` | One entry per provider that has a saved key, with its masked tail; `[]` is the empty state.                                                    |
| `status`      | `SettingsApiKeyStatus`     | The test of the picked provider's key: `pending` (not tested), `running`, `success` or `error`; reset it to `pending` when `provider` changes. |
| `loading`     | `boolean`                  | The save is in flight: the Provider Select, the API key field, Test connection and Remove key lock and the submit button spins.                |
| `error`       | `string`                   | Why the test (with `status="error"`) or else the save failed, shown in the danger `Alert`.                                                     |
| `storageNote` | `string`                   | Where the key is kept, under the API key field. Match it to the app's actual storage (server-side encrypted store or browser-only storage).    |

| Model              | Type     | What it does                                                                                                          |
| ------------------ | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `v-model:provider` | `string` | The picked provider id; empty picks the first provider in the list.                                                   |
| `v-model:apiKey`   | `string` | The key the reader is typing; starts empty, never the saved key, and clears once the saved key's masked tail changes. |

| Event    | Payload                      | When                                                                     |
| -------- | ---------------------------- | ------------------------------------------------------------------------ |
| `save`   | `(event, { provider, key })` | Save key or Replace key with a key typed; the key leaves the block here. |
| `test`   | `(event, provider)`          | Test connection.                                                         |
| `remove` | `(event, provider)`          | Remove key, after the confirmation.                                      |

To go live with a platform integration store (such as GitHub, observability tools, or AI providers stored on your server), bind `providers`, `savedKeys` and the handlers to your API:

```vue
<script setup lang="ts">
  import { ref, watch } from 'vue'
  import SettingsApiKey, {
    type SettingsApiKeyProvider,
    type SettingsApiKeySavedKey,
    type SettingsApiKeySaveValue,
    type SettingsApiKeyStatus
  } from './settings-api-key.vue'

  const providers: SettingsApiKeyProvider[] = [
    { value: 'github', label: 'GitHub' },
    { value: 'openai', label: 'OpenAI' },
    { value: 'datadog', label: 'Datadog' }
  ]

  const provider = ref('')
  const savedKeys = ref<SettingsApiKeySavedKey[]>(await loadIntegrationKeys())
  const status = ref<SettingsApiKeyStatus>('pending')
  const error = ref('')
  const saving = ref(false)

  watch(provider, () => {
    status.value = 'pending'
    error.value = ''
  })

  const save = async (_event: Event, value: SettingsApiKeySaveValue) => {
    saving.value = true
    error.value = ''
    try {
      const saved = await saveIntegrationKey(value.provider, value.key)
      savedKeys.value = [
        ...savedKeys.value.filter((entry) => entry.provider !== value.provider),
        { provider: value.provider, masked: saved.masked }
      ]
      status.value = 'pending'
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : 'The key could not be stored.'
    } finally {
      saving.value = false
    }
  }

  const test = async (_event: MouseEvent, id: string) => {
    status.value = 'running'
    error.value = ''
    try {
      await testIntegrationKey(id)
      status.value = 'success'
    } catch (reason) {
      status.value = 'error'
      error.value = reason instanceof Error ? reason.message : 'The provider refused the key.'
    }
  }

  const remove = async (_event: MouseEvent, id: string) => {
    await deleteIntegrationKey(id)
    savedKeys.value = savedKeys.value.filter((entry) => entry.provider !== id)
    status.value = 'pending'
  }
</script>

<template>
  <SettingsApiKey
    v-model:provider="provider"
    title="Integration keys"
    description="Connect GitHub, AI providers and other external services with your own keys."
    :providers="providers"
    :saved-keys="savedKeys"
    :status="status"
    :loading="saving"
    :error="error"
    @save="save"
    @test="test"
    @remove="remove"
  />
</template>
```

For browser-only AI bring-your-own-key (BYOK) with TanStack AI, wire the same events to `defineByok()` / `useByok(byok)` (`byok.update`, `byok.unlock`, `byok.clear`), await `byok.ready()` before rendering so the page does not flash `No key saved`, pass `title="Model provider keys"`, and set `storage-note="Saved in this browser only and sent with your own requests to the provider."`. For a single-integration screen such as GitHub settings, pass a one-item `providers` array (`[{ value: 'github', label: 'GitHub' }]`) and a tailored `title` and `description`. Then delete `sample.ts` and its import.

## Do

- Keep the key field empty on every visit; show only the masked tail of a saved key.
- Clear the field once the save succeeds, so the key does not stay in the page.
- Say where the key is kept in `storageNote`, and make it true for the app (workspace server vs browser).
- Report the test result in the status row and announce it; put the provider's message in the `Alert`.
- Ask before removing a key, and name what stops working.

## Don't

- Don't prefill the key field, put a sample key in a placeholder, or show a key format (`ghp_…`, `sk-…`).
- Don't store the key, log it or send it anywhere but the app's key store from the `save` handler.
- Don't test a key automatically on every keystroke; the reader runs Test connection.
- Don't render a `Sidebar`, `AppHeader` or `<main>` in the page; `ConsoleLayout` owns them.
- Don't toast a test failure; it stays on the page beside the key it is about.

## Copy

- **Translate or reword through `labels`:** every string lives in `api-key-copy.ts`; pass `labels` with any key (`{ saveKey: 'Salvar chave' }`) to replace it.
- **Title:** `Integration keys`; description: `Connect external services and integrations with your own API keys.` (Override per integration or surface.)
- **Card heading:** `Connection`. **Rows:** `Provider` — `The integration or service the key belongs to.`; `API key` — the storage note, by default `Encrypted and stored for your workspace; sent only with requests to the selected provider.`; `Status` — `Whether a key is saved for this provider and if it works.`
- **Status:** `No key saved`, `Saved`, `Testing`, `Connected`, `Connection failed`; the masked tail as given, e.g. `••••3f9a`.
- **Actions:** `Save key` (`Replace key` once a key is saved), `Test connection`, `Remove key`; in the `Alert`, `Enter a new key`.
- **Field error:** `Enter an API key.`
- **Failure:** title `The key didn't work.` with the provider's message and the action `Enter a new key` (focuses the key field); title `The key wasn't saved.` with the message and no action (save).
- **Remove:** title `Remove the <provider> key?`; description `Features and integrations that use <provider> stop working until you save a new key.`; confirm `Remove key`.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`, the card's `Subheader` is an `h2`.
- The `form` is named by the page title; the Select trigger and the key field carry `aria-label`s matching their row titles, and the field's description is tied with `aria-describedby`.
- Focus order: Provider, API key, its reveal toggle, Remove key, Test connection, Save key / Replace key, then the `Alert`'s Enter a new key.
- An empty submit sets `aria-invalid` on the field, adds the `FieldError` to its `aria-describedby` and moves focus to it.
- Focus is never lost: Save key / Replace key keeps focus while it spins; after a save or a confirmed removal, focus moves to the API key field.
- The status row is a `role="status"` region, so test results are announced; the `Alert` is announced when it appears.
- The `ConfirmDialog` traps focus, is named by its title and returns focus to Remove key.

## States

- Saved: the default props; GitHub has a saved key, not tested: Saved with its masked tail, Test connection, Remove key and Replace key.
- Empty: `savedKeys` is `[]`; the status reads No key saved and only Save key shows.
- Saving: `loading` with a typed replacement key (`v-model:apiKey`), the only way a save starts; every control but Replace key locks and Replace key spins.
- Testing: `status="running"`; Testing with a spinner, Remove key and the Provider lock, Replace key stays available.
- Success: `status="success"`; the status reads Connected.
- Error: `status="error"` with `error`; the status reads Connection failed and the danger `Alert` gives the provider's message with Enter a new key.
- SaveError: `error` with `status="pending"` and the typed key still in the field (`v-model:apiKey`); the `Alert` says `The key wasn't saved.` with no action; Replace key retries.

## Related

- `settings/settings-form` — the settings layout and the per-card save this page follows.
- `account/account-personal-tokens` — the platform's own access tokens for scripts and tools.
- `edit/edit-variables` — runtime secrets and environment variables attached to a resource.
- `ai/ai-chat` — an AI surface that can run on a model provider key saved through this block.
- `skills/azion-ui-ai-surfaces` — where AI settings sit and what they disclose when used for BYOK.

## Variants

- `Saved` — primary (the code below)
- `Empty` — No key saved: only Save key shows.
- `Saving` — The save is in flight: the controls lock and Replace key spins, keeping focus.
- `Testing` — Test connection runs: the status reads Testing, Remove key and the Provider lock.
- `Success` — The test passed: the status reads Connected.
- `Error` — The test failed: the status reads Connection failed and an Alert gives the reason with Enter a new key.
- `SaveError` — The save failed: an Alert gives the reason with no action; Replace key retries.

Each variant is the same screen in another state: `get_block("settings/settings-api-key", { variant })`, or the file under `blocks/settings/settings-api-key/variants/`.

## Code (`Saved`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import FieldError from '@aziontech/ui/field-error'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from './api-key-copy'
  import ApiKeyActions from './parts/api-key-actions.vue'
  import ApiKeyStatusRow from './parts/api-key-status-row.vue'
  import { sampleProviders, sampleSavedKeys } from './sample'

  /** An external service or integration the reader can connect with an API key. */
  export interface SettingsApiKeyProvider {
    /** Provider id the app's key store uses, such as github or openai. */
    value: string
    /** Provider name shown in the list. */
    label: string
  }

  /** A provider that has a saved key. */
  export interface SettingsApiKeySavedKey {
    /** Provider id of the saved key. */
    provider: string
    /** The masked tail of the key; the key itself never reaches the page. */
    masked: string
  }

  /** The test of the picked provider's key. */
  export type SettingsApiKeyStatus = 'pending' | 'running' | 'success' | 'error'

  /** What a save sends: the provider and the key the reader typed. */
  export interface SettingsApiKeySaveValue {
    /** Provider id the key belongs to. */
    provider: string
    /** The key as typed, trimmed. */
    key: string
  }

  export type SettingsApiKeyLabels = Partial<ApiKeyCopy>

  export interface SettingsApiKeyProps {
    /** Heading shown in the page header. */
    title?: string
    /** One-sentence purpose shown under the page heading. */
    description?: string
    /** The providers or integrations the reader can connect with a key. Left out, the sample renders. */
    providers?: SettingsApiKeyProvider[]
    /** One entry per provider with a saved key; an empty list is the empty state. Left out, the sample renders. */
    savedKeys?: SettingsApiKeySavedKey[]
    /** The test of the picked provider's key; reset it to pending when the provider changes. */
    status?: SettingsApiKeyStatus
    /** The save is in flight: the controls lock and the submit button spins. */
    loading?: boolean
    /** Why the test (with status error) or else the save failed, shown in a danger alert. */
    error?: string
    /** Where the key is kept, shown under the key field. */
    storageNote?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: SettingsApiKeyLabels
  }

  const props = withDefaults(defineProps<SettingsApiKeyProps>(), {
    title: '',
    description: '',
    providers: undefined,
    savedKeys: undefined,
    status: 'pending',
    loading: false,
    error: '',
    storageNote: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    save: [event: Event, value: SettingsApiKeySaveValue]
    test: [event: MouseEvent, provider: string]
    remove: [event: MouseEvent, provider: string]
  }>()

  const provider = defineModel<string>('provider', { default: '' })
  /** The key the reader is typing; it starts empty and clears once the saved key changes. */
  const draft = defineModel<string>('apiKey', { default: '' })

  const titleId = useId()
  const noteId = useId()
  const errorId = useId()

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

  const providerList = computed(() => props.providers ?? sampleProviders)
  const savedList = computed(() => props.savedKeys ?? sampleSavedKeys)

  const picked = computed({
    get: () => provider.value || providerList.value[0]?.value || '',
    set: (next: string) => {
      provider.value = next
    }
  })
  const pickedLabel = computed(
    () => providerList.value.find((option) => option.value === picked.value)?.label ?? picked.value
  )
  const labelOf = (value: string) =>
    providerList.value.find((option) => option.value === value)?.label ?? ''
  const saved = computed(() => savedList.value.find((entry) => entry.provider === picked.value))

  const submitted = ref(false)
  const keyInputEl = ref<InstanceType<typeof PasswordInput> | null>(null)
  const removeOpen = ref(false)
  const removing = ref(false)

  const saving = computed(() => props.loading)
  const testing = computed(() => Boolean(saved.value) && props.status === 'running')
  const draftEmpty = computed(() => !draft.value.trim())
  const testFailed = computed(() => props.status === 'error')

  const keyPlaceholder = computed(() =>
    saved.value ? copy.value.keyPlaceholder(saved.value.masked) : ''
  )

  const focusKey = () => nextTick(() => keyInputEl.value?.focus())

  watch(
    () => saved.value?.masked,
    (next, before) => {
      if (next && next !== before && draft.value) {
        draft.value = ''
        submitted.value = false
        focusKey()
      }
      if (!next && before && removing.value) {
        removing.value = false
        focusKey()
      }
    }
  )

  watch(draft, () => {
    if (!draftEmpty.value) submitted.value = false
  })

  const onSubmit = (event: Event) => {
    if (saving.value) return
    if (draftEmpty.value) {
      submitted.value = true
      focusKey()
      return
    }
    emit('save', event, { provider: picked.value, key: draft.value.trim() })
  }

  const onTest = (event: MouseEvent) => {
    if (saving.value || testing.value) return
    emit('test', event, picked.value)
  }

  const onConfirmRemove = (event: MouseEvent) => {
    removing.value = true
    removeOpen.value = false
    emit('remove', event, picked.value)
  }
</script>

<template>
  <form
    class="flex flex-1 flex-col"
    :aria-labelledby="titleId"
    novalidate
    @submit.prevent="onSubmit"
  >
    <div class="layout-column-form layout-boundary flex flex-1 flex-col">
      <PageHeader
        :title="title || copy.title"
        :description="description || copy.description"
        size="small"
        :title-id="titleId"
      />

      <section class="layout-section-start flex flex-col gap-(--layout-group-gap)">
        <Subheader
          :title="copy.connection"
          size="small"
        />
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                :title="copy.providerTitle"
                :description="copy.providerDescription"
              >
                <div class="flex w-full items-center justify-end">
                  <Select
                    :options="providerList"
                    v-model="picked"
                    size="large"
                    class="w-full"
                    :disabled="saving || testing"
                    :display-value="labelOf"
                  >
                    <Select.Trigger :aria-label="copy.providerTitle" />
                    <Select.Content />
                  </Select>
                </div>
              </SettingsRow>
              <SettingsRow
                :title="copy.apiKeyTitle"
                required
              >
                <template #description>
                  <span :id="noteId">{{ storageNote || copy.storageNote }}</span>
                </template>
                <div class="flex w-full flex-col gap-(--spacing-xs)">
                  <PasswordInput
                    ref="keyInputEl"
                    v-model="draft"
                    monospace
                    autocomplete="off"
                    :aria-label="copy.apiKeyTitle"
                    required
                    :placeholder="keyPlaceholder"
                    :aria-describedby="submitted && draftEmpty ? `${noteId} ${errorId}` : noteId"
                    :invalid="submitted && draftEmpty"
                    :disabled="saving"
                  />
                  <FieldError
                    v-if="submitted && draftEmpty"
                    :id="errorId"
                    >{{ copy.keyRequired }}</FieldError
                  >
                </div>
              </SettingsRow>
              <ApiKeyStatusRow
                :saved="saved"
                :status="status"
                :labels="labels"
              />
            </Item.List>
          </template>
          <template #footer>
            <ApiKeyActions
              :saved="Boolean(saved)"
              :saving="saving"
              :testing="testing"
              :draft-empty="draftEmpty"
              :labels="labels"
              @remove="removeOpen = true"
              @test="onTest"
            />
          </template>
        </Card>

        <Alert
          v-if="error"
          severity="danger"
          :title="testFailed ? copy.testFailedTitle : copy.saveFailedTitle"
          :action-label="testFailed && saved ? copy.enterNewKey : ''"
          @action="focusKey"
        >
          {{ error }}
        </Alert>
      </section>
    </div>

    <ConfirmDialog
      v-model:open="removeOpen"
      variant="danger"
      size="small"
      :title="copy.removeDialogTitle(pickedLabel)"
      :description="copy.removeDialogDescription(pickedLabel)"
      :confirm-label="copy.removeKey"
      @confirm="onConfirmRemove"
    />
  </form>
</template>
```

## `sample.ts`

```ts
import type { SettingsApiKeyProvider, SettingsApiKeySavedKey } from './settings-api-key.vue'

export const sampleProviders: SettingsApiKeyProvider[] = [
  { value: 'github', label: 'GitHub' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'datadog', label: 'Datadog' }
]

export const sampleSavedKeys: SettingsApiKeySavedKey[] = [
  { provider: 'github', masked: '••••3f9a' }
]
```

## `api-key-copy.ts`

```ts
export const API_KEY_COPY = {
  title: 'Integration keys',
  description: 'Connect external services and integrations with your own API keys.',

  connection: 'Connection',
  providerTitle: 'Provider',
  providerDescription: 'The integration or service the key belongs to.',
  apiKeyTitle: 'API key',
  storageNote:
    'Encrypted and stored for your workspace; sent only with requests to the selected provider.',
  keyPlaceholder: (masked: string) => `Replace ${masked}`,
  keyRequired: 'Enter an API key.',

  statusTitle: 'Status',
  statusDescription: 'Whether a key is saved for this provider and if it works.',
  statusNoKey: 'No key saved',
  statusTesting: 'Testing',
  statusConnected: 'Connected',
  statusFailed: 'Connection failed',
  statusSaved: 'Saved',

  removeKey: 'Remove key',
  testConnection: 'Test connection',
  replaceKey: 'Replace key',
  saveKey: 'Save key',

  testFailedTitle: "The key didn't work.",
  saveFailedTitle: "The key wasn't saved.",
  enterNewKey: 'Enter a new key',

  removeDialogTitle: (provider: string) => `Remove the ${provider} key?`,
  removeDialogDescription: (provider: string) =>
    `Features and integrations that use ${provider} stop working until you save a new key.`
}

export type ApiKeyCopy = typeof API_KEY_COPY
```

## `parts/api-key-actions.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import { computed } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from '../api-key-copy'

  export interface ApiKeyActionsProps {
    /** A key is saved for the picked provider: Remove key and Test connection show, and submit reads Replace key. */
    saved: boolean
    /** The save is in flight: the submit button spins and the other actions lock. */
    saving: boolean
    /** The test is in flight: Test connection spins and Remove key locks. */
    testing: boolean
    /** Nothing is typed in the key field, so Replace key is not the main action yet. */
    draftEmpty: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ApiKeyCopy>
  }

  const props = withDefaults(defineProps<ApiKeyActionsProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    remove: [event: MouseEvent]
    test: [event: MouseEvent]
  }>()

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))
</script>

<template>
  <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
    <template v-if="saved">
      <Button
        type="button"
        class="me-auto"
        :label="copy.removeKey"
        variant="outline"
        size="medium"
        :disabled="saving || testing"
        @click="emit('remove', $event)"
      />
      <Button
        type="button"
        :label="copy.testConnection"
        variant="outline"
        size="medium"
        :loading="testing"
        :disabled="saving"
        @click="emit('test', $event)"
      />
    </template>
    <Button
      type="submit"
      :label="saved ? copy.replaceKey : copy.saveKey"
      :variant="saved && draftEmpty ? 'outline' : 'primary'"
      size="medium"
      :loading="saving"
    />
  </div>
</template>
```

## `parts/api-key-status-row.vue`

```ts
<script setup lang="ts">
  import SettingsRow from '@aziontech/ui/settings-row'
  import StatusIndicator, { type Severity } from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import { API_KEY_COPY, type ApiKeyCopy } from '../api-key-copy'
  import type { SettingsApiKeySavedKey, SettingsApiKeyStatus } from '../settings-api-key.vue'

  export interface ApiKeyStatusRowProps {
    /** The picked provider's saved key; left out, no key is saved. */
    saved?: SettingsApiKeySavedKey
    /** The test of the saved key. */
    status: SettingsApiKeyStatus
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ApiKeyCopy>
  }

  const props = withDefaults(defineProps<ApiKeyStatusRowProps>(), {
    saved: undefined,
    labels: () => ({})
  })

  const copy = computed<ApiKeyCopy>(() => ({ ...API_KEY_COPY, ...props.labels }))

  const state = computed<{ severity: Severity; label: string; loading: boolean }>(() => {
    if (!props.saved) return { severity: 'neutral', label: copy.value.statusNoKey, loading: false }
    if (props.status === 'running')
      return { severity: 'info', label: copy.value.statusTesting, loading: true }
    if (props.status === 'success')
      return { severity: 'success', label: copy.value.statusConnected, loading: false }
    if (props.status === 'error')
      return { severity: 'danger', label: copy.value.statusFailed, loading: false }
    return { severity: 'info', label: copy.value.statusSaved, loading: false }
  })
</script>

<template>
  <SettingsRow
    :title="copy.statusTitle"
    :description="copy.statusDescription"
  >
    <div
      role="status"
      class="flex w-full flex-wrap items-center gap-(--spacing-xs)"
    >
      <StatusIndicator
        :severity="state.severity"
        :loading="state.loading"
        :label="state.label"
      />
      <bdi
        v-if="saved"
        dir="ltr"
        class="text-label-code-sm text-(--text-muted)"
        >{{ saved.masked }}</bdi
      >
    </div>
  </SettingsRow>
</template>
```
