# AccountPersonalTokens (`account/account-personal-tokens`)

> The Personal tokens page of the account settings: a `PageHeader` with Documentation and Create personal token, the view-table `CollectionControls` row (its filter over name, description and status, Refresh, Download CSV and the preferences) over a `DataTable` of tokens (name, description, `TableCellStatus` for Active, Expires in N days, Expired or Revoked, the expiry date, `TableCellTime` for last use and creation, `TableCellActions` with Revoke or Delete), all on one `useCollection`. Create opens a `Drawer` (name, description, expiry `Select` that states the date, or a custom date and time picked in a `DatePickerRoot` (the DatePicker) with `show-time`, and optional scope fields as `MultiSelect`s); a failed create shows a danger `Alert` in the drawer. The new secret appears once in the SecretOnce part: a `Dialog` with a warning `Alert`, a read-only `PasswordInput` and a `CopyButton`. Revoke and Delete go through `ConfirmDialog`, and their outcome is a toast. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-personal-tokens/account-personal-tokens.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-personal-tokens")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DatePickerRoot`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, [Input](../../components/input.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [Table](../../components/table.md), `TableCellActions`, `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

personal tokens; personal access tokens; api tokens; api keys; access tokens; create token; revoke token; copy token once; token expiration; date and time field in a form; expiry date picker; tokens pessoais; token de acesso; chaves de api; criar token; revogar token; storage credentials; scoped credentials; secret shown once

The Personal tokens page of the account settings. A person creates a token for a script, a CI job or the CLI, copies its secret the one time it is shown, sees which tokens are still alive and when each expires or was last used, and revokes one that leaked or is no longer needed. The secret never comes back: the list shows only the name, status and dates, and a lost secret means a new token. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Credentials a person creates for themselves to call the API: personal tokens, API keys, deploy keys.
- Any secret the server returns once: the same reveal dialog (warning, masked value, copy) applies.

## When not to use

- Team or service credentials with roles and scopes managed by an admin: start from `account/account-team-permissions` and add a scope field to the create drawer.
- Secrets the product stores and shows again (environment variables): use `edit/edit-variables` with masked values.
- A single key shown on a resource's details page: use `CopyButton` beside the value in `detail/detail-resource`.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

Title `Personal tokens` and one sentence that says what a token does and that it is shown once. Actions: the outlined Documentation button and the primary `Create personal token` at `size="medium"`. `ConfigProvider` only fixes the clock (`now`) for the sample, a test or a server render, so the expiry dates and relative times read the same everywhere; with live data and no `now` they read the real clock.

### B. Controls row — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, description and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters. Hidden when the account has no token.

### C. Token table — `Card`, `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `useCollection` (required)

One `useCollection` over the rows, `DataTable` bound with `v-bind="tableProps"` inside a flush `Card`. Columns: Name, Description (muted; `No description` when empty), Status, Expires, Last used, Created, and the row menu. Status uses `TableCellStatus`: Active (success), `Expires in N days` within 7 days (warning), Expired (danger), Revoked (neutral). Last used and Created use `TableCellTime` (relative time, exact time on the tooltip, the creator's avatar on Created); a token never used reads `Never used`.

### D. Row actions — `DropdownMenu` (required)

`TableCellActions` named after the token. A live token offers only Revoke; an expired or revoked one offers only Delete, which removes it from the list. A token cannot be edited or extended.

### E. No match and empty — `ListState`, `EmptyState` (required)

The table's `#empty` slot holds a `ListState` (`size="medium"`), `No matching tokens` with Clear filters; an account without tokens shows `No personal tokens yet` with Create personal token in a flush `Card` instead of the controls row and the table.

### F. Load failure — `Alert` (conditional)

When the list does not load, a danger `Alert` with Retry takes the table's place and the heading stays.

### G. Create drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `SettingsGroup`, `PanelFooter` (required)

A large right `Drawer` with one `form`: General (Name, Description) and Expiration. Titled `Create personal token`. Footer: Cancel and `Create personal token`, so the label does not change on the way in. Create emits `create` with the values; the fields lock while `creating` is set.

### H. Fields — `Field`, `Input`, `Textarea`, `Select`, `DatePickerRoot`, `FieldDescription` (required)

Name is required and unique; the error sits under the field (`This field is required.`, `A token with this name already exists. Use another name.`) and focus moves to it. Expires in is a `Select` of 7, 30, 60 and 90 days, 1 year (default 30) and Custom date and time; Custom shows a required Expires at `DatePickerRoot` (the DatePicker) with `show-time`, bound to a `Date` and limited to the future with `min` (never a text field that asks for a date format), and the `FieldError` under it says the exact date it stops working.

### I. One-time reveal — `parts/secret-once.vue` over `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PasswordInput`, `CopyButton` (required)

When the page sets `v-model:secret` to what the create request returned, the drawer closes and a `Dialog` opens: the token's name, a warning `Alert` that this is the only time the secret is shown, the secret in a read-only `PasswordInput` (masked, with show) and a `CopyButton` beside it. The `CopyButton` announces `Token copied` (its `copied-label`), the only announcement; a muted line repeats `Copied to the clipboard.` for sighted users, hidden from assistive technology, and the footer button changes from `I copied the token` to `Done`. The dialog is `:dismissible="false"` and `:closable="false"`: Escape, an overlay tap and a header close button would lose the secret for good, so only the footer button closes it, and focus opens on the token field, not on a close control. Closing sets `secret` back to `null`, which clears it from memory.

### Secret once

The reveal is its own part, `parts/secret-once.vue` (`SecretOnce`), so any flow that hands back a secret a single time (a personal token, a storage credential's secret access key, a webhook signing secret) copies the part and passes its words. It is the one moment the secret is shown in full: the `CopyText` guidance to mask a value and show only its last characters is for secrets that stay readable later, and does not apply here. Masking stays the default of the `PasswordInput`, with show, but nothing is truncated, the value is never written into the description or a toast, and only the acknowledgement closes the dialog.

| Prop               | Type                          | What it does                                                                         |
| ------------------ | ----------------------------- | ------------------------------------------------------------------------------------ |
| `open`             | `boolean`                     | `v-model:open`, required. Only the acknowledgement sets it to `false`.               |
| `title`            | `string`                      | The dialog title, naming what to copy: `Copy your new token`.                        |
| `description`      | `string`                      | One sentence under the title: what is ready and that this is the only time it shows. |
| `label`            | `string`                      | The field label: `Token`, `Secret access key`.                                       |
| `value`            | `string`                      | The secret, in full.                                                                 |
| `warning`          | `string`                      | The warning `Alert`: it cannot be shown again, and what to do if it is lost.         |
| `copyLabel`        | `string`                      | The copy button's accessible name: `Copy token`.                                     |
| `copiedLabel`      | `string`                      | What the copy button says once it copied: `Token copied`.                            |
| `acknowledgeLabel` | `string`                      | The footer button before a copy; after a copy it reads `Done`.                       |
| `fieldId`          | `string`                      | The secret field's id; a generated one when left out.                                |
| `labels`           | `Partial<PersonalTokensCopy>` | Copy that replaces the English defaults (`Copied to the clipboard.`, `Done`).        |

It emits `close` `(event)` when the acknowledgement closes it. `parts/token-secret-dialog.vue` shows the wiring: `open` is derived from `secret !== null`, and closing sets `secret` to `null`.

### J. Confirmations and outcomes — `ConfirmDialog` (required)

Revoke asks in a danger `ConfirmDialog` that says what stops working and that it cannot be undone, then marks the row revoked and emits `revoke`. Delete asks the same way, removes the row and emits `delete`. The page that runs the request ends both in a success toast; a create, revoke or delete is not a deploy, so the toast carries no Edit or Redeploy. The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its tokens through props and emits every action; it fetches nothing and never makes a secret. `PersonalTokensToken`, `PersonalTokensCreateValues`, `PersonalTokensScopeField`, `PersonalTokensScopeOption`, `PersonalTokensSecret` and `PersonalTokensProps` are exported from `account-personal-tokens.vue`, and `sample.ts` holds the sample tokens and clock the block renders when `tokens` and `now` are left out (the tokens never while `loading` or `error` is set).

| Prop          | Type                           | What it does                                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokens`      | `PersonalTokensToken[]`        | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                                                                                                                                                  |
| `loading`     | `boolean`                      | A request is in flight. With no tokens it is the first load (the table shows its loading rows); with tokens Refresh spins.                                                                                                                                                    |
| `error`       | `ResourceErrorInput`           | Why the load failed, shown in the danger `Alert` with Retry that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `creating`    | `boolean`                      | The create request is in flight; the drawer's fields lock and its submit spins.                                                                                                                                                                                               |
| `createError` | `string`                       | Why the create request failed: a danger `Alert` at the top of the drawer, which stays open with the entries kept.                                                                                                                                                             |
| `scopeFields` | `PersonalTokensScopeField[]`   | Fields of a Scope group in the drawer, one `MultiSelect` each (`{ id, label, options, placeholder?, description?, required? }`); their picks travel in `scopes`.                                                                                                              |
| `revocable`   | `boolean`                      | Offers Revoke on a live row (default `true`); `false` for a credential that can only be deleted.                                                                                                                                                                              |
| `now`         | `Date`                         | The moment Status and the expiry hint count from.                                                                                                                                                                                                                             |
| `secret`      | `PersonalTokensSecret \| null` | `v-model:secret`: the token the create request returned; set, the reveal dialog opens; closing it sets `null`.                                                                                                                                                                |
| `defaultText` | `string`                       | Search text the filter starts with, shown as a free-text token.                                                                                                                                                                                                               |
| `labels`      | `PersonalTokensLabels`         | Copy that replaces the English defaults of `personal-tokens-copy.ts`, key by key.                                                                                                                                                                                             |

| Event     | Payload                                                            | When                                                                     |
| --------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `refresh` | `(event)`                                                          | Refresh.                                                                 |
| `retry`   | `(event)`                                                          | Retry in the error alert.                                                |
| `create`  | `(event, { name, description, expiresInDays, expiresAt, scopes })` | The drawer passed validation and was submitted.                          |
| `revoke`  | `(event, token)`                                                   | The revoke dialog was confirmed; the row already reads Revoked.          |
| `delete`  | `(event, token)`                                                   | The delete dialog was confirmed; the row is already gone from the table. |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import AccountPersonalTokens, {
    type PersonalTokensCreateValues,
    type PersonalTokensSecret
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
</script>

<template>
  <AccountPersonalTokens
    v-model:secret="secret"
    :tokens="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :creating="creating"
    :now="new Date()"
    @refresh="refresh"
    @retry="refresh"
    @create="create"
  />
</template>
```

Then delete `sample.ts` and its import.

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
- **Title:** `Personal tokens`. **Create:** `Create personal token` on the page, as the drawer title and on the footer submit.
- **Status:** `Active`, `Expires in 3 days`, `Expired`, `Revoked`. **Last used:** relative time, or `Never used`.
- **Reveal:** title `Copy your new token`; warning `Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost.`
- **Revoke:** title `Revoke token`; description `Scripts and tools that use “<name>” stop working right away. You cannot undo this.`; button `Revoke token`; toast `Token “<name>” revoked. Requests that use it are now refused.`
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
- Error: the list did not load (`error` is set); a danger Alert with the message and Retry replaces the table.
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
- `Empty` — No token yet: the heading stays and a flush card with an EmptyState and Create personal token replaces the controls row and the table.
- `NoMatch` — A search that matches no token: the filter keeps the token, Create token stays, and the table's ListState says No matching tokens with Clear filters.
- `Loading` — The first load: the controls row and the table shell with its loading rows, before the empty state can be decided.
- `Error` — The list could not load: a danger Alert with Retry in place of the table; Retry loads the tokens.
- `Created` — Right after Create: the one-time reveal Dialog with the warning, the masked secret with show and copy, and a confirmation that the token was copied.
- `ScopedCredentials` — Storage-style credentials: the create drawer adds a Scope group with a MultiSelect for buckets and one for permissions, the values travel in `scopes`, and rows offer Delete only, no Revoke.

Each variant is the same screen in another state: `get_block("account/account-personal-tokens", { variant })`, or the file under `blocks/account/account-personal-tokens/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-personal-tokens`.

- `blocks/account/account-personal-tokens/account-personal-tokens.vue` (`Default`)
- `blocks/account/account-personal-tokens/sample.ts`
- `blocks/account/account-personal-tokens/personal-tokens-copy.ts`
- `blocks/account/account-personal-tokens/parts/create-token-drawer.vue`
- `blocks/account/account-personal-tokens/parts/secret-once.vue`
- `blocks/account/account-personal-tokens/parts/token-secret-dialog.vue`
- `blocks/account/account-personal-tokens/parts/tokens-table.vue`
