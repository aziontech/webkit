# AccountPersonalTokens API (`account/account-personal-tokens`)

> The sections of [AccountPersonalTokens](../account-personal-tokens.md) this page holds in full: Building blocks, Copy.

## Building blocks

### A. Page heading — `ConfigProvider`, `PageHeader`, `Button` (required)

Title `Personal Tokens` and one sentence that says what a token does and that it is shown once. Actions: the outlined Documentation button and the primary `Create personal token` at `size="medium"`. `ConfigProvider` only fixes the clock (`now`) for a fixed set of tokens, a test or a server render, so the expiry dates and relative times read the same everywhere; with live data and no `now` they read the real clock.

### B. Controls row — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, description and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters. Hidden when the account has no token.

### C. Token table — `Card`, `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `useCollection` (required)

One `useCollection` over the rows, `DataTable` bound with `v-bind="tableProps"` inside a flush `Card`. Columns: Name, Description (muted; `No description` when empty), Status, Expires, Last used, Created, and the row menu. Status uses `TableCellStatus`: Active (success), `Expires in N days` within 7 days (warning), Expired (danger), Revoked (neutral). Last used and Created use `TableCellTime` (relative time, exact time on the tooltip, the creator's avatar on Created); a token never used reads `Never used`.

### D. Row actions — `DropdownMenu` (required)

`TableCellActions` named after the token. A live token offers only Revoke; an expired or revoked one offers only Delete, which removes it from the list. A token cannot be edited or extended.

### E. No match and empty — `ListState`, `EmptyState` (required)

The table's `#empty` slot holds a `ListState` (`size="medium"`), `No matching tokens` with Clear filters; an account without tokens shows `No personal tokens yet` with Create personal token in a flush `Card` instead of the controls row and the table.

### F. Load failure — `Alert` (conditional)

When the list does not load, a danger `Alert` with Try again takes the table's place and the heading stays.

### G. Create drawer — `Drawer`, `DrawerContent`, `PanelHeader`, `DrawerTitle`, `PanelBody`, `SettingsGroup`, `PanelFooter` (required)

A large right `Drawer` with one `form`: General (Name, Description) and Expiration. Titled `Create personal token`. Footer: Cancel and `Create personal token`, so the label does not change on the way in. Create emits `create` with the values; the fields lock while `creating` is set.

### H. Fields — `Field`, `Input`, `Textarea`, `Select`, `DatePickerRoot`, `FieldDescription` (required)

Name is required and unique; the error sits under the field (`This field is required.`, `A token with this name already exists. Use another name.`) and focus moves to it. Expires in is a `Select` of 7, 30, 60 and 90 days, 1 year (default 30) and Custom date and time; Custom shows a required Expires at `DatePickerRoot` (the DatePicker) with `show-time`, bound to a `Date` and limited to the future with `min` (never a text field that asks for a date format), and the `FieldError` under it says the exact date it stops working.

### I. One-time reveal — `parts/secret-once.vue` over `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PasswordInput`, `CopyButton` (required)

When the page sets `v-model:secret` to what the create request returned, the drawer closes and a `Dialog` opens: the token's name, a warning `Alert` that this is the only time the secret is shown, the secret in a read-only `PasswordInput` (masked, with show) and a `CopyButton` beside it. The `CopyButton` announces `Token copied` (its `copied-label`), the only announcement; a muted line repeats `Copied to the clipboard.` for sighted users, hidden from assistive technology, and the footer button changes from `I copied the token` to `Done`. The dialog is `:dismissible="false"` and `:closable="false"`: Escape, an overlay tap and a header close button would lose the secret for good, so only the footer button closes it, and focus opens on the token field, not on a close control. Closing sets `secret` back to `null`, which clears it from memory.

#### Secret once

The reveal is its own part, `parts/secret-once.vue` (`SecretOnce`), so any flow that hands back a secret a single time (a personal token, a storage credential's secret access key, a webhook signing secret) copies the part and passes its words. It is the one moment the secret is shown in full: the `CopyText` guidance to mask a value and show only its last characters is for secrets that stay readable later, and does not apply here. Masking stays the default of the `PasswordInput`, with show, but nothing is truncated, the value is never written into the description or a toast, and only the acknowledgement closes the dialog.

| Prop | Type | What it does |
| --- | --- | --- |
| `open` | `boolean` | `v-model:open`, required. Only the acknowledgement sets it to `false`. |
| `title` | `string` | The dialog title, naming what to copy: `Copy your new token`. |
| `description` | `string` | One sentence under the title: what is ready and that this is the only time it shows. |
| `label` | `string` | The field label: `Token`, `Secret access key`. |
| `value` | `string` | The secret, in full. |
| `warning` | `string` | The warning `Alert`: it cannot be shown again, and what to do if it is lost. |
| `copyLabel` | `string` | The copy button's accessible name: `Copy token`. |
| `copiedLabel` | `string` | What the copy button says once it copied: `Token copied`. |
| `acknowledgeLabel` | `string` | The footer button before a copy; after a copy it reads `Done`. |
| `fieldId` | `string` | The secret field's id; a generated one when left out. |
| `labels` | `Partial<PersonalTokensCopy>` | Copy that replaces the English defaults (`Copied to the clipboard.`, `Done`). |

It emits `close` `(event)` when the acknowledgement closes it. `parts/token-secret-dialog.vue` shows the wiring: `open` is derived from `secret !== null`, and closing sets `secret` to `null`.

### J. Confirmations and outcomes — `ConfirmDialog` (required)

Revoke asks in a danger `ConfirmDialog` that says what stops working and that it cannot be undone, then emits `revoke`. Delete asks the same way and emits `delete`. Both wait for the server: the row reads Revoked, or leaves, when your page changes its data. The dialog stays open while `revoking` or `deleting` is set, closes when it ends with no error or the data shows the change, and shows `revokeError` or `deleteError` in a danger `Alert` so the person can try again. The page that runs the request ends both in a success toast; a create, revoke or delete is not a deploy, so the toast carries no Edit or Redeploy. The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Copy

- **Translate or reword through `labels`:** every string lives in `personal-tokens-copy.ts`; pass `labels` with any key (`{ createToken: 'Criar token pessoal' }`) to replace it.
- **Title:** `Personal Tokens`. **Create:** `Create personal token` on the page, as the drawer title and on the footer submit.
- **Status:** `Active`, `Expires in 3 days`, `Expired`, `Revoked`. **Last used:** relative time, or `Never used`.
- **Reveal:** title `Copy your new token`; warning `Copy the token and store it somewhere safe, such as a secret manager. After you close this dialog, it cannot be shown again; create a new one if it is lost.`
- **Revoke:** title `Revoke token`; description `Scripts and tools that use “<name>” stop working right away. You cannot undo this.`; button `Revoke token`; toast `Token “<name>” revoked. Requests that use it are now refused.`
- **Delete:** title `Delete token`; an expired or revoked token reads `“<name>” no longer works; deleting removes it from this list.` (`deleteDescription`), and a live one, offered only without `revocable`, reads `Scripts and tools that use “<name>” stop working right away. You cannot undo this.` (`deleteLiveDescription`).
- **Drawer description:** `The token acts as you, with your permissions, until it expires or you revoke it.` (`drawerDescription`); without `revocable` it says `or you delete it.` (`drawerDescriptionDeleteOnly`).
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.
