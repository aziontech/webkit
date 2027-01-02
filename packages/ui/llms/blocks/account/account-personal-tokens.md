# AccountPersonalTokens (`account/account-personal-tokens`)

> The Personal Tokens page of the account settings. A person creates a credential for a script or the CLI, copies its secret the one time it shows, and revokes the ones that leaked or are no longer needed. Use it for secrets shown once; for values shown again use `edit/edit-variables`.

- Surface: app
- Source: `blocks/account/account-personal-tokens/account-personal-tokens.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-personal-tokens")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DatePickerRoot`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, [Input](../../components/input.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [ResourceActions](../../components/resource-actions.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [Table](../../components/table.md), `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

personal tokens; personal access tokens; api tokens; api keys; access tokens; create token; revoke token; copy token once; token expiration; date and time field in a form; expiry date picker; tokens pessoais; token de acesso; chaves de api; criar token; revogar token; storage credentials; scoped credentials; secret shown once

The Personal Tokens page of the account settings. A person creates a token for a script, a CI job or the CLI, copies its secret the one time it is shown, sees which tokens are still alive and when each expires or was last used, and revokes one that leaked or is no longer needed. The secret never comes back: the list shows only the name, status and dates, and a lost secret means a new token. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Credentials a person creates for themselves to call the API: personal tokens, API keys, deploy keys.
- Any secret the server returns once: the same reveal dialog (warning, masked value, copy) applies.

## When not to use

- Team or service credentials with roles and scopes managed by an admin: start from `account/account-team-permissions` and add a scope field to the create drawer.
- Secrets the product stores and shows again (environment variables): use `edit/edit-variables` with masked values.
- A single key shown on a resource's details page: use `CopyButton` beside the value in `detail/detail-resource`.

## Building blocks

- A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)
- B. Controls row — `CollectionControls` (required)
- C. Token table — `Card`, `DataTable`, `ResourceActions`, `TableCellStatus`, `TableCellTime`, `useCollection` (required)
- D. Row actions — `ResourceActions` (required)
- E. No match and empty — `ListState`, `EmptyState` (required)
- F. Load failure — `Alert` (conditional)
- G. Create drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `SettingsGroup`, `PanelFooter` (required)
- H. Fields — `Field`, `Input`, `Textarea`, `Select`, `DatePickerRoot`, `FieldDescription` (required)
- I. One-time reveal — `parts/secret-once.vue` over `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PasswordInput`, `CopyButton` (required)
- J. Confirmations and outcomes — `ConfirmDialog` (required)

What each part takes: [account-personal-tokens/api.md](account-personal-tokens/api.md#building-blocks).

## Data

The block takes its tokens through props and emits every action; it fetches nothing and never makes a secret. `PersonalTokensToken`, `PersonalTokensCreateValues`, `PersonalTokensScopeField`, `PersonalTokensScopeOption`, `PersonalTokensSecret` and `PersonalTokensProps` are exported from `account-personal-tokens.vue`, and `sample.ts` holds the tokens and the clock the preview passes. With `tokens` left out the page says there is no token yet, never a sample.

| Prop | Type | What it does |
| --- | --- | --- |
| `tokens` | `PersonalTokensToken[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none. |
| `loading` | `boolean` | A request is in flight. With no tokens it is the first load (the table shows its loading rows); with tokens Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `creating` | `boolean` | The create request is in flight; the drawer's fields lock and its submit spins. |
| `createError` | `string` | Why the create request failed: a danger `Alert` at the top of the drawer, which stays open with the entries kept. |
| `scopeFields` | `PersonalTokensScopeField[]` | Fields of a Scope group in the drawer, one `MultiSelect` each (`{ id, label, options, placeholder?, description?, required? }`); their picks travel in `scopes`. |
| `revocable` | `boolean` | Offers Revoke on a live row (default `true`); `false` for a credential that can only be deleted. |
| `now` | `Date` | The moment Status and the expiry hint count from; left out, the real time. |
| `secret` | `PersonalTokensSecret \| null` | `v-model:secret`: the token the create request returned; set, the reveal dialog opens; closing it sets `null`. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `revoking` | `boolean` | The revoke request is in flight: the dialog stays open and Revoke token spins; when it ends with no `revokeError`, the dialog closes. |
| `revokeError` | `string` | Why the revoke was refused, shown in the dialog, which stays open for another try. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete token spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `labels` | `PersonalTokensLabels` | Copy that replaces the English defaults of `personal-tokens-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `create` | `(event, { name, description, expiresInDays, expiresAt, scopes })` | The drawer passed validation and was submitted. |
| `revoke` | `(event, token)` | The revoke dialog was confirmed; the row reads Revoked when your page says so. |
| `delete` | `(event, token)` | The delete dialog was confirmed; the row stays until your page removes it. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import {
    createPersonalToken,
    deletePersonalToken,
    revokePersonalToken,
    usePersonalTokens
  } from '@/api'
  import AccountPersonalTokens, {
    type PersonalTokensCreateValues,
    type PersonalTokensSecret,
    type PersonalTokensToken
  } from './account-personal-tokens.vue'

  const { data, pending, error, refresh } = usePersonalTokens()
  const loadError = 'The tokens could not be loaded. Nothing was changed; try again.'
  const creating = ref(false)
  const secret = ref<PersonalTokensSecret | null>(null)

  const create = async (_event: Event, values: PersonalTokensCreateValues) => {
    creating.value = true
    secret.value = await createPersonalToken(values)
    creating.value = false
    refresh()
  }

  const revoking = ref(false)
  const revokeError = ref('')
  const onRevoke = async (_event: Event, token: PersonalTokensToken) => {
    revoking.value = true
    revokeError.value = ''
    try {
      await revokePersonalToken(token.id)
      await refresh()
    } catch {
      revokeError.value = 'Could not revoke the token. Try again.'
    }
    revoking.value = false
  }

  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (_event: Event, token: PersonalTokensToken) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await deletePersonalToken(token.id)
      await refresh()
    } catch {
      deleteError.value = 'Could not delete the token. Try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <AccountPersonalTokens
    v-model:secret="secret"
    :tokens="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :creating="creating"
    :now="new Date()"
    :revoking="revoking"
    :revoke-error="revokeError"
    :deleting="deleting"
    :delete-error="deleteError"
    @refresh="refresh"
    @retry="refresh"
    @create="create"
    @revoke="onRevoke"
    @delete="onDelete"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.

## Do

- Guard unsaved entries: while the Create personal token drawer is open and differs from how it opened, it registers with `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, so Cancel, Escape, the overlay and a route change ask before discarding (the unsaved-changes `ConfirmDialog`, as `edit/edit-rule-builder` does). A submit that the page answers by closing the drawer never asks.
- Show the secret once, masked by default, with a copy button and a warning that says it will not be shown again.
- Say the exact expiry date while the person picks the duration.
- Warn in the Status column a week before a token expires.
- Revoke behind a confirmation that names the token and what breaks.

## Don't

- Don't show a secret, or part of one, in the list.
- Don't let a token be edited or extended; create a new one.
- Don't offer Delete on a live token while it can be revoked; revoke it first. Without `revocable`, Delete is the only way to cut access.
- Don't toast the reveal; the secret belongs in the dialog, where it can be copied.

## Copy

- **Translate or reword through `labels`:** every string lives in `personal-tokens-copy.ts`; pass `labels` with any key (`{ createToken: 'Criar token pessoal' }`) to replace it.
- **Title:** `Personal Tokens`. **Create:** `Create personal token` on the page, as the drawer title and on the footer submit.
- **Status:** `Active`, `Expires in 3 days`, `Expired`, `Revoked`. **Last used:** relative time, or `Never used`.
- **Reveal:** title `Copy your new token`; warning `Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost.`
- **Revoke:** title `Revoke token`; description `Scripts and tools that use “<name>” stop working right away. You cannot undo this.`; button `Revoke token`; toast `Token “<name>” revoked. Requests that use it are now refused.`
- **Delete:** title `Delete token`; an expired or revoked token reads `“<name>” no longer works; deleting removes it from this list.` (`deleteDescription`), and a live one, offered only without `revocable`, reads `Scripts and tools that use “<name>” stop working right away. You cannot undo this.` (`deleteLiveDescription`).
- **Drawer description:** `The token acts as you, with your permissions, until it expires or you revoke it.` (`drawerDescription`); without `revocable` it says `or you delete it.` (`drawerDescriptionDeleteOnly`).
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`.
- The `CollectionControls` filter (Filter tokens) and every icon-only button carry an `aria-label`; the row menu is named `Actions for <token>`.
- The drawer and the dialogs trap focus, are named by their titles and return focus to their trigger; the first invalid field takes focus after Create.
- The reveal labels the secret field `Token`; the copy result is announced once, by the `CopyButton`.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, and Delete or Backspace asks to revoke an active token or to delete a revoked or expired one, as the row menu does. After a delete, focus lands on the next row.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Create personal token drawer from any field, the same as Create personal token, and does nothing while the token is being created; the button carries `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: `tokens` holds four tokens (active, expiring in 5 days, expired, revoked) with the property filter, Refresh, Download CSV, preferences, sorting, row menus, the create drawer, the reveal, revoke and delete wired.
- Empty: no token (`tokens` is `[]`); the heading and a flush empty state with Create personal token.
- Loading: the first load (`loading` with no `tokens`); controls row and the table's loading rows.
- Error: the list did not load (`error` is set); a danger Alert with the message and Try again replaces the table.
- Created: the one-time reveal dialog open after Create (`secret` holds the returned token).
- Create failed: `createError` is set while the drawer is open; a danger Alert tops the drawer and the entries stay.
- ScopedCredentials: `scopeFields` holds Buckets and Permissions (required) and `revocable` is `false`; the drawer adds a Scope group and rows offer Delete only.
- NoMatch: `defaultText="kubernetes"`, a search that matches no token; the table says No matching tokens with Clear filters.

## Related

- `view/view-table`: the list page this one follows.
- `create/create-drawer`: the drawer pattern behind Create.
- `account/account-team-permissions`: who can do what; tokens act with the creator's permissions.
- `account/account-activity-history`: where token creation and revocation are audited.

## Variants

- `Default` — primary (the files below)
- `Empty` — Use when the person has no token: pass `[]`. The page explains tokens and offers the one Create.
- `NoMatch` — Use to check a search that hides every token: the filter stays and Clear filters brings them back.
- `Loading` — Use while the first request runs: pass `loading` with no tokens. A refresh keeps the rows on screen.
- `Error` — Use when the list could not load: pass the message in `error`, and answer `retry`.
- `Created` — Use right after a create request returns: pass the new token in `v-model:secret` to show it once.
- `ScopedCredentials` — Use for credentials limited to some resources, such as storage buckets: pass `scope-fields`, and `:revocable="false"` when they can only be deleted.

Each variant is the same screen in another state: `get_block("account/account-personal-tokens", { variant })`, or the file under `blocks/account/account-personal-tokens/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-personal-tokens`, or read every file on [account-personal-tokens/code.md](account-personal-tokens/code.md).

- `blocks/account/account-personal-tokens/account-personal-tokens.vue` (`Default`)
- `blocks/account/account-personal-tokens/sample.ts`
- `blocks/account/account-personal-tokens/personal-tokens-copy.ts`
- `blocks/account/account-personal-tokens/parts/confirm-token-dialog.vue`
- `blocks/account/account-personal-tokens/parts/create-token-drawer.vue`
- `blocks/account/account-personal-tokens/parts/secret-once.vue`
- `blocks/account/account-personal-tokens/parts/token-secret-dialog.vue`
- `blocks/account/account-personal-tokens/parts/tokens-table.vue`
