# SettingsApiKey (`settings/settings-api-key`)

> Integration API key management: every supported provider (AI model providers, source control, observability) is a row, grouped in sections by what it does. A saved key shows its status (Connected, Key rejected, Testing, Not tested), only its masked tail and the date it was added; an outlined options menu tests, replaces or removes it. A provider with no key offers Add key, which opens a dialog with a masked `PasswordInput` (never prefilled, cleared once saved); a failed save shows in an `Alert` in the dialog, and Remove key asks in a `ConfirmDialog`. Rows lay out by the card's width: on a narrow card the key details and Add key move under the description. The block stores nothing: it emits save, test and remove for the app's key store (a backend integration store or TanStack AI's `useByok`). Built from `PageHeader`, `Subheader`, `Card`, `Item`, `StatusIndicator`, `DropdownMenu`, `IconButton`, `Button`, `Dialog`, `Field`, `PasswordInput`, `Alert` and `ConfirmDialog`. A page body for ConsoleLayout.

- Surface: app
- Source: `blocks/settings/settings-api-key/settings-api-key.vue` in `@aziontech/ui`
- MCP: `get_block("settings/settings-api-key")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [Field](../../components/field.md), [IconButton](../../components/icon-button.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [StatusIndicator](../../components/status-indicator.md), [Subheader](../../components/subheader.md), `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-form`, `azion-ui-states`, `azion-ui-errors`

## Asked as

integration api key; provider api key; external api key; github integration key; github api key; connect third party integration; bring your own key; byok; model provider api key; test api key; chave de api de integração; chave de api do github; usar minha própria chave de api; chave de api do provedor; clave de api de integración; usar mi propia clave de api; manage integration keys; connected integrations list; chaves de integração conectadas; claves de integración conectadas

The place a reader connects the external services the workspace uses with their own API keys: AI model providers (bring your own key), source control, observability tools, or any other third-party integration. Every supported provider is a row, grouped by what it does, so the reader sees at a glance which ones are connected, which key works and which needs attention. They add a key in a dialog, test, replace or remove it from the row's menu, and never see a key again after it is saved; only its masked tail says which key is in place. The block stores nothing and calls no provider: it emits `save`, `test` and `remove`, and the app's key store does the work (a backend integration store, or TanStack AI's `useByok` for browser-held model keys). It is a page body for `ConsoleLayout`, rendered in the layout's default slot; the same body fits a settings tab.

## When to use

- Any part of the platform that connects to external services with user-supplied API keys or tokens: AI model providers (BYOK), GitHub or GitLab, observability or alerting providers, deployment services.
- One key per provider, from a known list of supported integrations; group them when there are more than a handful.
- A settings page or tab where the reader adds, tests, replaces and removes those keys.

## When not to use

- Creating or revoking the platform's own access tokens for scripts and tools: use `account/account-personal-tokens`.
- A secret a resource needs at run time (an environment variable): use `edit/edit-variables`.
- Picking the model for one AI conversation: use the model picker in `ai/ai-chat`.
- General settings that are not about external provider keys: use `settings/settings-form`.

## Building blocks

### A. Page heading — `PageHeader` (required)

A `PageHeader` at `size="small"` opens the form column (`layout-column-form`) with the page name (`title`) and one sentence of purpose (`description`). Its `title-id` names the page `section` through `aria-labelledby`. No actions in the heading: each provider row carries its own.

### B. Provider sections — `Subheader`, `Card`, `Item` (required)

One section per group, spaced by `--layout-section-gap`. A `Subheader` at `size="small"` (an `h2`) gives the group title and its sentence; each row carries its own status, so the section adds no count. Under it, a flush `Card :padded="false"` holds an `Item.List` named by the group title, inside an `@container` so each row lays out by the card's width, not the window's.

### C. Provider row — `Item`, `StatusIndicator`, `Button`, `DropdownMenu`, `IconButton` (required)

Each row (`parts/provider-row.vue`) starts with the provider's colour logo in a 40 px tile, then its name and, once a key is saved, a `StatusIndicator` beside the name in a `role="status"` region: Connected, Key rejected, Testing (spinning) or Not tested. A one-sentence description of what the key unlocks follows; a rejected key says so only through its status, with no extra message. A saved key shows its masked tail in the code face on a quiet `--bg-hover` fill with a hairline border and a 4 px `--radius` corner (in a `bdi` with `dir="ltr"`, so its dots and characters keep their order in right-to-left) and `Added <date>`: at the end of the row when the card is at least 32 rem wide, and on a line under the description when it is narrower, so a phone keeps the description on the full row width. A row with a saved key ends in an outlined ellipsis `IconButton` (`<provider> key options`) that opens a `DropdownMenu`: Test key (locked while a test runs) and Replace key, then Remove key in its own last group with `severity="danger"`. A row with no key offers an outline Add key `Button` (`Add <provider> key`) instead, at the end of the row on a wide card and under the description on a narrow one.

### D. Key dialog — `Dialog`, `DialogTitle`, `DialogDescription`, `Alert`, `Field`, `PasswordInput`, `Button` (required)

Add key and Replace key open a medium `Dialog` (`parts/key-dialog.vue`) titled `Add <provider> key` or `Replace <provider> key`, with the provider's logo and, for a replacement, the masked tail it replaces. Its one field is a required `PasswordInput` in the code face (`monospace`) with its reveal toggle and `autocomplete="off"`, labelled `API key`, with the storage note as its description; it starts empty, is never filled from a saved key, and takes focus when the dialog opens. Submitting an empty field emits nothing: the field turns `invalid`, the error `Enter an API key.` is tied to it and focus stays in it. The footer holds Cancel (outline) and Save key or Replace key (primary, with its `Kbd`), which spins while `loading`; `⌘ Enter` (`Ctrl Enter` off Apple) submits from the field; the field and Cancel lock and the dialog cannot be dismissed while the save runs. A failed save keeps the dialog open with the typed key and a small danger `Alert` above the field: `The key wasn't saved.` with the message. Once the save lands (`loading` turns false with no `error`), the dialog closes, the typed key clears and focus moves to the row's options button.

### E. Remove confirmation — `ConfirmDialog` (required)

Remove key opens a `variant="danger"` `ConfirmDialog` that names the provider and says what stops working; Remove key confirms and emits `remove`, Cancel returns focus to the row's options button. Once the app has removed the key (its entry leaves `savedKeys`), focus moves to the row's Add key button.

## Data

The block takes the provider sections, the saved keys' masked tails and the save state through props and emits what the reader asked for; it never holds a saved key, stores nothing and calls no provider. `SettingsApiKeyProvider`, `SettingsApiKeyGroup`, `SettingsApiKeySavedKey`, `SettingsApiKeyStatus`, `SettingsApiKeyAction`, `SettingsApiKeySaveValue` and `SettingsApiKeyProps` are exported from `settings-api-key.vue`; `sample.ts` holds the sections and saved keys the page renders when `groups` and `savedKeys` are left out (`props.savedKeys ?? sampleSavedKeys`: `loading` and `error` here are a save, not a load, so they do not empty the list).

| Prop          | Type                       | What it does                                                                                                                                            |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`                   | Heading shown in the page header. Defaults to `Integration keys`.                                                                                       |
| `description` | `string`                   | One-sentence purpose under the heading. Override per surface (for example, GitHub integration or AI model providers).                                   |
| `groups`      | `SettingsApiKeyGroup[]`    | The sections (`key`, `title`, `description`) and their providers (`value` is the provider id, `label` its name, `description`, `icon` its colour logo). |
| `savedKeys`   | `SettingsApiKeySavedKey[]` | One entry per provider with a saved key: masked tail, `addedAt`, and the last test's `status`; `[]` is empty.                                           |
| `loading`     | `boolean`                  | A save is in flight: the key dialog locks and its submit button spins.                                                                                  |
| `error`       | `string`                   | Why the save failed, shown in the key dialog's `Alert`.                                                                                                 |
| `storageNote` | `string`                   | Where keys are kept, under the key field. Match it to the app's actual storage (server-side encrypted store or browser-only storage).                   |

| Model                | Type     | What it does                                                                                     |
| -------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `v-model:editingKey` | `string` | The provider id whose key dialog is open; empty closes it.                                       |
| `v-model:apiKey`     | `string` | The key the reader is typing; starts empty, never the saved key, and clears once the save lands. |

| Event    | Payload                      | When                                                                          |
| -------- | ---------------------------- | ----------------------------------------------------------------------------- |
| `save`   | `(event, { provider, key })` | Save key or Replace key with a key typed; the key leaves the block here.      |
| `test`   | `(event, provider)`          | Test key in a row's menu; set the entry's `status` to `running`, then result. |
| `remove` | `(event, provider)`          | Remove key, after the confirmation.                                           |

To go live with a platform integration store, bind `groups`, `savedKeys` and the handlers to your API:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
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

For browser-only AI bring-your-own-key (BYOK) with TanStack AI, wire the same events to `defineByok()` / `useByok(byok)` (`byok.update`, `byok.unlock`, `byok.clear`), await `byok.ready()` before rendering so the rows do not flash Add key, pass `title="Model provider keys"` and one group of model providers, and set `storage-note="Saved in this browser only and sent with your own requests to the provider."`. For a single-integration screen such as GitHub settings, pass one group with one provider and a tailored `title` and `description`. Then delete `sample.ts` and its import.

## Do

- List every supported provider, connected or not, so the reader sees what they can connect.
- Show only the masked tail of a saved key, and keep the key field empty every time the dialog opens.
- Test a key right after it is saved, and keep each key's last result on its row.
- Say where keys are kept in `storageNote`, and make it true for the app (workspace server vs browser).
- Ask before removing a key, and name what stops working.

## Don't

- Don't prefill the key field, put a sample key in a placeholder, or show a key format (`ghp_…`, `sk-…`).
- Don't store the key, log it or send it anywhere but the app's key store from the `save` handler.
- Don't toast a test failure; it stays on the row of the key it is about.
- Don't put the row actions on the row as separate buttons; one options menu per saved key keeps the list calm.
- Don't render a `Sidebar`, `AppHeader` or `<main>` in the page; `ConsoleLayout` owns them.

## Copy

- **Title:** `Integration keys`; description: `Connect the services your workspace uses with your own API keys.` (Override per integration or surface.)
- **Sections:** the group title and one sentence.
- **Status:** `Connected`, `Key rejected`, `Testing`, `Not tested`; the masked tail as given, e.g. `••••3f9a`; `Added <Mon D, YYYY>`.
- **Row actions:** `Add key`; menu `Test key`, `Replace key`, `Remove key`.
- **Dialog:** `Add <provider> key` with `Paste a key you created in your <provider> account.`; `Replace <provider> key` with `The new key replaces ••••3f9a as soon as you save it.`; field `API key` with the storage note, by default `Encrypted and stored for your workspace; sent only with requests to this provider.`; `Cancel`, `Save key` / `Replace key`.
- **Field error:** `Enter an API key.` **Save failure:** title `The key wasn't saved.` with the message.
- **Remove:** title `Remove the <provider> key?`; description `Features and integrations that use <provider> stop working until you add a new key.`; confirm `Remove key`.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`, each section's `Subheader` is an `h2`, and each list is named by its section title.
- Every row control names its provider: `Add OpenAI key`, `OpenAI key options`.
- Each saved key's status sits in a `role="status"` region, so a test result is announced.
- The key dialog is named by its title and described by its sentence; the field carries the storage note through `aria-describedby`, and an empty submit sets `aria-invalid`, adds `Enter an API key.` to it and keeps focus in the field.
- `⌘ Enter` (`Ctrl Enter`) submits the key dialog from its field; the primary button carries `aria-keyshortcuts` while shortcuts are on, and its `Kbd` hint is hidden from screen readers.
- Focus is never lost: the dialog moves focus to the key field on open; after a save it moves to the row's options button, after a removal to the row's Add key button; both dialogs trap focus.
- The narrow and the wide layouts of a row render the same controls; only one copy is displayed, so a screen reader and the tab order meet each control once.

## States

- Saved: the default props; OpenAI and GitHub connected, Anthropic rejected, Datadog not tested, the other providers with Add key.
- Empty: `savedKeys` is `[]`; every row offers Add key.
- Saving: `loading` with the Anthropic dialog open (`v-model:editingKey`) and a typed replacement key (`v-model:apiKey`); the field and Cancel lock and Replace key spins.
- Testing: Datadog's entry has `status="running"`; its row reads Testing with a spinner and Test key is locked in its menu.
- SaveError: `error` with the Anthropic dialog open and the typed key still in the field; the `Alert` says `The key wasn't saved.` and Replace key retries.

## Related

- `settings/settings-form`: the settings layout this page follows.
- `account/account-personal-tokens`: the platform's own access tokens for scripts and tools.
- `edit/edit-variables`: runtime secrets and environment variables attached to a resource.
- `ai/ai-chat`: an AI surface that can run on a model provider key saved through this block.
- `skills/azion-ui-ai-surfaces`: where AI settings sit and what they disclose when used for BYOK.

## Variants

- `Saved` — primary (the code below)
- `Empty` — No key saved: every provider offers Add key.
- `Saving` — A replacement key is saving: the dialog locks and Replace key spins.
- `Testing` — A key test runs: its row reads Testing and Test key locks.
- `SaveError` — The save failed: the dialog keeps the typed key and an Alert gives the reason; Replace key retries.

Each variant is the same screen in another state: `get_block("settings/settings-api-key", { variant })`, or the file under `blocks/settings/settings-api-key/variants/`.

## Code (`Saved`)

```vue
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Subheader from '@aziontech/ui/subheader'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import KeyDialog from './parts/key-dialog.vue'
  import ProviderRow from './parts/provider-row.vue'
  import { sampleGroups, sampleSavedKeys } from './sample'

  /** An external service or integration the reader can connect with an API key. */
  export interface SettingsApiKeyProvider {
    /** Provider id the app's key store uses, such as github or openai. */
    value: string
    /** Provider name shown in the row. */
    label: string
    /** One sentence on what the key unlocks. */
    description: string
    /** Colour logo class, such as az-color az-github. */
    icon: string
  }

  /** A labelled section of providers. */
  export interface SettingsApiKeyGroup {
    /** Stable id of the section. */
    key: string
    /** Section heading. */
    title: string
    /** One sentence under the heading. */
    description: string
    /** The providers listed in the section. */
    providers: SettingsApiKeyProvider[]
  }

  /** The last test of a saved key. */
  export type SettingsApiKeyStatus = 'pending' | 'running' | 'success' | 'error'

  /** A provider that has a saved key. */
  export interface SettingsApiKeySavedKey {
    /** Provider id of the saved key. */
    provider: string
    /** The masked tail of the key; the key itself never reaches the page. */
    masked: string
    /** When the key was saved, as an ISO 8601 date. */
    addedAt: string
    /** The last test of the key: pending (not tested), running, success or error. */
    status: SettingsApiKeyStatus
  }

  /** What a provider row asks for. */
  export type SettingsApiKeyAction = 'add' | 'replace' | 'test' | 'remove'

  /** What a save sends: the provider and the key the reader typed. */
  export interface SettingsApiKeySaveValue {
    /** Provider id the key belongs to. */
    provider: string
    /** The key as typed, trimmed. */
    key: string
  }

  export interface SettingsApiKeyProps {
    /** Heading shown in the page header. */
    title?: string
    /** One-sentence purpose shown under the page heading. */
    description?: string
    /** The provider sections. Left out, the sample renders. */
    groups?: SettingsApiKeyGroup[]
    /** One entry per provider with a saved key; an empty list is the empty state. Left out, the sample renders. */
    savedKeys?: SettingsApiKeySavedKey[]
    /** A save is in flight: the key dialog locks and its submit button spins. */
    loading?: boolean
    /** Why the last save failed, shown in the key dialog. */
    error?: string
    /** Where keys are kept, shown under the key field. */
    storageNote?: string
  }

  const props = withDefaults(defineProps<SettingsApiKeyProps>(), {
    title: 'Integration keys',
    description: 'Connect the services your workspace uses with your own API keys.',
    groups: undefined,
    savedKeys: undefined,
    loading: false,
    error: '',
    storageNote:
      'Encrypted and stored for your workspace; sent only with requests to this provider.'
  })

  const emit = defineEmits<{
    save: [event: Event, value: SettingsApiKeySaveValue]
    test: [event: MouseEvent | KeyboardEvent, provider: string]
    remove: [event: MouseEvent, provider: string]
  }>()

  /** Provider id whose key dialog is open; empty closes it. */
  const editingKey = defineModel<string>('editingKey', { default: '' })
  /** The key the reader is typing; it starts empty and clears once the save lands. */
  const draft = defineModel<string>('apiKey', { default: '' })

  const titleId = useId()
  const pageEl = ref<HTMLElement | null>(null)
  const removeOpen = ref(false)
  const removeProvider = ref('')
  const removing = ref('')

  const groupList = computed(() => props.groups ?? sampleGroups)
  const savedList = computed(() => props.savedKeys ?? sampleSavedKeys)
  const savedOf = (provider: string) => savedList.value.find((entry) => entry.provider === provider)
  const providerOf = (value: string) =>
    groupList.value.flatMap((group) => group.providers).find((entry) => entry.value === value)

  const dialogOpen = computed({
    get: () => Boolean(editingKey.value),
    set: (next: boolean) => {
      if (!next) editingKey.value = ''
    }
  })
  const dialogTarget = computed(() => providerOf(editingKey.value))
  const dialogSaved = computed(() => savedOf(editingKey.value))
  const removeLabel = computed(() => providerOf(removeProvider.value)?.label ?? '')

  const focusRow = async (provider: string) => {
    await nextTick()
    await new Promise(requestAnimationFrame)
    Array.from(
      pageEl.value?.querySelectorAll<HTMLButtonElement>(`[data-provider="${provider}"] button`) ??
        []
    )
      .find((button) => button.offsetParent !== null)
      ?.focus()
  }

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now || props.error || !editingKey.value) return
      const provider = editingKey.value
      draft.value = ''
      editingKey.value = ''
      focusRow(provider)
    }
  )

  watch(
    () => removing.value && savedOf(removing.value),
    (stillSaved) => {
      if (!removing.value || stillSaved) return
      focusRow(removing.value)
      removing.value = ''
    }
  )

  const onAction = (
    event: MouseEvent | KeyboardEvent,
    provider: string,
    action: SettingsApiKeyAction
  ) => {
    if (action === 'test') {
      emit('test', event, provider)
      return
    }
    if (action === 'remove') {
      removeProvider.value = provider
      removeOpen.value = true
      return
    }
    editingKey.value = provider
  }

  const onSave = (event: Event, key: string) => {
    emit('save', event, { provider: editingKey.value, key })
  }

  const onConfirmRemove = (event: MouseEvent) => {
    removing.value = removeProvider.value
    removeOpen.value = false
    emit('remove', event, removeProvider.value)
  }
</script>

<template>
  <section
    class="flex flex-1 flex-col"
    :aria-labelledby="titleId"
  >
    <div
      ref="pageEl"
      class="layout-column-form layout-boundary flex flex-1 flex-col"
    >
      <PageHeader
        :title="title"
        :description="description"
        size="small"
        :title-id="titleId"
      />

      <div class="layout-section-start flex flex-col gap-(--layout-section-gap)">
        <section
          v-for="group in groupList"
          :key="group.key"
          class="flex flex-col gap-(--layout-group-gap)"
        >
          <Subheader
            :title="group.title"
            :description="group.description"
            size="small"
          />
          <Card :padded="false">
            <template #default>
              <div class="@container">
                <Item.List :aria-label="group.title">
                  <ProviderRow
                    v-for="provider in group.providers"
                    :key="provider.value"
                    :provider="provider"
                    :saved="savedOf(provider.value)"
                    @action="(event, action) => onAction(event, provider.value, action)"
                  />
                </Item.List>
              </div>
            </template>
          </Card>
        </section>
      </div>
    </div>

    <KeyDialog
      v-model:open="dialogOpen"
      v-model:api-key="draft"
      :provider="dialogTarget"
      :saved="dialogSaved"
      :saving="loading"
      :error="error"
      :storage-note="storageNote"
      @submit="onSave"
    />

    <ConfirmDialog
      v-model:open="removeOpen"
      variant="danger"
      :title="`Remove the ${removeLabel} key?`"
      :description="`Features and integrations that use ${removeLabel} stop working until you add a new key.`"
      confirm-label="Remove key"
      @confirm="onConfirmRemove"
    />
  </section>
</template>
```

## `sample.ts`

```ts
import type { SettingsApiKeyGroup, SettingsApiKeySavedKey } from './settings-api-key.vue'

export const sampleGroups: SettingsApiKeyGroup[] = [
  {
    key: 'ai',
    title: 'AI models',
    description: 'Models your agents and AI features call with your own account.',
    providers: [
      {
        value: 'openai',
        label: 'OpenAI',
        description: 'GPT models for the Agent, chat and code suggestions.',
        icon: 'az-color az-openai'
      },
      {
        value: 'anthropic',
        label: 'Anthropic',
        description: 'Claude models for the Agent and long-context tasks.',
        icon: 'az-color az-claude'
      },
      {
        value: 'gemini',
        label: 'Google Gemini',
        description: 'Gemini models for multimodal prompts and embeddings.',
        icon: 'az-color az-gemini'
      },
      {
        value: 'mistral',
        label: 'Mistral',
        description: 'Open-weight models for fast, low-cost completions.',
        icon: 'az-color az-mistral'
      }
    ]
  },
  {
    key: 'source',
    title: 'Source control',
    description: 'Import repositories and start a build on every push.',
    providers: [
      {
        value: 'github',
        label: 'GitHub',
        description: 'Repositories, pull request previews and commit status.',
        icon: 'az-color az-github'
      },
      {
        value: 'gitlab',
        label: 'GitLab',
        description: 'Projects and merge request previews from GitLab.',
        icon: 'az-color az-gitlab'
      },
      {
        value: 'bitbucket',
        label: 'Bitbucket',
        description: 'Repositories and pipelines from Bitbucket Cloud.',
        icon: 'az-color az-bitbucket'
      }
    ]
  },
  {
    key: 'observability',
    title: 'Observability',
    description: 'Send logs, metrics and alerts to the tools your team watches.',
    providers: [
      {
        value: 'datadog',
        label: 'Datadog',
        description: 'Stream request logs and edge metrics.',
        icon: 'az-color az-datadog'
      },
      {
        value: 'sentry',
        label: 'Sentry',
        description: 'Report Functions errors with their stack traces.',
        icon: 'az-color az-sentry'
      },
      {
        value: 'pagerduty',
        label: 'PagerDuty',
        description: 'Open incidents when an alert fires.',
        icon: 'az-color az-pagerduty'
      }
    ]
  }
]

export const sampleSavedKeys: SettingsApiKeySavedKey[] = [
  { provider: 'openai', masked: '••••7c2e', addedAt: '2026-11-18T14:20:00Z', status: 'success' },
  { provider: 'anthropic', masked: '••••a91d', addedAt: '2026-10-02T09:05:00Z', status: 'error' },
  { provider: 'github', masked: '••••3f9a', addedAt: '2026-09-27T17:42:00Z', status: 'success' },
  { provider: 'datadog', masked: '••••51b0', addedAt: '2026-12-01T11:10:00Z', status: 'pending' }
]
```

## `parts/provider-row.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Item from '@aziontech/ui/item'
  import StatusIndicator, { type Severity } from '@aziontech/ui/status-indicator'
  import { computed } from 'vue'

  import type {
    SettingsApiKeyAction,
    SettingsApiKeyProvider,
    SettingsApiKeySavedKey
  } from '../settings-api-key.vue'

  export interface ProviderRowProps {
    /** The provider the row stands for. */
    provider: SettingsApiKeyProvider
    /** The provider's saved key; left out, the row offers Add key. */
    saved?: SettingsApiKeySavedKey
  }

  const props = withDefaults(defineProps<ProviderRowProps>(), {
    saved: undefined
  })

  const emit = defineEmits<{
    action: [event: MouseEvent | KeyboardEvent, action: SettingsApiKeyAction]
  }>()

  const addedFormat = new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  })

  const state = computed<{ severity: Severity; label: string; loading: boolean }>(() => {
    if (props.saved?.status === 'running')
      return { severity: 'info', label: 'Testing', loading: true }
    if (props.saved?.status === 'success')
      return { severity: 'success', label: 'Connected', loading: false }
    if (props.saved?.status === 'error')
      return { severity: 'danger', label: 'Key rejected', loading: false }
    return { severity: 'neutral', label: 'Not tested', loading: false }
  })

  const added = computed(() =>
    props.saved ? addedFormat.format(new Date(props.saved.addedAt)) : ''
  )

  const onSelect = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    emit('action', event, value as SettingsApiKeyAction)
  }
</script>

<template>
  <Item :data-provider="provider.value">
    <Item.Media>
      <span
        class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
      >
        <i
          :class="provider.icon"
          class="text-heading-xs leading-none text-(--text-default)"
          aria-hidden="true"
        />
      </span>
    </Item.Media>
    <Item.Content>
      <Item.Title>
        {{ provider.label }}
        <span
          v-if="saved"
          role="status"
        >
          <StatusIndicator
            :severity="state.severity"
            :loading="state.loading"
            :label="state.label"
          />
        </span>
      </Item.Title>
      <Item.Description>{{ provider.description }}</Item.Description>
      <div
        v-if="saved"
        class="mt-(--spacing-2xs) flex flex-wrap items-center gap-x-(--spacing-xs) gap-y-(--spacing-2xs) @lg:hidden"
      >
        <bdi
          dir="ltr"
          class="rounded-(--radius) border border-(--border-default) bg-(--bg-hover) px-(--spacing-xs) py-px text-label-code-sm text-(--text-default)"
          >{{ saved.masked }}</bdi
        >
        <span class="text-body-xs whitespace-nowrap text-(--text-muted)">Added {{ added }}</span>
      </div>
      <div
        v-else
        class="mt-(--spacing-xs) @lg:hidden"
      >
        <Button
          label="Add key"
          variant="outline"
          size="small"
          :aria-label="`Add ${provider.label} key`"
          @click="emit('action', $event, 'add')"
        />
      </div>
    </Item.Content>
    <Item.Actions>
      <template v-if="saved">
        <div class="hidden flex-col items-end gap-(--spacing-2xs) @lg:flex">
          <bdi
            dir="ltr"
            class="rounded-(--radius) border border-(--border-default) bg-(--bg-hover) px-(--spacing-xs) py-px text-label-code-sm text-(--text-default)"
            >{{ saved.masked }}</bdi
          >
          <span class="text-body-xs whitespace-nowrap text-(--text-muted)">Added {{ added }}</span>
        </div>
        <DropdownMenu
          side="bottom"
          align="end"
          @select="onSelect"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis"
              variant="outline"
              size="small"
              :aria-label="`${provider.label} key options`"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="test"
              label="Test key"
              :disabled="saved.status === 'running'"
            />
            <DropdownMenu.Item
              value="replace"
              label="Replace key"
            />
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="remove"
              label="Remove key"
              severity="danger"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </template>
      <div
        v-else
        class="hidden @lg:flex"
      >
        <Button
          label="Add key"
          variant="outline"
          size="small"
          :aria-label="`Add ${provider.label} key`"
          @click="emit('action', $event, 'add')"
        />
      </div>
    </Item.Actions>
  </Item>
</template>
```

## `parts/key-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, useId, watch } from 'vue'

  import type { SettingsApiKeyProvider, SettingsApiKeySavedKey } from '../settings-api-key.vue'

  export interface KeyDialogProps {
    /** The provider the key is for; left out, the dialog has nothing to show. */
    provider?: SettingsApiKeyProvider
    /** The key it replaces; left out, the dialog adds a first key. */
    saved?: SettingsApiKeySavedKey
    /** The save is in flight: the field locks and Save key spins. */
    saving?: boolean
    /** Why the save failed, shown above the field. */
    error?: string
    /** Where the key is kept, shown under the field. */
    storageNote: string
  }

  const props = withDefaults(defineProps<KeyDialogProps>(), {
    provider: undefined,
    saved: undefined,
    saving: false,
    error: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, key: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })
  const draft = defineModel<string>('apiKey', { default: '' })

  const fieldId = useId()
  const noteId = useId()
  const errorId = useId()
  const submitted = ref(false)
  const keyInputEl = ref<InstanceType<typeof PasswordInput> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const draftEmpty = computed(() => !draft.value.trim())
  const showRequired = computed(() => submitted.value && draftEmpty.value)
  const name = computed(() => props.provider?.label ?? '')

  watch(open, (now) => {
    if (!now) return
    draft.value = ''
    submitted.value = false
    nextTick(() => keyInputEl.value?.focus())
  })

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save key',
    group: 'Dialog',
    element: formEl,
    when: () => open.value && !props.saving,
    handler: () => formEl.value?.requestSubmit()
  })

  const onSubmit = (event: Event) => {
    if (props.saving) return
    submitted.value = true
    if (draftEmpty.value) {
      keyInputEl.value?.focus()
      return
    }
    emit('submit', event, draft.value.trim())
  }
</script>

<template>
  <Dialog
    v-model:open="open"
    size="medium"
    :dismissible="!saving"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 items-center gap-(--spacing-sm)">
          <span
            v-if="provider"
            class="flex size-10 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
          >
            <i
              :class="provider.icon"
              class="text-heading-xs leading-none text-(--text-default)"
              aria-hidden="true"
            />
          </span>
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DialogTitle>{{ saved ? `Replace ${name} key` : `Add ${name} key` }}</DialogTitle>
            <DialogDescription>
              <template v-if="saved">
                The new key replaces
                <bdi
                  dir="ltr"
                  class="text-label-code-sm text-(--text-default)"
                  >{{ saved.masked }}</bdi
                >
                as soon as you save it.
              </template>
              <template v-else>Paste a key you created in your {{ name }} account.</template>
            </DialogDescription>
          </div>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          :id="`${fieldId}-form`"
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="onSubmit"
        >
          <Alert
            v-if="error"
            severity="danger"
            size="small"
            title="The key wasn't saved."
            :label="error"
          />
          <Field :invalid="showRequired">
            <Field.Label
              :for="fieldId"
              required
              >API key</Field.Label
            >
            <PasswordInput
              :id="fieldId"
              ref="keyInputEl"
              v-model="draft"
              monospace
              autocomplete="off"
              required
              :invalid="showRequired"
              :disabled="saving"
              :aria-describedby="showRequired ? `${noteId} ${errorId}` : noteId"
            />
            <Field.Description :id="noteId">{{ storageNote }}</Field.Description>
            <Field.Error
              v-if="showRequired"
              :id="errorId"
              >Enter an API key.</Field.Error
            >
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            label="Cancel"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="open = false"
          />
          <Button
            type="submit"
            :form="`${fieldId}-form`"
            variant="primary"
            size="medium"
            :loading="saving"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ saved ? 'Replace key' : 'Save key' }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
```
