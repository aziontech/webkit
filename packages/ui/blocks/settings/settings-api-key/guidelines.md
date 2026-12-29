# SettingsApiKey

The place a reader connects the external services the workspace uses with their own API keys: AI model providers (bring your own key), source control, observability tools, or any other third-party integration. Every supported provider is a row, grouped by what it does, so the reader sees at a glance which ones are connected, which key works and which needs attention. They add a key in a drawer, test, replace or remove it from the row's menu, and never see a key again after it is saved; only its masked tail says which key is in place. The block stores nothing and calls no provider: it emits `save`, `test` and `remove`, and the app's key store does the work (a backend integration store, or TanStack AI's `useByok` for browser-held model keys). It is a page body for `ConsoleLayout`, rendered in the layout's default slot; the same body fits a settings tab.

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

One section per group, spaced by `--layout-section-gap`. A `Subheader` (an `h2`) gives the group title and its sentence; each row carries its own status, so the section adds no count. Under it, a flush `Card :padded="false"` holds an `Item.List` named by the group title, inside an `@container` so each row lays out by the card's width, not the window's.

### C. Provider row — `Item`, `StatusIndicator`, `Button`, `DropdownMenu`, `IconButton` (required)

Each row (`parts/provider-row.vue`) starts with the provider's colour logo in a 40 px tile, then its name and, once a key is saved, a `StatusIndicator` beside the name in a `role="status"` region: Connected, Key rejected, Testing (spinning) or Not tested. A one-sentence description of what the key unlocks follows; a rejected key says so only through its status, with no extra message. A saved key shows its masked tail in the code face on a quiet `--bg-hover` fill with a hairline border and a 4 px `--radius` corner (in a `bdi` with `dir="ltr"`, so its dots and characters keep their order in right-to-left) and `Added <date>`: at the end of the row when the card is at least 32 rem wide, and on a line under the description when it is narrower, so a phone keeps the description on the full row width. A row with a saved key ends in an outlined ellipsis `IconButton` (`<provider> key options`) that opens a `DropdownMenu`: Test key (locked while a test runs) and Replace key, then Remove key in its own last group with `severity="danger"`. A row with no key offers an outline Add key `Button` (`Add <provider> key`) instead, at the end of the row on a wide card and under the description on a narrow one. A rejected key also shows an outline Replace key `Button` (`Replace <provider> key`): before its options button on a wide card, under the key details on a narrow one. A refused key is fixed by replacing it, so the fix sits on the row.

### D. Key drawer — `Drawer`, `DrawerTitle`, `DrawerDescription`, `Alert`, `Field`, `PasswordInput`, `Button` (required)

Add key and Replace key open a medium `Drawer` at the end side (`parts/key-drawer.vue`; an edit happens in a drawer, never in a dialog) titled `Add <provider> key` or `Replace <provider> key`, with the provider's logo and, for a replacement, the masked tail it replaces. Its one field is a required `PasswordInput` in the code face (`monospace`) with its reveal toggle and `autocomplete="off"`, labelled `API key`, with the storage note as its description; it starts empty, is never filled from a saved key, and takes focus when the drawer opens. Submitting an empty field emits nothing: the field turns `invalid`, the error `Enter an API key.` is tied to it and focus stays in it. The footer holds Cancel (outline) and Save key or Replace key (primary, with its `Kbd`), which spins while `loading`; `⌘ Enter` (`Ctrl Enter` off Apple) submits from the field; the field and Cancel lock and the drawer cannot be dismissed, and hides its close button, while the save runs. Closing it with a key typed asks first through `useLeaveGuard` (Keep editing or Discard). A failed save keeps the drawer open with the typed key and a small danger `Alert` above the field: `The key wasn't saved.` with the message; the next drawer opens without it. Once the save lands (`loading` turns false with no `error`), the drawer closes, the typed key clears and focus moves to the row's options button.

### E. Load failure — `Alert`, `Card`, `EmptyState` (when `loadError` is set)

`loadError` replaces the sections and fails by status: a 401 or 403 shows a flush `Card` with a lock `EmptyState` (`You don't have access to integration keys`), a 404 or 410 a search `EmptyState` (`Integration keys not found`), and anything else a danger `Alert` with the message and Try again, which emits `retry`. Pass a message or a `ResourceError` (`{ status, message }`).

### F. Remove confirmation — `ConfirmDialog` (required)

Remove key opens a `variant="danger"` `ConfirmDialog` that names the provider and says what stops working; Remove key confirms and emits `remove`, Cancel returns focus to the row's options button. The key stays saved until your page takes its entry out of `savedKeys`: the dialog stays open while `deleting` is set, and shows `deleteError` in a danger `Alert` so the person can try again. Once the app has removed the key (its entry leaves `savedKeys`), focus moves to the row's Add key button.

## Data

The block takes the provider sections, the saved keys' masked tails and the save state through props and emits what the reader asked for; it never holds a saved key, stores nothing and calls no provider. `SettingsApiKeyProvider`, `SettingsApiKeyGroup`, `SettingsApiKeySavedKey`, `SettingsApiKeyStatus`, `SettingsApiKeyAction`, `SettingsApiKeySaveValue` and `SettingsApiKeyProps` are exported from `settings-api-key.vue`; `sample.ts` holds the sections and saved keys the preview passes, and the page never imports it: with no `groups` it says No integrations to connect, and with no `savedKeys` every row offers Add key.

| Prop          | Type                       | What it does                                                                                                                                            |
| ------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | `string`                   | Heading shown in the page header. Defaults to `Integration keys`.                                                                                       |
| `description` | `string`                   | One-sentence purpose under the heading. Override per surface (for example, GitHub integration or AI model providers).                                   |
| `groups`      | `SettingsApiKeyGroup[]`    | The sections (`key`, `title`, `description`) and their providers (`value` is the provider id, `label` its name, `description`, `icon` its colour logo). |
| `savedKeys`   | `SettingsApiKeySavedKey[]` | One entry per provider with a saved key: masked tail, `addedAt`, and the last test's `status`; `[]` is empty.                                           |
| `loading`     | `boolean`                  | A save is in flight: the key drawer locks and its submit button spins.                                                                                  |
| `error`       | `string`                   | Why the save failed, shown in the key drawer's `Alert`.                                                                                                 |
| `deleting`    | `boolean`                  | The remove request is in flight: the dialog stays open and Remove key spins; when it ends with no `deleteError`, the dialog closes.                     |
| `deleteError` | `string`                   | Why the remove was refused, shown in the dialog, which stays open for another try.                                                                      |
| `loadError`   | `ResourceErrorInput`       | Why the keys did not load: 403 the permission state, 404 not found, anything else an `Alert` with Try again.                                            |
| `labels`      | `SettingsApiKeyLabels`     | Copy that replaces the English defaults from `api-key-copy.ts`, key by key.                                                                             |
| `storageNote` | `string`                   | Where keys are kept, under the key field. Match it to the app's actual storage (server-side encrypted store or browser-only storage).                   |

| Model                | Type     | What it does                                                                                     |
| -------------------- | -------- | ------------------------------------------------------------------------------------------------ |
| `v-model:editingKey` | `string` | The provider id whose key drawer is open; empty closes it.                                       |
| `v-model:apiKey`     | `string` | The key the reader is typing; starts empty, never the saved key, and clears once the save lands. |

| Event    | Payload                      | When                                                                          |
| -------- | ---------------------------- | ----------------------------------------------------------------------------- |
| `save`   | `(event, { provider, key })` | Save key or Replace key with a key typed; the key leaves the block here.      |
| `test`   | `(event, provider)`          | Test key in a row's menu; set the entry's `status` to `running`, then result. |
| `remove` | `(event, provider)`          | Remove key, after the confirmation; the key stays until your page removes it. |
| `retry`  | `(event)`                    | Try again in the load failure `Alert`; load the keys again.                   |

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

  const deleting = ref(false)
  const deleteError = ref('')
  const remove = async (_event: MouseEvent, provider: string) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await deleteIntegrationKey(provider)
      savedKeys.value = savedKeys.value.filter((entry) => entry.provider !== provider)
    } catch {
      deleteError.value = 'Could not remove the key. Try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <SettingsApiKey
    :groups="integrationGroups"
    :saved-keys="savedKeys"
    :loading="saving"
    :error="error"
    :deleting="deleting"
    :delete-error="deleteError"
    @save="save"
    @test="test"
    @remove="remove"
  />
</template>
```

For browser-only AI bring-your-own-key (BYOK) with TanStack AI, wire the same events to `defineByok()` / `useByok(byok)` (`byok.update`, `byok.unlock`, `byok.clear`), await `byok.ready()` before rendering so the rows do not flash Add key, pass `title="Model provider keys"` and one group of model providers, and set `storage-note="Saved in this browser only and sent with your own requests to the provider."`. For a single-integration screen such as GitHub settings, pass one group with one provider and a tailored `title` and `description`. Then delete `sample.ts`; the page never imports it.

## Do

- List every supported provider, connected or not, so the reader sees what they can connect.
- Show only the masked tail of a saved key, and keep the key field empty every time the drawer opens.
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
- **Row actions:** `Add key`; `Replace key` on a rejected key; menu `Test key`, `Replace key`, `Remove key`.
- **Translate or reword through `labels`:** every string lives in `api-key-copy.ts`; pass `labels` with any key (`{ saveKey: 'Salvar chave' }`) to replace it.
- **Drawer:** `Add <provider> key` with `Paste a key you created in your <provider> account.`; `Replace <provider> key` with `The new key replaces ••••3f9a as soon as you save it.`; field `API key` with the storage note, by default `Encrypted and stored for your workspace; sent only with requests to this provider.`; `Cancel`, `Save key` / `Replace key`.
- **Field error:** `Enter an API key.` **Save failure:** title `The key wasn't saved.` with the message.
- **Remove:** title `Remove the <provider> key?`; description `Features and integrations that use <provider> stop working until you add a new key.`; confirm `Remove key`.
- **Load failure:** `You don't have access to integration keys` with `Ask an account owner to give your role access to integrations.`; `Integration keys not found` with `This workspace has no integration settings. Check the link or pick another workspace.`; `Try again`.
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`, each section's `Subheader` is an `h2`, and each list is named by its section title.
- Every row control names its provider: `Add key for OpenAI`, `OpenAI key options`.
- Each saved key's status sits in a `role="status"` region, so a test result is announced.
- The key drawer is named by its title and described by its sentence; the field carries the storage note through `aria-describedby`, and an empty submit sets `aria-invalid`, adds `Enter an API key.` to it and keeps focus in the field.
- `⌘ Enter` (`Ctrl Enter`) submits the key drawer from its field; the primary button carries `aria-keyshortcuts` while shortcuts are on, and its `Kbd` hint is hidden from screen readers.
- Focus is never lost: the drawer moves focus to the key field on open; after a save it moves to the row's options button, after a removal to the row's Add key button; the drawer and the confirmation trap focus.
- The narrow and the wide layouts of a row render the same controls; only one copy is displayed, so a screen reader and the tab order meet each control once.

## States

- Saved: `groups` and `savedKeys` as an app passes them; OpenAI and GitHub connected, Anthropic rejected, Datadog not tested, the other providers with Add key.
- Empty: `savedKeys` is `[]`; every row offers Add key.
- Saving: `loading` with the Anthropic drawer open (`v-model:editingKey`) and a typed replacement key (`v-model:apiKey`); the field and Cancel lock and Replace key spins.
- Testing: Datadog's entry has `status="running"`; its row reads Testing with a spinner and Test key is locked in its menu.
- SaveError: `error` with the Anthropic drawer open and the typed key still in the field; the `Alert` says `The key wasn't saved.` and Replace key retries.
- NoAccess: `loadError` with status 403; the permission state replaces the sections.

## Related

- `settings/settings-form`: the settings layout this page follows.
- `account/account-personal-tokens`: the platform's own access tokens for scripts and tools.
- `edit/edit-variables`: runtime secrets and environment variables attached to a resource.
- `ai/ai-chat`: an AI surface that can run on a model provider key saved through this block.
- `skills/azion-ui-ai-surfaces`: where AI settings sit and what they disclose when used for BYOK.
