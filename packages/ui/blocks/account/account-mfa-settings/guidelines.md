# AccountMfaSettings

Multi-factor authentication for a whole account. An admin sees who signs in with a second factor and who uses a password only, requires MFA for everyone, reminds the people who have not set it up, and resets the factor of someone who lost their device. Setting up a factor and the sign-in challenge are `auth/auth-sign-in` (`MfaSetup`, `MfaCode`); this page manages them for other people. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- An account or organization page where admins enforce or audit multi-factor authentication.
- Helping a person who lost the device that holds their factor.

## When not to use

- A person setting up their own factor: use `auth/auth-sign-in#MfaSetup`.
- The code prompt at sign-in: use `auth/auth-sign-in#MfaCode`.
- Inviting or removing people: use `account/account-users`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Multi-factor authentication` and one sentence on what the page holds. Action: Documentation.

### B. Require MFA — `Card`, `Item`, `SettingsRow`, `Switch`, `ConfirmDialog` (required)

One compact `SettingsRow` in an `Item.List` in a flush `Card`. Turning the `Switch` on opens a `ConfirmDialog` (`variant="primary"`) that names the people without a factor and says they cannot use the account until they set one up; turning it off weakens a security policy, the riskier direction, so it asks too: a `ConfirmDialog` (`variant="danger"`, `Stop requiring MFA`) that says how many people without a factor can sign in again and that new people may sign in with a password only. Nothing changes until it is confirmed. Turning it on updates `v-model:required` and the page saves it. Turning it off emits `relax` and waits for your page: the Switch stays on and the dialog stays open while `relaxing` is set, closes when `relaxing` ends with no `relaxError` or `required` turns false, and shows `relaxError` in a danger `Alert` so the admin can try again. While data loads or failed, the switch is disabled.

### C. Password-only warning — `Alert` (conditional)

While MFA is optional and someone has no factor, a warning `Alert` counts them (`2 of 5 people sign in with a password only.`) and points at the two remedies.

### D. Controls row — `CollectionControls` (required)

The `view/view-table` controls row, as on every account list: one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over Name, Email, MFA status and Method, then Refresh, Download CSV and the Preferences cog for page size and columns. Download CSV is disabled with its reason when no row matches. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters.

### E. People table — `DataTable`, `DataTablePagination`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Avatar`, `ListState`, `useCollection` (required)

A `DataTable` with `v-bind="tableProps"` in a flush `Card`, paginated by `useCollection` through `DataTablePagination` (`v-bind="paginationProps" manual`) in the `pagination` slot: Name (square `Avatar`, name, email under it, and below `sm` the MFA `TableCellStatus` under the email, hidden from assistive tech, so a phone shows who has MFA without scrolling past the pinned actions), MFA as `TableCellStatus` (Enabled success, Not set up warning), Method, and Set up as `TableCellTime` or a dash. When no person matches the filters, the table's `#empty` slot renders a `ListState` (`size="medium"`, `No matching people`) with Clear filters; with no person at all it says `No people yet`.

### F. Row actions — `DropdownMenu`, `ConfirmDialog` (required)

`TableCellActions` named after the person: Reset MFA for an enabled factor, behind a `ConfirmDialog` that says what the person loses and when to use it; Send setup reminder for a person without one. A confirmed reset emits `reset` and waits for your page: the dialog stays open while `resetting` is set, closes when `resetting` ends with no `resetError` or the row reads Not set up in your data, and shows `resetError` in a danger `Alert` so the admin can try again. The reminder emits `remind`.

### G. Load failure and outcomes — `Alert` (required)

When the list fails to load, a danger `Alert` with Try again takes the table's place. The page that runs the request ends require, optional, reset and reminder in a success toast; they are not deploys, so no toast carries Edit or Redeploy. The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its people through props and emits every action; it fetches nothing. `MfaSettingsMember` and `MfaSettingsProps` are exported from `account-mfa-settings.vue`, and `sample.ts` holds the people the preview passes; `sample-requests.ts` answers its events the way your app does. With `members` left out the list is empty, never a sample.

| Prop         | Type                  | What it does                                                                                                                                                                                                                                                                                               |
| ------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `members`    | `MfaSettingsMember[]` | The rows; the filter, the sort and the pages run on them in the browser.                                                                                                                                                                                                                                   |
| `loading`    | `boolean`             | A request is in flight. With no people it is the first load (the Switch disables, the table shows loading rows); with people Refresh spins.                                                                                                                                                                |
| `error`      | `ResourceErrorInput`  | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table; the Switch disables. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `required`   | `boolean`             | `v-model:required`: whether the account requires MFA; on hides the password-only warning.                                                                                                                                                                                                                  |
| `resetting`  | `boolean`             | The reset request is in flight: the dialog stays open and Reset MFA spins; when it ends with no `resetError`, the dialog closes.                                                                                                                                                                           |
| `resetError` | `string`              | Why the reset was refused, shown in the dialog, which stays open for another try.                                                                                                                                                                                                                          |
| `relaxing`   | `boolean`             | The request that stops requiring MFA is in flight: the dialog stays open and Stop requiring MFA spins; when it ends with no `relaxError`, the dialog closes.                                                                                                                                               |
| `relaxError` | `string`              | Why the account still requires MFA, shown in the dialog, which stays open for another try.                                                                                                                                                                                                                 |
| `labels`     | `MfaSettingsLabels`   | Copy that replaces the English defaults, key by key.                                                                                                                                                                                                                                                       |

| Event             | Payload           | When                                                                               |
| ----------------- | ----------------- | ---------------------------------------------------------------------------------- |
| `update:required` | `boolean`         | The require dialog was confirmed; always `true`.                                   |
| `relax`           | `(event)`         | The stop dialog was confirmed; `required` stays `true` until your page changes it. |
| `refresh`         | `(event)`         | Refresh.                                                                           |
| `retry`           | `(event)`         | Try again in the error alert.                                                      |
| `remind`          | `(event, member)` | Send setup reminder in the row menu.                                               |
| `reset`           | `(event, member)` | The reset dialog was confirmed; the row stays Enabled until your page changes it.  |

To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import { resetMfa, saveRequired, sendReminder, useMfaStatus } from '@/api'
  import AccountMfaSettings, { type MfaSettingsMember } from './account-mfa-settings.vue'

  const { data, pending, error, refresh } = useMfaStatus()
  const resetting = ref(false)
  const resetError = ref('')
  const onReset = async (_event: MouseEvent, member: MfaSettingsMember) => {
    resetting.value = true
    resetError.value = ''
    try {
      await resetMfa(member.id)
      await refresh()
    } catch {
      resetError.value = 'Could not reset MFA. Try again.'
    }
    resetting.value = false
  }
  const relaxing = ref(false)
  const relaxError = ref('')
  const onRelax = async () => {
    relaxing.value = true
    relaxError.value = ''
    try {
      await saveRequired(false)
      await refresh()
    } catch {
      relaxError.value = 'Could not stop requiring MFA. Try again.'
    }
    relaxing.value = false
  }
  const loadError = 'The MFA status could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountMfaSettings
    :members="data?.members ?? []"
    :required="data?.required ?? false"
    :loading="pending"
    :error="error ? loadError : ''"
    :resetting="resetting"
    :reset-error="resetError"
    :relaxing="relaxing"
    :relax-error="relaxError"
    @update:required="saveRequired"
    @relax="onRelax"
    @refresh="refresh"
    @retry="refresh"
    @remind="(_event, member) => sendReminder(member.id)"
    @reset="onReset"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.

## Do

- Name who is affected before requiring MFA.
- Keep people without a factor visible and marked, with a way to remind them.
- Say what a reset does (password only until they set it up again) before confirming it.

## Don't

- Don't show or copy anyone's secret or recovery codes here; only the owner of the factor sees them.
- Don't reset without a confirmation; it weakens one person's sign-in.
- Don't make the warning color the only signal; the Alert and the status say it in words.

## Copy

- **Translate or reword through `labels`:** every string lives in `mfa-settings-copy.ts`; pass `labels` with any key (`{ requireTitle: 'Exigir MFA' }`) to replace it.
- **Title:** `Multi-factor authentication`. **Setting:** `Require MFA`.
- **Statuses:** `Enabled`, `Not set up`. **Actions:** `Reset MFA`, `Send setup reminder`.
- **Empty:** `No people yet`, `People appear here with their MFA status once they join the account.`
- **No match:** `No matching people`, `No person matches these filters.`, `Clear filters`.
- **Toasts:** `MFA is now required.`, `MFA is optional again.`, `MFA reset for Jordan Reyes.`, `Reminder sent to priya.nair@example.com.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The Switch is named Require MFA and the setting description explains the effect.
- The row menu is named `Actions for <person>`; status is text, not color.
- The three confirmations are dialogs that return focus to their trigger.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.

## States

- Default: `members` holds five people, three with a factor, MFA optional, the warning shown.
- Required: MFA required for the account (`required` is `true`); the Switch is on, the warning is gone, and people without a factor stay listed as Not set up until their next sign-in.
- Loading: the first load (`loading` with no `members`); the Switch is disabled and the table shows its loading rows.
- Error: the list did not load (`error` is set); a danger Alert with the message and Try again, the Switch disabled.

## Related

- `auth/auth-sign-in`: `MfaSetup` and `MfaCode`, the person's own side.
- `account/account-users`: the people in the account.
- `account/account-activity-history`: where MFA changes are audited.
