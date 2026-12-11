# AccountPersonalTokens (`account/account-personal-tokens`)

> The Personal tokens page of the account settings: a `PageHeader` with Documentation and Create personal token, the view-table controls row (`PropertyFilter` over name, description and status, Refresh and Download CSV as `IconButton`s, `CollectionPreferences`) over a `DataTable` of tokens (name, description, `TableCellStatus` for Active, Expires in N days, Expired or Revoked, the expiry date, `TableCellTime` for last use and creation, `TableCellActions` with Revoke or Delete), all on one `useCollection`. Create opens a `Drawer` (name, description, expiry `Select` that states the date, or a custom date and time picked in a `DatePickerRoot` (the DatePicker) with `show-time`, and optional scope fields as `MultiSelect`s); a failed create shows a danger `Alert` in the drawer. The new secret appears once in the SecretOnce part: a `Dialog` with a warning `Alert`, a read-only `PasswordInput` and a `CopyButton`. Revoke and Delete go through `ConfirmDialog`, and their outcome is a toast. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-personal-tokens/account-personal-tokens.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-personal-tokens")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DatePickerRoot`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [Table](../../components/table.md), `TableCellActions`, `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-locale`, `use-shortcuts`, `utils/resource-error`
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

### B. Controls row — `PropertyFilter`, `Tooltip`, `IconButton`, `CollectionPreferences` (required)

The view-table controls row (`view/view-table`): a `PropertyFilter` bound with `v-bind="propertyFilterProps"` over name, description and status, then Refresh and Download CSV as outlined `IconButton`s with a `Tooltip` each (Download CSV writes every match through the table's `exportCsv`, disabled with no match), and `CollectionPreferences` bound with `v-bind="preferencesProps"` for page size and visible columns. Hidden when the account has no token.

### C. Token table — `Card`, `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `useCollection` (required)

One `useCollection` over the rows, `DataTable` bound with `v-bind="tableProps"` inside a flush `Card`. Columns: Name, Description (muted; `No description` when empty), Status, Expires, Last used, Created, and the row menu. Status uses `TableCellStatus`: Active (success), `Expires in N days` within 7 days (warning), Expired (danger), Revoked (neutral). Last used and Created use `TableCellTime` (relative time, exact time on the tooltip, the creator's avatar on Created); a token never used reads `Never used`.

### D. Row actions — `DropdownMenu` (required)

`TableCellActions` named after the token. A live token offers only Revoke; an expired or revoked one offers only Delete, which removes it from the list. A token cannot be edited or extended.

### E. No match and empty — `EmptyState` (required)

The table's `#empty` slot holds `No matching tokens` with Clear filters; an account without tokens shows `No personal tokens yet` with Create personal token in a flush `Card` instead of the controls row and the table.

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

| Prop               | Type      | What it does                                                                                             |
| ------------------ | --------- | -------------------------------------------------------------------------------------------------------- |
| `open`             | `boolean` | `v-model:open`, required. Only the acknowledgement sets it to `false`.                                   |
| `title`            | `string`  | The dialog title, naming what to copy: `Copy your new token`.                                            |
| `description`      | `string`  | One sentence under the title: what is ready and that this is the only time it shows.                     |
| `label`            | `string`  | The field label and the copy subject: `Token`, `Secret access key`. The copy announces `<label> copied`. |
| `value`            | `string`  | The secret, in full.                                                                                     |
| `warning`          | `string`  | The warning `Alert`: it cannot be shown again, and what to do if it is lost.                             |
| `acknowledgeLabel` | `string`  | The footer button before a copy (default `I copied it`); after a copy it reads `Done`.                   |
| `fieldId`          | `string`  | The secret field's id; a generated one when left out.                                                    |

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

- **Title:** `Personal tokens`. **Create:** `Create personal token` on the page, as the drawer title and on the footer submit.
- **Status:** `Active`, `Expires in 3 days`, `Expired`, `Revoked`. **Last used:** relative time, or `Never used`.
- **Reveal:** title `Copy your new token`; warning `Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost.`
- **Revoke:** title `Revoke token`; description `Scripts and tools that use “<name>” stop working right away. You cannot undo this.`; button `Revoke token`; toast `Token “<name>” revoked. Requests that use it are now refused.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- No `main` of its own (the layout's is the only one); the `PageHeader` title is the only `h1`.
- The `PropertyFilter` (Filter tokens) and every icon-only button carry an `aria-label`; the row menu is named `Actions for <token>`.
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

- `Default` — primary (the code below)
- `Empty` — No token yet: the heading stays and a flush card with an EmptyState and Create personal token replaces the controls row and the table.
- `NoMatch` — A search that matches no token: the filter keeps the token, Create token stays, and the table says No matching tokens with Clear filters.
- `Loading` — The first load: the controls row and the table shell with its loading rows, before the empty state can be decided.
- `Error` — The list could not load: a danger Alert with Retry in place of the table; Retry loads the tokens.
- `Created` — Right after Create: the one-time reveal Dialog with the warning, the masked secret with show and copy, and a confirmation that the token was copied.
- `ScopedCredentials` — Storage-style credentials: the create drawer adds a Scope group with a MultiSelect for buckets and one for permissions, the values travel in `scopes`, and rows offer Delete only, no Revoke.

Each variant is the same screen in another state: `get_block("account/account-personal-tokens", { variant })`, or the file under `blocks/account/account-personal-tokens/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import { type TableColumn } from '@aziontech/ui/table'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed, onMounted, ref, watch } from 'vue'

  import CreateTokenDrawer from './parts/create-token-drawer.vue'
  import TokenSecretDialog from './parts/token-secret-dialog.vue'
  import TokensControls from './parts/tokens-controls.vue'
  import TokensTable, { type PersonalTokensRow } from './parts/tokens-table.vue'
  import { sampleNow, sampleTokens } from './sample'

  /** One personal token of the signed-in person. */
  export interface PersonalTokensToken {
    /** Stable key. */
    id: string
    /** Display name. */
    name: string
    /** What the token is for; empty reads No description. */
    description: string
    /** When it was created. */
    createdAt: Date
    /** Who created it, shown under the creation time. */
    createdBy: string
    /** When it stops working. */
    expiresAt: Date
    /** The last request it signed, or null when it was never used. */
    lastUsedAt: Date | null
    /** Whether it was revoked. */
    revoked: boolean
  }

  /** What Create Personal Token sends: the name, the description and the lifetime in days. */
  export interface PersonalTokensCreateValues {
    /** Trimmed name, unique in the list. */
    name: string
    /** Trimmed description, may be empty. */
    description: string
    /** Days until the token expires, rounded up. */
    expiresInDays: number
    /** The moment the token expires; send it as an ISO 8601 string. */
    expiresAt: Date
    /** The values picked in each scope field, keyed by the field id; empty without `scopeFields`. */
    scopes: Record<string, string[]>
  }

  /** One option of a scope field. */
  export interface PersonalTokensScopeOption {
    /** Stable value sent in `scopes`. */
    value: string
    /** What the option reads. */
    label: string
  }

  /** A field of the create drawer that narrows what the credential reaches, such as buckets or permissions. */
  export interface PersonalTokensScopeField {
    /** Key of its values in `scopes`. */
    id: string
    /** The field label. */
    label: string
    /** The choices, picked with a MultiSelect. */
    options: PersonalTokensScopeOption[]
    /** Shown while nothing is picked. */
    placeholder?: string
    /** One sentence under the field. */
    description?: string
    /** At least one value must be picked. */
    required?: boolean
  }

  /** The token the create request returned, shown once in the reveal dialog. */
  export interface PersonalTokensSecret {
    /** The token's name. */
    name: string
    /** The secret value. */
    secret: string
  }

  export interface PersonalTokensProps {
    /** The tokens to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    tokens?: PersonalTokensToken[]
    /** A request is in flight: with no tokens it is the first load, with tokens a refresh. */
    loading?: boolean
    /** Why the tokens could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
    /** The create request is in flight; the drawer's fields lock and its submit spins. */
    creating?: boolean
    /** Why the create request failed; a danger alert in the drawer, which stays open with the entries kept. */
    createError?: string
    /** Scope fields the create drawer adds under a Scope group, for a credential limited to some resources. */
    scopeFields?: PersonalTokensScopeField[]
    /** Offers Revoke on a live row; false for a credential that can only be deleted. */
    revocable?: boolean
    /** The moment statuses, the expiry hint and the relative times count from. Left out, the sample clock with the sample, and the real time (read on mount) with your tokens. */
    now?: Date
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
  }

  const props = withDefaults(defineProps<PersonalTokensProps>(), {
    tokens: undefined,
    loading: false,
    error: '',
    creating: false,
    createError: '',
    scopeFields: () => [],
    revocable: true,
    now: undefined,
    defaultText: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    create: [event: Event, values: PersonalTokensCreateValues]
    revoke: [event: MouseEvent, token: PersonalTokensToken]
    delete: [event: MouseEvent, token: PersonalTokensToken]
  }>()

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { default: null })

  interface TokenStatus {
    label: string
    severity: TagSeverity
  }

  const DAY = 86_400_000
  const usesSample = computed(() => !props.tokens && !props.loading && !props.error)
  const mountedAt = ref(0)
  onMounted(() => {
    mountedAt.value = Date.now()
  })
  const referenceTime = computed(
    () => props.now?.getTime() ?? (usesSample.value ? sampleNow.getTime() : mountedAt.value)
  )
  const clock = computed(() => props.now ?? (usesSample.value ? sampleNow : undefined))
  const daysFrom = (days: number) => new Date(referenceTime.value + days * DAY)

  const { formatDate: formatLocaleDate } = useLocale()

  const formatDate = (date: Date) =>
    formatLocaleDate(date, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    })

  const source = computed<PersonalTokensToken[]>(
    () => props.tokens ?? (props.loading || props.error ? [] : sampleTokens)
  )
  const items = ref<PersonalTokensToken[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const statusOf = (token: PersonalTokensToken): TokenStatus => {
    if (token.revoked) return { label: 'Revoked', severity: 'neutral' }
    const left = Math.ceil((token.expiresAt.getTime() - referenceTime.value) / DAY)
    if (left <= 0) return { label: 'Expired', severity: 'danger' }
    if (left <= 7)
      return { label: `Expires in ${left} ${left === 1 ? 'day' : 'days'}`, severity: 'warning' }
    return { label: 'Active', severity: 'success' }
  }

  const rows = computed<PersonalTokensRow[]>(() =>
    items.value.map((token) => ({
      ...token,
      status: statusOf(token).label,
      expires: formatDate(token.expiresAt)
    }))
  )

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'description', header: 'Description', grow: 2, minWidth: 200 },
    { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 160, narrow: false },
    { accessorKey: 'expires', header: 'Expires', minWidth: 130 },
    { accessorKey: 'lastUsedAt', header: 'Last used', minWidth: 140 },
    { accessorKey: 'createdAt', header: 'Created', sortable: true, minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'description', label: 'Description' },
    {
      key: 'status',
      label: 'Status',
      options: [...new Set(rows.value.map((row) => row.status))].sort().map((value) => ({ value }))
    }
  ])

  const {
    paginationProps,
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    matchingItems,
    clearFilters
  } = useCollection({
    items: rows,
    columns,
    filtering: { fields: ['name', 'description', 'status'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: props.defaultText ? [{ operator: ':', value: props.defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'personal-tokens' }
  })

  const tokensTableEl = ref<InstanceType<typeof TokensTable> | null>(null)
  const exportCsv = () => tokensTableEl.value?.exportCsv()

  const loadFailed = computed(() => Boolean(props.error))
  const empty = computed<boolean>(() => !props.loading && status.value === 'no-match')
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view tokens",
          description: 'Ask an account owner for access to personal tokens.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )
  const refreshing = computed(() => props.loading && items.value.length > 0)

  const createOpen = ref(false)
  const submitting = computed(() => props.creating)

  const openCreate = () => {
    createOpen.value = true
  }

  watch(secretModel, (next) => {
    if (next) createOpen.value = false
  })

  const pending = ref<PersonalTokensToken | null>(null)
  const revokeOpen = ref(false)
  const deleteOpen = ref(false)

  const onAction = (value: DropdownMenuItemValue, row: PersonalTokensRow) => {
    pending.value = items.value.find((token) => token.id === row.id) ?? null
    if (value === 'revoke') revokeOpen.value = true
    if (value === 'delete') deleteOpen.value = true
  }

  const revoke = (event: MouseEvent) => {
    const token = pending.value
    if (!token) return
    items.value = items.value.map((item) =>
      item.id === token.id ? { ...item, revoked: true } : item
    )
    revokeOpen.value = false
    emit('revoke', event, token)
  }

  const remove = (event: MouseEvent) => {
    const token = pending.value
    if (!token) return
    items.value = items.value.filter((item) => item.id !== token.id)
    deleteOpen.value = false
    emit('delete', event, token)
  }
</script>

<template>
  <ConfigProvider
    :now="clock"
    class="flex flex-1 flex-col"
  >
    <div class="layout-boundary flex flex-1 flex-col">
      <div class="layout-column flex flex-1 flex-col">
        <PageHeader
          title="Personal tokens"
          description="Tokens let scripts and tools call the API as you. Each one is shown only once, right after you create it."
        >
          <template #actions>
            <Button
              label="Documentation"
              aria-label="Documentation (opens in a new tab)"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/personal-tokens"
              target="_blank"
            />
            <Button
              label="Create personal token"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="openCreate"
            />
          </template>
        </PageHeader>

        <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <TokensControls
            v-if="!loadFailed && (loading || status !== 'empty')"
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :loading="refreshing"
            :export-disabled="!matchingItems.length"
            @refresh="(event) => emit('refresh', event)"
            @export="exportCsv"
          />

          <Alert
            v-if="loadFailed && errorKind === 'generic'"
            severity="danger"
          >
            {{ errorMessage }}
            <template #actions>
              <Button
                label="Retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>
          <Card
            key="blocked"
            v-else-if="loadFailed"
            :padded="false"
            data-testid="account-personal-tokens__blocked"
            :data-type="errorKind"
          >
            <EmptyState
              size="medium"
              :icon="errorState.icon"
              :title="errorState.title"
              :description="errorState.description"
            />
          </Card>

          <Card
            key="card-1"
            v-else-if="!loading && status === 'empty'"
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                icon="az az-key"
                title="No personal tokens yet"
                description="Create a token to call the API from a script, a CI job or the CLI."
              >
                <template #actions>
                  <Button
                    label="Create personal token"
                    icon="az az-plus"
                    variant="secondary"
                    size="small"
                    @click="openCreate"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <TokensTable
            key="card-2"
            v-else
            ref="tokensTableEl"
            :data-empty="empty || undefined"
            class="data-[empty]:flex-1"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :status-of="statusOf"
            :revocable="revocable"
            @action="onAction"
            @clear="clearFilters"
          />
        </section>
      </div>

      <CreateTokenDrawer
        v-model:open="createOpen"
        :submitting="submitting"
        :error="createError"
        :scope-fields="scopeFields"
        :names="items.map((token) => token.name)"
        :format-date="formatDate"
        :days-from="daysFrom"
        @create="(event, values) => emit('create', event, values)"
      />

      <TokenSecretDialog v-model:secret="secretModel" />

      <ConfirmDialog
        v-model:open="revokeOpen"
        title="Revoke token"
        :description="`Scripts and tools that use “${pending?.name ?? ''}” stop working right away. You cannot undo this.`"
        confirm-label="Revoke token"
        size="small"
        @confirm="revoke"
      />

      <ConfirmDialog
        v-model:open="deleteOpen"
        title="Delete token"
        :description="`“${pending?.name ?? ''}” no longer works; deleting removes it from this list.`"
        confirm-label="Delete token"
        size="small"
        @confirm="remove"
      />
    </div>
  </ConfigProvider>
</template>
```

## `sample.ts`

```ts
import type { PersonalTokensScopeField, PersonalTokensToken } from './account-personal-tokens.vue'

const DAY = 86_400_000
const referenceTime = Date.UTC(2026, 10, 10, 12)
const daysFrom = (days: number) => new Date(referenceTime + days * DAY)

export const sampleNow = new Date(referenceTime)

export const sampleTokens: PersonalTokensToken[] = [
  {
    id: 'tok-7c1e',
    name: 'Local CLI',
    description: 'Development laptop',
    createdAt: daysFrom(-40),
    createdBy: 'grace.hall@example.com',
    expiresAt: daysFrom(50),
    lastUsedAt: daysFrom(-0.1),
    revoked: false
  },
  {
    id: 'tok-3a90',
    name: 'Deploy pipeline',
    description: 'CI job that publishes the storefront',
    createdAt: daysFrom(-85),
    createdBy: 'grace.hall@example.com',
    expiresAt: daysFrom(5),
    lastUsedAt: daysFrom(-1),
    revoked: false
  },
  {
    id: 'tok-b412',
    name: 'Infrastructure as code',
    description: 'Provider for the staging stack',
    createdAt: daysFrom(-120),
    createdBy: 'grace.hall@example.com',
    expiresAt: daysFrom(-30),
    lastUsedAt: daysFrom(-31),
    revoked: false
  },
  {
    id: 'tok-55d2',
    name: 'Nightly export',
    description: 'Retired reporting script',
    createdAt: daysFrom(-200),
    createdBy: 'grace.hall@example.com',
    expiresAt: daysFrom(160),
    lastUsedAt: null,
    revoked: true
  }
]

export const sampleStorageScopeFields: PersonalTokensScopeField[] = [
  {
    id: 'buckets',
    label: 'Buckets',
    placeholder: 'All buckets',
    description: 'Leave empty to reach every bucket of the account.',
    options: [
      { value: 'media-assets', label: 'media-assets' },
      { value: 'backups', label: 'backups' },
      { value: 'static-site', label: 'static-site' }
    ]
  },
  {
    id: 'capabilities',
    label: 'Permissions',
    placeholder: 'Choose permissions',
    required: true,
    options: [
      { value: 'listBuckets', label: 'List buckets' },
      { value: 'listFiles', label: 'List files' },
      { value: 'readFiles', label: 'Read files' },
      { value: 'writeFiles', label: 'Write files' },
      { value: 'deleteFiles', label: 'Delete files' }
    ]
  }
]
```

## `parts/create-token-drawer.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import type {
    PersonalTokensCreateValues,
    PersonalTokensScopeField
  } from '../account-personal-tokens.vue'

  const props = defineProps<{
    submitting: boolean
    error: string
    scopeFields: PersonalTokensScopeField[]
    names: string[]
    formatDate: (date: Date) => string
    daysFrom: (days: number) => Date
  }>()

  const emit = defineEmits<{ create: [event: Event, values: PersonalTokensCreateValues] }>()

  const open = defineModel<boolean>('open', { required: true })

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const DAY = 86_400_000
  const CUSTOM_EXPIRY = 'custom'
  const expiryOptions = [
    { value: '7', label: '7 days' },
    { value: '30', label: '30 days' },
    { value: '60', label: '60 days' },
    { value: '90', label: '90 days' },
    { value: '365', label: '1 year' },
    { value: CUSTOM_EXPIRY, label: 'Custom date and time' }
  ]
  const expiryLabel = (value: string) =>
    expiryOptions.find((option) => option.value === value)?.label ?? ''

  const form = reactive<{
    name: string
    description: string
    expiresIn: string
    expiresAt: Date | null
  }>({ name: '', description: '', expiresIn: '30', expiresAt: null })
  const errors = reactive({ name: '', expiresAt: '' })
  const scopes = ref<Record<string, string[]>>({})
  const scopeErrors = ref<Record<string, string>>({})
  const expiresAtEl = ref<InstanceType<typeof DatePickerRoot> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const customExpiry = computed(() => form.expiresIn === CUSTOM_EXPIRY)
  const earliestExpiry = computed(() => props.daysFrom(0))
  const expiryMoment = computed(() =>
    customExpiry.value ? form.expiresAt : props.daysFrom(Number(form.expiresIn))
  )
  const expiryHint = computed(() =>
    customExpiry.value
      ? 'Pick the date and time the token stops working.'
      : `The token stops working on ${props.formatDate(props.daysFrom(Number(form.expiresIn)))}. Create a new one before then.`
  )

  const leaveGuard = useLeaveGuard(() => ({ form, scopes: scopes.value }), {
    enabled: () => open.value && !props.submitting,
    onDiscard: (baseline) => {
      Object.assign(form, baseline.form)
      scopes.value = baseline.scopes
    }
  })
  const requestOpen = async (next: boolean) => {
    if (next) open.value = true
    else if (await leaveGuard.confirmLeave()) open.value = false
  }

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, { name: '', description: '', expiresIn: '30', expiresAt: null })
    errors.name = ''
    errors.expiresAt = ''
    scopes.value = Object.fromEntries(props.scopeFields.map((field) => [field.id, []]))
    scopeErrors.value = {}
    leaveGuard.commit()
  })

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const submit = (event: Event) => {
    if (props.submitting) return
    const name = form.name.trim()
    if (!name) errors.name = 'This field is required.'
    else if (props.names.some((other) => other.toLowerCase() === name.toLowerCase())) {
      errors.name = 'A token with this name already exists. Use another name.'
    } else errors.name = ''
    const now = props.daysFrom(0).getTime()
    const expiresAt = expiryMoment.value
    if (!expiresAt) errors.expiresAt = 'Pick the date and time the token expires.'
    else if (expiresAt.getTime() <= now) errors.expiresAt = 'Pick a date and time in the future.'
    else errors.expiresAt = ''
    scopeErrors.value = Object.fromEntries(
      props.scopeFields
        .filter((field) => field.required && !scopes.value[field.id]?.length)
        .map((field) => [field.id, `Choose at least one ${field.label.toLowerCase()}.`])
    )
    if (errors.name) {
      focusById('token-name')
      return
    }
    if (!expiresAt || errors.expiresAt) {
      nextTick(() => expiresAtEl.value?.focus())
      return
    }
    const firstScope = Object.keys(scopeErrors.value)[0]
    if (firstScope) {
      focusById(`token-scope-${firstScope}`)
      return
    }
    emit('create', event, {
      name,
      description: form.description.trim(),
      expiresInDays: Math.ceil((expiresAt.getTime() - now) / DAY),
      expiresAt,
      scopes: Object.fromEntries(
        props.scopeFields.map((field) => [field.id, [...(scopes.value[field.id] ?? [])]])
      )
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create personal token',
    group: 'Drawer',
    element: formEl,
    when: () => open.value && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="open"
    size="large"
    side="end"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Create personal token"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>Create personal token</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              The token acts as you, with your permissions, until it expires or you revoke it.
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <Alert
            v-if="error"
            class="mb-(--spacing-lg)"
            severity="danger"
            title="The token wasn't created."
            :label="error"
          />
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">Create personal token</legend>
            <SettingsGroup
              label="General"
              hint="How you will recognise the token in this list."
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  required
                  :invalid="!!errors.name"
                >
                  <Field.Label for="token-name">Name</Field.Label>
                  <Input
                    id="token-name"
                    v-model="form.name"
                    placeholder="deploy-pipeline"
                    autocomplete="off"
                    @update:model-value="errors.name = ''"
                  />
                  <Field.Description>{{
                    errors.name || 'Name it after where it is used, such as the job or the tool.'
                  }}</Field.Description>
                </Field>
                <Field>
                  <Field.Label for="token-description">Description</Field.Label>
                  <Textarea
                    id="token-description"
                    v-model="form.description"
                    :rows="3"
                  />
                </Field>
              </div>
            </SettingsGroup>
            <SettingsGroup
              label="Expiration"
              hint="Shorter is safer. A token cannot be extended."
            >
              <Field>
                <Field.Label for="token-expiry">Expires in</Field.Label>
                <Select
                  :options="expiryOptions"
                  v-model="form.expiresIn"
                  size="large"
                  class="w-full"
                  :display-value="expiryLabel"
                >
                  <Select.Trigger
                    id="token-expiry"
                    aria-describedby="token-expiry-hint"
                  />
                  <Select.Content />
                </Select>
                <FieldDescription id="token-expiry-hint">{{ expiryHint }}</FieldDescription>
              </Field>
              <Field
                v-if="customExpiry"
                required
                :invalid="!!errors.expiresAt"
              >
                <Field.Label>Expires at</Field.Label>
                <DatePickerRoot
                  ref="expiresAtEl"
                  v-model="form.expiresAt"
                  show-time
                  size="large"
                  :min="earliestExpiry"
                  @update:model-value="errors.expiresAt = ''"
                />
                <Field.Error v-if="errors.expiresAt">{{ errors.expiresAt }}</Field.Error>
              </Field>
            </SettingsGroup>
            <SettingsGroup
              v-if="scopeFields.length"
              label="Scope"
              hint="What it can reach. Leave out what it does not need."
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  v-for="field in scopeFields"
                  :key="field.id"
                  :required="field.required"
                  :invalid="!!scopeErrors[field.id]"
                >
                  <Field.Label :for="`token-scope-${field.id}`">{{ field.label }}</Field.Label>
                  <MultiSelect
                    v-model="scopes[field.id]"
                    :options="field.options"
                    :placeholder="field.placeholder"
                    size="large"
                    class="w-full"
                  >
                    <MultiSelect.Trigger
                      :id="`token-scope-${field.id}`"
                      :aria-label="field.label"
                    />
                    <MultiSelect.Content />
                  </MultiSelect>
                  <Field.Description v-if="!scopeErrors[field.id] && field.description">{{
                    field.description
                  }}</Field.Description>
                  <Field.Error v-if="scopeErrors[field.id]">{{
                    scopeErrors[field.id]
                  }}</Field.Error>
                </Field>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              label="Cancel"
              variant="outline"
              size="medium"
              type="button"
              :disabled="submitting"
              @click="requestOpen(false)"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="submitting"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              Create personal token
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
  <ConfirmDialog
    v-bind="leaveGuard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="leaveGuard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="leaveGuard.keepEditing"
      />
      <Button
        :label="leaveGuard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="leaveGuard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```

## `parts/secret-once.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import CopyButton from '@aziontech/ui/copy-button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PasswordInput from '@aziontech/ui/password-input'
  import { computed, ref, useId } from 'vue'

  export interface SecretOnceProps {
    /** The dialog title, naming what to copy: `Copy your new token`. */
    title: string
    /** One sentence under the title: what is ready and that this is the only time it shows. */
    description: string
    /** The field label and the copy button's subject: `Token`, `Secret access key`. */
    label: string
    /** The secret, shown in full this once. */
    value: string
    /** The warning that it cannot be shown again, and what to do if it is lost. */
    warning: string
    /** The acknowledgement before closing; after a copy it reads Done. */
    acknowledgeLabel?: string
    /** The secret field's id; a generated one when left out. */
    fieldId?: string
  }

  const props = withDefaults(defineProps<SecretOnceProps>(), {
    acknowledgeLabel: 'I copied it',
    fieldId: undefined
  })

  const emit = defineEmits<{
    close: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const generatedId = useId()
  const inputId = computed(() => props.fieldId ?? generatedId)
  const copied = ref(false)
  const acknowledge = (event: MouseEvent) => {
    open.value = false
    copied.value = false
    emit('close', event)
  }
</script>

<template>
  <Dialog
    :open="open"
    size="medium"
    :dismissible="false"
    :closable="false"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <DialogTitle>{{ title }}</DialogTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DialogDescription>{{ description }}</DialogDescription>
          <Alert
            severity="warning"
            size="small"
            :label="warning"
          />
          <Field>
            <Field.Label :for="inputId">{{ label }}</Field.Label>
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <div class="min-w-0 grow">
                <PasswordInput
                  :id="inputId"
                  :model-value="value"
                  readonly
                  autocomplete="off"
                  class="w-full"
                />
              </div>
              <CopyButton
                :value="value"
                variant="outline"
                size="large"
                :aria-label="`Copy ${label.toLowerCase()}`"
                :copied-label="`${label} copied`"
                @copy="copied = true"
              />
            </div>
            <p
              v-if="copied"
              class="text-body-xs text-(--text-muted)"
              aria-hidden="true"
            >
              Copied to the clipboard.
            </p>
          </Field>
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end">
          <Button
            :label="copied ? 'Done' : acknowledgeLabel"
            variant="primary"
            size="medium"
            @click="acknowledge"
          />
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
```

## `parts/token-secret-dialog.vue`

```ts
<script setup lang="ts">
  import { computed } from 'vue'

  import type { PersonalTokensSecret } from '../account-personal-tokens.vue'
  import SecretOnce from './secret-once.vue'

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { required: true })

  const open = computed({
    get: () => secretModel.value !== null,
    set: (next: boolean) => {
      if (!next) secretModel.value = null
    }
  })
  const revealed = computed(() => secretModel.value ?? { name: '', secret: '' })
</script>

<template>
  <SecretOnce
    v-model:open="open"
    title="Copy your new token"
    :description="`“${revealed.name}” is ready. This is the only time the token is shown.`"
    label="Token"
    field-id="token-secret"
    :value="revealed.secret"
    warning="Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost."
    acknowledge-label="I copied the token"
  />
</template>
```

## `parts/tokens-controls.vue`

```ts
<script setup lang="ts">
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import IconButton from '@aziontech/ui/icon-button'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import Tooltip from '@aziontech/ui/tooltip'
  import type {
    CollectionPreferencesProps,
    CollectionPropertyFilterProps
  } from '@aziontech/ui/use-collection'

  export interface TokensControlsProps {
    /** The filter bindings from the collection. */
    propertyFilterProps: CollectionPropertyFilterProps
    /** The preferences bindings from the collection. */
    preferencesProps: CollectionPreferencesProps
    /** A request is in flight; the Refresh button spins. */
    loading: boolean
    /** No token matches; Download CSV is disabled. */
    exportDisabled: boolean
  }

  defineProps<TokensControlsProps>()

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    export: [event: MouseEvent]
  }>()
</script>

<template>
  <header class="flex flex-wrap items-start gap-(--layout-group-gap)">
    <div class="flex min-w-0 grow basis-(--container-2xs)">
      <PropertyFilter
        v-bind="propertyFilterProps"
        placeholder="Filter tokens"
        aria-label="Filter tokens"
      />
    </div>
    <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
      <Tooltip
        content="Refresh"
        class="shrink-0"
      >
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="loading"
          aria-label="Refresh"
          @click="(event: MouseEvent) => emit('refresh', event)"
        />
      </Tooltip>
      <Tooltip
        content="Download CSV"
        class="shrink-0"
      >
        <IconButton
          icon="az az-download"
          variant="outline"
          size="medium"
          :disabled="exportDisabled"
          aria-label="Download CSV"
          @click="(event: MouseEvent) => emit('export', event)"
        />
      </Tooltip>
      <CollectionPreferences
        v-bind="preferencesProps"
        title="Table preferences"
      />
    </div>
  </header>
</template>
```

## `parts/tokens-table.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  import type { PersonalTokensToken } from '../account-personal-tokens.vue'

  /** One row of the tokens table. */
  export type PersonalTokensRow = PersonalTokensToken & { status: string; expires: string }

  const props = defineProps<{
    tableProps: CollectionTableProps<PersonalTokensRow, TableColumn>
    paginationProps: CollectionPaginationProps
    loading: boolean
    statusOf: (token: PersonalTokensToken) => { label: string; severity: TagSeverity }
    revocable: boolean
  }>()

  const emit = defineEmits<{
    action: [value: DropdownMenuItemValue, row: PersonalTokensRow]
    clear: []
  }>()

  const removalOf = (row: PersonalTokensRow): DropdownMenuItemValue =>
    props.revocable && !row.revoked && row.status !== 'Expired' ? 'revoke' : 'delete'

  const tokensTableEl = ref<TableExposed<PersonalTokensRow> | null>(null)

  defineExpose({
    exportCsv: () => tokensTableEl.value?.exportCsv({ filename: 'personal-tokens.csv' })
  })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        ref="tokensTableEl"
        v-bind="tableProps"
        :loading="loading"
        sortable
        :bordered="false"
        aria-label="Personal tokens"
        @row-remove="(_event, row) => emit('action', removalOf(row), row)"
      >
        <template #cell-name="{ row, value }">
          <div class="flex min-w-0 flex-col">
            <span class="truncate text-body-sm text-(--text-default)">{{ value }}</span>
            <div
              aria-hidden="true"
              data-slot="narrow-summary"
              class="mt-(--spacing-2xs) w-fit sm:hidden"
            >
              <TableCellStatus
                :label="row.status"
                :severity="statusOf(row).severity"
              />
            </div>
          </div>
        </template>
        <template #cell-description="{ value }">
          <span
            v-if="value"
            class="truncate text-body-sm text-(--text-muted)"
            >{{ value }}</span
          >
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >No description</span
          >
        </template>
        <template #cell-status="{ row }">
          <TableCellStatus
            :label="row.status"
            :severity="statusOf(row).severity"
          />
        </template>
        <template #cell-expires="{ row, value }">
          <span
            class="text-body-sm text-(--text-default) data-[ended]:text-(--text-muted)"
            :data-ended="row.revoked || row.status === 'Expired' || null"
            >{{ value }}</span
          >
        </template>
        <template #cell-lastUsedAt="{ value }">
          <TableCellTime
            v-if="value"
            :value="value"
          />
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >Never used</span
          >
        </template>
        <template #cell-createdAt="{ row }">
          <TableCellTime
            :value="row.createdAt"
            :author="row.createdBy"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">Actions</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(_event, value) => emit('action', value, row)"
          >
            <DropdownMenu.Group
              key="dropdown-menu.group-1"
              v-if="revocable && !row.revoked && row.status !== 'Expired'"
            >
              <DropdownMenu.Item
                value="revoke"
                label="Revoke"
                severity="danger"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group
              key="dropdown-menu.group-2"
              v-else
            >
              <DropdownMenu.Item
                value="delete"
                label="Delete"
                severity="danger"
              />
            </DropdownMenu.Group>
          </TableCellActions>
        </template>
        <template #empty>
          <EmptyState
            size="small"
            icon="az az-search"
            title="No matching tokens"
            description="No token matches these filters."
          >
            <template #actions>
              <Button
                label="Clear filters"
                variant="outline"
                size="small"
                @click="emit('clear')"
              />
            </template>
          </EmptyState>
        </template>
        <template #pagination>
          <DataTablePagination
            v-bind="paginationProps"
            manual
          />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
```
