# AccountPersonalTokens (`account/account-personal-tokens`)

> The Personal tokens page of the account settings: a `PageHeader` with Documentation and Create personal token, the view-table controls row (`PropertyFilter` over name, description and status, Refresh and Download CSV as `IconButton`s, `CollectionPreferences`) over a `DataTable` of tokens (name, description, `TableCellStatus` for Active, Expires in N days, Expired or Revoked, the expiry date, `TableCellTime` for last use and creation, `TableCellActions` with Revoke or Delete), all on one `useCollection`. Create opens a `Drawer` (name, description, expiry `Select` that states the date, or a custom date and time picked in a `DatePickerRoot` (the DatePicker) with `show-time`), and the new secret appears once in a `Dialog` with a warning `Alert`, a read-only `PasswordInput` and a `CopyButton`. Revoke and Delete go through `ConfirmDialog`, and their outcome is a toast. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-personal-tokens/account-personal-tokens.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-personal-tokens")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfigProvider](../../components/config-provider.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DatePickerRoot`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldDescription`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PasswordInput](../../components/password-input.md), [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [Table](../../components/table.md), `TableCellActions`, `TableCellStatus`, `TableCellTime`, [Textarea](../../components/textarea.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

personal tokens; personal access tokens; api tokens; api keys; access tokens; create token; revoke token; copy token once; token expiration; date and time field in a form; expiry date picker; tokens pessoais; token de acesso; chaves de api; criar token; revogar token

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

One `useCollection` over the rows, `DataTable` bound with `v-bind="tableProps"` inside a flush `Card`. Columns: Name, Description (muted; `No description` when empty), Status, Expires, Last used, Created, and the row menu. Status uses `TableCellStatus`: Active (success), `Expires in N days` within 7 days (warning), Expired (danger), Revoked (secondary). Last used and Created use `TableCellTime` (relative time, exact time on the tooltip, the creator's avatar on Created); a token never used reads `Never used`.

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

### I. One-time reveal — `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PasswordInput`, `CopyButton` (required)

When the page sets `v-model:secret` to what the create request returned, the drawer closes and a `Dialog` opens: the token's name, a warning `Alert` that this is the only time the secret is shown, the secret in a read-only `PasswordInput` (masked, with show) and a `CopyButton` beside it. The `CopyButton` announces `Token copied` (its `copied-label`), the only announcement; a muted line repeats `Copied to the clipboard.` for sighted users, hidden from assistive technology, and the footer button changes from `I copied the token` to `Done`. The dialog is `:dismissible="false"` and `:closable="false"`: Escape, an overlay tap and a header close button would lose the secret for good, so only the footer button closes it, and focus opens on the token field, not on a close control. Closing sets `secret` back to `null`, which clears it from memory.

### J. Confirmations and outcomes — `ConfirmDialog` (required)

Revoke asks in a danger `ConfirmDialog` that says what stops working and that it cannot be undone, then marks the row revoked and emits `revoke`. Delete asks the same way, removes the row and emits `delete`. The page that runs the request ends both in a success toast; a create, revoke or delete is not a deploy, so the toast carries no Edit or Redeploy. The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its tokens through props and emits every action; it fetches nothing and never makes a secret. `PersonalTokensToken`, `PersonalTokensCreateValues`, `PersonalTokensSecret` and `PersonalTokensProps` are exported from `account-personal-tokens.vue`, and `sample.ts` holds the sample tokens and clock the block renders when `tokens` and `now` are left out (the tokens never while `loading` or `error` is set).

| Prop          | Type                           | What it does                                                                                                               |
| ------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `tokens`      | `PersonalTokensToken[]`        | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.               |
| `loading`     | `boolean`                      | A request is in flight. With no tokens it is the first load (the table shows its loading rows); with tokens Refresh spins. |
| `error`       | `string`                       | Why the load failed, shown in the danger `Alert` with Retry that replaces the controls and the table.                      |
| `creating`    | `boolean`                      | The create request is in flight; the drawer's fields lock and its submit spins.                                            |
| `now`         | `Date`                         | The moment Status and the expiry hint count from.                                                                          |
| `secret`      | `PersonalTokensSecret \| null` | `v-model:secret`: the token the create request returned; set, the reveal dialog opens; closing it sets `null`.             |
| `defaultText` | `string`                       | Search text the filter starts with, shown as a free-text token.                                                            |

| Event     | Payload                                                    | When                                                                     |
| --------- | ---------------------------------------------------------- | ------------------------------------------------------------------------ |
| `refresh` | `(event)`                                                  | Refresh.                                                                 |
| `retry`   | `(event)`                                                  | Retry in the error alert.                                                |
| `create`  | `(event, { name, description, expiresInDays, expiresAt })` | The drawer passed validation and was submitted.                          |
| `revoke`  | `(event, token)`                                           | The revoke dialog was confirmed; the row already reads Revoked.          |
| `delete`  | `(event, token)`                                           | The delete dialog was confirmed; the row is already gone from the table. |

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

- Show the secret once, masked by default, with a copy button and a warning that says it will not be shown again.
- Say the exact expiry date while the person picks the duration.
- Warn in the Status column a week before a token expires.
- Revoke behind a confirmation that names the token and what breaks.

## Don't

- Don't show a secret, or part of one, in the list.
- Don't let a token be edited or extended; create a new one.
- Don't offer Delete on a live token; revoke it first.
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
- NoMatch: `defaultText="kubernetes"`, a search that matches no token; the table says No matching tokens with Clear filters.

## Related

- `view/view-table` — the list page this one follows.
- `create/create-drawer` — the drawer pattern behind Create.
- `account/account-team-permissions` — who can do what; tokens act with the creator's permissions.
- `account/account-activity-history` — where token creation and revocation are audited.

## Variants

- `Default` — primary (the code below)
- `Empty` — No token yet: the heading stays and a flush card with an EmptyState and Create personal token replaces the controls row and the table.
- `NoMatch` — A search that matches no token: the filter keeps the token, Create token stays, and the table says No matching tokens with Clear filters.
- `Loading` — The first load: the controls row and the table shell with its loading rows, before the empty state can be decided.
- `Error` — The list could not load: a danger Alert with Retry in place of the table; Retry loads the tokens.
- `Created` — Right after Create: the one-time reveal Dialog with the warning, the masked secret with show and copy, and a confirmation that the token was copied.

Each variant is the same screen in another state: `get_block("account/account-personal-tokens", { variant })`, or the file under `blocks/account/account-personal-tokens/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { type TableColumn } from '@aziontech/ui/table'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref, watch } from 'vue'

  import CreateTokenDrawer from './parts/create-token-drawer.vue'
  import TokenSecretDialog from './parts/token-secret-dialog.vue'
  import TokensTable, { type PersonalTokensRow } from './parts/tokens-table.vue'
  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './personal-tokens-copy'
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
  }

  /** The token the create request returned, shown once in the reveal dialog. */
  export interface PersonalTokensSecret {
    /** The token's name. */
    name: string
    /** The secret value. */
    secret: string
  }

  /** The page's own copy; any key replaces the English default. */
  export type PersonalTokensLabels = Partial<PersonalTokensCopy>

  export interface PersonalTokensProps {
    /** The tokens to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    tokens?: PersonalTokensToken[]
    /** A request is in flight: with no tokens it is the first load, with tokens a refresh. */
    loading?: boolean
    /** Why the tokens could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** The create request is in flight; the drawer's fields lock and its submit spins. */
    creating?: boolean
    /** The moment statuses, the expiry hint and the relative times count from. Left out, the sample clock with the sample, the real clock with your tokens. */
    now?: Date
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: PersonalTokensLabels
  }

  const props = withDefaults(defineProps<PersonalTokensProps>(), {
    tokens: undefined,
    loading: false,
    error: '',
    creating: false,
    now: undefined,
    defaultText: '',
    labels: () => ({})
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

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const DAY = 86_400_000
  const referenceTime = computed(() => (props.now ?? sampleNow).getTime())
  const clock = computed(
    () => props.now ?? (props.tokens || props.loading || props.error ? undefined : sampleNow)
  )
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
    if (token.revoked) return { label: copy.value.statusRevoked, severity: 'neutral' }
    const left = Math.ceil((token.expiresAt.getTime() - referenceTime.value) / DAY)
    if (left <= 0) return { label: copy.value.statusExpired, severity: 'danger' }
    if (left <= 7) return { label: copy.value.statusExpiresIn(left), severity: 'warning' }
    return { label: copy.value.statusActive, severity: 'success' }
  }

  const rows = computed<PersonalTokensRow[]>(() =>
    items.value.map((token) => ({
      ...token,
      status: statusOf(token).label,
      expires: formatDate(token.expiresAt)
    }))
  )

  const columns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.name,
      sortable: true,
      principal: true,
      hideable: false
    },
    { accessorKey: 'description', header: copy.value.descriptionColumn, grow: 2, minWidth: 200 },
    {
      accessorKey: 'status',
      header: copy.value.status,
      sortable: true,
      minWidth: 160,
      narrow: false
    },
    { accessorKey: 'expires', header: copy.value.expires, minWidth: 130 },
    { accessorKey: 'lastUsedAt', header: copy.value.lastUsed, minWidth: 140 },
    { accessorKey: 'createdAt', header: copy.value.created, sortable: true, minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ])

  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: copy.value.name },
    { key: 'description', label: copy.value.descriptionColumn },
    {
      key: 'status',
      label: copy.value.status,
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

  const loadFailed = computed(() => props.error !== '')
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
  <ConfigProvider :now="clock">
    <div class="layout-boundary">
      <div class="layout-column flex flex-col">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <Button
              :label="copy.documentation"
              :aria-label="copy.documentationAriaLabel"
              icon="az az-book"
              variant="outline"
              size="medium"
              href="https://example.com/docs/personal-tokens"
              target="_blank"
            />
            <Button
              :label="copy.createToken"
              icon="az az-plus"
              variant="primary"
              size="medium"
              @click="openCreate"
            />
          </template>
        </PageHeader>

        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-group-gap)">
          <header
            v-if="!loadFailed && (loading || status !== 'empty')"
            class="flex flex-wrap items-start gap-(--layout-group-gap)"
          >
            <div class="flex min-w-0 grow basis-(--container-2xs)">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :placeholder="copy.filterPlaceholder"
                :aria-label="copy.filterAriaLabel"
              />
            </div>
            <div class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs)">
              <Tooltip
                :content="copy.refresh"
                class="shrink-0"
              >
                <IconButton
                  icon="az az-refresh"
                  variant="outline"
                  size="medium"
                  :loading="refreshing"
                  :aria-label="copy.refresh"
                  @click="emit('refresh', $event)"
                />
              </Tooltip>
              <Tooltip
                :content="copy.downloadCsv"
                class="shrink-0"
              >
                <IconButton
                  icon="az az-download"
                  variant="outline"
                  size="medium"
                  :disabled="!matchingItems.length"
                  :aria-label="copy.downloadCsv"
                  @click="exportCsv"
                />
              </Tooltip>
              <CollectionPreferences
                v-bind="preferencesProps"
                :title="copy.tablePreferences"
              />
            </div>
          </header>

          <Alert
            v-if="loadFailed"
            severity="danger"
          >
            {{ error }}
            <template #actions>
              <Button
                :label="copy.retry"
                variant="secondary"
                size="small"
                @click="emit('retry', $event)"
              />
            </template>
          </Alert>

          <Card
            key="card-1"
            v-else-if="!loading && status === 'empty'"
            :padded="false"
          >
            <template #default>
              <EmptyState
                size="medium"
                icon="az az-key"
                :title="copy.emptyTitle"
                :description="copy.emptyDescription"
              >
                <template #actions>
                  <Button
                    :label="copy.createToken"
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
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :status-of="statusOf"
            :labels="labels"
            @action="onAction"
            @clear="clearFilters"
          />
        </section>
      </div>

      <CreateTokenDrawer
        v-model:open="createOpen"
        :submitting="submitting"
        :names="items.map((token) => token.name)"
        :format-date="formatDate"
        :days-from="daysFrom"
        :labels="labels"
        @create="(event, values) => emit('create', event, values)"
      />

      <TokenSecretDialog
        v-model:secret="secretModel"
        :labels="labels"
      />

      <ConfirmDialog
        v-model:open="revokeOpen"
        :title="copy.revokeTitle"
        :description="copy.revokeDescription(pending?.name ?? '')"
        :confirm-label="copy.revokeConfirm"
        size="small"
        @confirm="revoke"
      />

      <ConfirmDialog
        v-model:open="deleteOpen"
        :title="copy.deleteTitle"
        :description="copy.deleteDescription(pending?.name ?? '')"
        :confirm-label="copy.deleteConfirm"
        size="small"
        @confirm="remove"
      />
    </div>
  </ConfigProvider>
</template>
```

## `sample.ts`

```ts
import type { PersonalTokensToken } from './account-personal-tokens.vue'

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
```

## `personal-tokens-copy.ts`

```ts
export const PERSONAL_TOKENS_COPY = {
  title: 'Personal tokens',
  description:
    'Tokens let scripts and tools call the API as you. Each one is shown only once, right after you create it.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createToken: 'Create personal token',
  filterPlaceholder: 'Filter tokens',
  filterAriaLabel: 'Filter tokens',
  refresh: 'Refresh',
  downloadCsv: 'Download CSV',
  tablePreferences: 'Table preferences',
  retry: 'Retry',
  emptyTitle: 'No personal tokens yet',
  emptyDescription: 'Create a token to call the API from a script, a CI job or the CLI.',

  name: 'Name',
  descriptionColumn: 'Description',
  status: 'Status',
  expires: 'Expires',
  lastUsed: 'Last used',
  created: 'Created',
  statusRevoked: 'Revoked',
  statusExpired: 'Expired',
  statusExpiresIn: (days: number) => `Expires in ${days} ${days === 1 ? 'day' : 'days'}`,
  statusActive: 'Active',

  revokeTitle: 'Revoke token',
  revokeDescription: (name: string) =>
    `Scripts and tools that use “${name}” stop working right away. You cannot undo this.`,
  revokeConfirm: 'Revoke token',
  deleteTitle: 'Delete token',
  deleteDescription: (name: string) =>
    `“${name}” no longer works; deleting removes it from this list.`,
  deleteConfirm: 'Delete token',

  tableAriaLabel: 'Personal tokens',
  noDescription: 'No description',
  neverUsed: 'Never used',
  actions: 'Actions',
  revoke: 'Revoke',
  delete: 'Delete',
  noMatchTitle: 'No matching tokens',
  noMatchDescription: 'No token matches these filters.',
  clearFilters: 'Clear filters',

  drawerDescription:
    'The token acts as you, with your permissions, until it expires or you revoke it.',
  shortcutGroup: 'Drawer',
  general: 'General',
  generalHint: 'How you will recognise the token in this list.',
  nameField: 'Name',
  namePlaceholder: 'deploy-pipeline',
  nameHint: 'Name it after where it is used, such as the job or the tool.',
  descriptionField: 'Description',
  expiration: 'Expiration',
  expirationHint: 'Shorter is safer. A token cannot be extended.',
  expiresIn: 'Expires in',
  expiresAt: 'Expires at',
  expiry7Days: '7 days',
  expiry30Days: '30 days',
  expiry60Days: '60 days',
  expiry90Days: '90 days',
  expiry1Year: '1 year',
  expiryCustom: 'Custom date and time',
  expiryCustomHint: 'Pick the date and time the token stops working.',
  expiryHint: (date: string) => `The token stops working on ${date}. Create a new one before then.`,
  cancel: 'Cancel',
  required: 'This field is required.',
  nameTaken: 'A token with this name already exists. Use another name.',
  expiresAtRequired: 'Pick the date and time the token expires.',
  expiresAtPast: 'Pick a date and time in the future.',

  secretTitle: 'Copy your new token',
  secretReady: (name: string) => `“${name}” is ready. This is the only time the token is shown.`,
  secretWarning:
    'Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost.',
  secretField: 'Token',
  copyToken: 'Copy token',
  tokenCopied: 'Token copied',
  copiedToClipboard: 'Copied to the clipboard.',
  done: 'Done',
  iCopiedToken: 'I copied the token'
}

export type PersonalTokensCopy = typeof PERSONAL_TOKENS_COPY
```

## `parts/create-token-drawer.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import type { PersonalTokensCreateValues } from '../account-personal-tokens.vue'
  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from '../personal-tokens-copy'

  const props = withDefaults(
    defineProps<{
      submitting: boolean
      names: string[]
      formatDate: (date: Date) => string
      daysFrom: (days: number) => Date
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<PersonalTokensCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ create: [event: Event, values: PersonalTokensCreateValues] }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const DAY = 86_400_000
  const CUSTOM_EXPIRY = 'custom'
  const expiryOptions = computed(() => [
    { value: '7', label: copy.value.expiry7Days },
    { value: '30', label: copy.value.expiry30Days },
    { value: '60', label: copy.value.expiry60Days },
    { value: '90', label: copy.value.expiry90Days },
    { value: '365', label: copy.value.expiry1Year },
    { value: CUSTOM_EXPIRY, label: copy.value.expiryCustom }
  ])
  const expiryLabel = (value: string) =>
    expiryOptions.value.find((option) => option.value === value)?.label ?? ''

  const form = reactive<{
    name: string
    description: string
    expiresIn: string
    expiresAt: Date | null
  }>({ name: '', description: '', expiresIn: '30', expiresAt: null })
  const errors = reactive({ name: '', expiresAt: '' })
  const expiresAtEl = ref<InstanceType<typeof DatePickerRoot> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const customExpiry = computed(() => form.expiresIn === CUSTOM_EXPIRY)
  const earliestExpiry = computed(() => props.daysFrom(0))
  const expiryMoment = computed(() =>
    customExpiry.value ? form.expiresAt : props.daysFrom(Number(form.expiresIn))
  )
  const expiryHint = computed(() =>
    customExpiry.value
      ? copy.value.expiryCustomHint
      : copy.value.expiryHint(props.formatDate(props.daysFrom(Number(form.expiresIn))))
  )

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, { name: '', description: '', expiresIn: '30', expiresAt: null })
    errors.name = ''
    errors.expiresAt = ''
  })

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const submit = (event: Event) => {
    if (props.submitting) return
    const name = form.name.trim()
    if (!name) errors.name = copy.value.required
    else if (props.names.some((other) => other.toLowerCase() === name.toLowerCase())) {
      errors.name = copy.value.nameTaken
    } else errors.name = ''
    const now = props.daysFrom(0).getTime()
    const expiresAt = expiryMoment.value
    if (!expiresAt) errors.expiresAt = copy.value.expiresAtRequired
    else if (expiresAt.getTime() <= now) errors.expiresAt = copy.value.expiresAtPast
    else errors.expiresAt = ''
    if (errors.name) {
      focusById('token-name')
      return
    }
    if (!expiresAt || errors.expiresAt) {
      nextTick(() => expiresAtEl.value?.focus())
      return
    }
    emit('create', event, {
      name,
      description: form.description.trim(),
      expiresInDays: Math.ceil((expiresAt.getTime() - now) / DAY),
      expiresAt
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.createToken,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.createToken"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.createToken }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.drawerDescription }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.createToken }}</legend>
            <SettingsGroup
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  required
                  :invalid="!!errors.name"
                >
                  <Field.Label for="token-name">{{ copy.nameField }}</Field.Label>
                  <Input
                    id="token-name"
                    v-model="form.name"
                    :placeholder="copy.namePlaceholder"
                    autocomplete="off"
                    @update:model-value="errors.name = ''"
                  />
                  <Field.Description>{{ errors.name || copy.nameHint }}</Field.Description>
                </Field>
                <Field>
                  <Field.Label for="token-description">{{ copy.descriptionField }}</Field.Label>
                  <Textarea
                    id="token-description"
                    v-model="form.description"
                    :rows="3"
                  />
                </Field>
              </div>
            </SettingsGroup>
            <SettingsGroup
              :label="copy.expiration"
              :hint="copy.expirationHint"
            >
              <Field>
                <Field.Label for="token-expiry">{{ copy.expiresIn }}</Field.Label>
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
                <Field.Label>{{ copy.expiresAt }}</Field.Label>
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
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              :label="copy.cancel"
              variant="outline"
              size="medium"
              type="button"
              :disabled="submitting"
              @click="open = false"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="submitting"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ copy.createToken }}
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
</template>
```

## `parts/token-secret-dialog.vue`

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
  import { computed, ref } from 'vue'

  import type { PersonalTokensSecret } from '../account-personal-tokens.vue'
  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from '../personal-tokens-copy'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<PersonalTokensCopy>
    }>(),
    { labels: () => ({}) }
  )

  const secretModel = defineModel<PersonalTokensSecret | null>('secret', { required: true })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const revealOpen = computed(() => secretModel.value !== null)
  const revealed = computed(() => secretModel.value ?? { name: '', secret: '' })

  const copied = ref(false)
  const onCopied = () => {
    copied.value = true
  }
  const closeReveal = () => {
    secretModel.value = null
    copied.value = false
  }
</script>

<template>
  <Dialog
    :open="revealOpen"
    size="medium"
    :dismissible="false"
    :closable="false"
    @update:open="(open) => !open && closeReveal()"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <DialogTitle>{{ copy.secretTitle }}</DialogTitle>
      </PanelHeader>
      <PanelBody>
        <div class="flex flex-col gap-(--spacing-md)">
          <DialogDescription>
            {{ copy.secretReady(revealed.name) }}
          </DialogDescription>
          <Alert
            severity="warning"
            size="small"
            :label="copy.secretWarning"
          />
          <Field>
            <Field.Label for="token-secret">{{ copy.secretField }}</Field.Label>
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <div class="min-w-0 grow">
                <PasswordInput
                  id="token-secret"
                  :model-value="revealed.secret"
                  readonly
                  autocomplete="off"
                  class="w-full"
                />
              </div>
              <CopyButton
                :value="revealed.secret"
                variant="outline"
                size="large"
                :aria-label="copy.copyToken"
                :copied-label="copy.tokenCopied"
                @copy="onCopied"
              />
            </div>
            <p
              v-if="copied"
              class="text-body-xs text-(--text-muted)"
              aria-hidden="true"
            >
              {{ copy.copiedToClipboard }}
            </p>
          </Field>
        </div>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end">
          <Button
            :label="copied ? copy.done : copy.iCopiedToken"
            variant="primary"
            size="medium"
            @click="closeReveal"
          />
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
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
  import { computed, ref } from 'vue'

  import type { PersonalTokensToken } from '../account-personal-tokens.vue'
  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from '../personal-tokens-copy'

  /** One row of the tokens table. */
  export type PersonalTokensRow = PersonalTokensToken & { status: string; expires: string }

  const props = withDefaults(
    defineProps<{
      tableProps: CollectionTableProps<PersonalTokensRow, TableColumn>
      paginationProps: CollectionPaginationProps
      loading: boolean
      statusOf: (token: PersonalTokensToken) => { label: string; severity: TagSeverity }
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<PersonalTokensCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    action: [value: DropdownMenuItemValue, row: PersonalTokensRow]
    clear: []
  }>()

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const ended = (row: PersonalTokensRow) => row.revoked || props.statusOf(row).severity === 'danger'

  const removalOf = (row: PersonalTokensRow): DropdownMenuItemValue =>
    ended(row) ? 'delete' : 'revoke'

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
        :aria-label="copy.tableAriaLabel"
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
            >{{ copy.noDescription }}</span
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
            :data-ended="ended(row) || null"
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
            >{{ copy.neverUsed }}</span
          >
        </template>
        <template #cell-createdAt="{ row }">
          <TableCellTime
            :value="row.createdAt"
            :author="row.createdBy"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">{{ copy.actions }}</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(_event, value) => emit('action', value, row)"
          >
            <DropdownMenu.Group
              key="dropdown-menu.group-1"
              v-if="!ended(row)"
            >
              <DropdownMenu.Item
                value="revoke"
                :label="copy.revoke"
                severity="danger"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group
              key="dropdown-menu.group-2"
              v-else
            >
              <DropdownMenu.Item
                value="delete"
                :label="copy.delete"
                severity="danger"
              />
            </DropdownMenu.Group>
          </TableCellActions>
        </template>
        <template #empty>
          <EmptyState
            size="small"
            icon="az az-search"
            :title="copy.noMatchTitle"
            :description="copy.noMatchDescription"
          >
            <template #actions>
              <Button
                :label="copy.clearFilters"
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
