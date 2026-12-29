# AccountUsers

Who can sign in to the account, with which role and through which teams. An admin invites a teammate by email, chooses their teams, sees who has not accepted yet, resends or cancels an invitation, changes a person's role, moves a person between teams and removes people who left. The role decides what a person can do on the account itself (Admin manages people, teams and billing; Developer and Viewer do not); resource permissions come only from teams (`account/account-team-permissions`), so this page never grants a single permission to a person. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Inviting people to an account or organization, choosing their role and assigning them to teams.
- Following pending invitations: resend or cancel.
- Removing a person's access.

## When not to use

- Defining what a team can do: use `account/account-team-permissions`.
- Credentials that act as a person: use `account/account-personal-tokens`.
- Who turned on multi-factor authentication: use `account/account-mfa-settings`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Users` and one sentence that names both sources of access: the role decides what a person can do on the account, their teams which resources they reach. Actions: Documentation and the primary `Invite user` at `size="medium"`, which opens the invite drawer.

### B. Controls row — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, email, role and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters. Hidden while the list failed to load.

### C. Users table — `Card`, `DataTable`, `TableCellActions`, `TableCellStatus`, `TableCellTime`, `Avatar`, `Tag`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`, sortable by name, role and status. Name: a square `Avatar` with the initials and the name (or the email while the invitation is pending). Email in its own column, left to right in every language. Role is a small `Tag`: Owner (`variant="primary"`, the one orange value), Admin (info), Developer and Viewer (neutral). Status is `TableCellStatus`: Active (success), Invited (warning), Inactive (neutral). Last active is `TableCellTime`, or `Not signed in yet` for an invitation.

### D. Teams per person — `MultiSelect`, `Tooltip` (required)

The Teams cell is a small `MultiSelect` named `Teams of <person>` whose value reads the team names. Ticking teams edits a draft while the menu is open; the change applies once, when the menu closes, and raises one toast (one per person, a later change replaces it) that names the new teams with Undo, so a person's access never changes on every click; clearing every team keeps the seat but removes all access, and the toast says so. The owner's teams are locked, with a `Tooltip` saying why; an inactive person's teams are disabled.

### E. Row actions — `DataTable`, `DropdownMenu`, `ConfirmDialog` (required)

`TableCellActions` named after the person. Everyone gets `View profile`; everyone but the owner gets `Edit role`. An invited person gets `Resend invitation` (toast: the earlier link stops working) and `Cancel invitation`; everyone else but the owner gets `Deactivate` (an active person) or `Reactivate` (an inactive one; it acts at once and emits `reactivate`), and `Remove from account`. Deactivate, Remove and Cancel invitation ask in a `ConfirmDialog` that says what the person loses and what stays, then wait for your page. The row does not change until your data does: the dialog stays open while `deleting` (`deactivating`) is set, closes when it ends with no `deleteError` (`deactivateError`) or when the row leaves the data (reads Inactive), and shows the error in a danger `Alert` so the admin can try again.

### F. Profile dialog and role drawer — `Dialog`, `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `KeyValueList`, `Select` (required)

View profile opens a medium `Dialog` titled with the person's name and `Avatar`: `KeyValueList` with Email, Role, Teams, Status and Last active, then Close and, for anyone but the owner, `Edit role`. Edit role opens a medium `Drawer` (an edit is always a drawer, never a dialog) around a `form`: a role `Select` (Admin, Developer, Viewer; Owner is never assignable) whose `Field.Description` says what the chosen role allows, then Cancel and the primary `Save role`. Saving changes the Role tag at once and raises a toast with Undo; saving the same role closes without a toast. Closing it with a changed role asks first through `useLeaveGuard`.

### G. Invite drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `MultiSelect`, `Button` (required)

A large right `Drawer` around a `form`: a description of what the invitation does, a required Email `Field`, a required Role `Select` (Admin, Developer or Viewer, Developer preselected, its hint under it, so the role is always chosen and seen before sending) and a required Teams `Field` preselected with `inviteTeams` (none by default) and a description saying permissions add up. Footer: Cancel and the primary `Send invitation`, which shows its loading state; the drawer cannot be dismissed while it sends. Errors follow `state/state-form-validation` (SectionRejected): nothing is red before the first Send; after it each field shows its own `Field.Error` and focus moves to the first invalid one.

### H. Only the owner, no match and load failure — `EmptyState`, `ListState`, `Alert` (conditional)

With only the owner, a small `EmptyState` under the table invites the first teammate. A `ListState` (`size="medium"`), `No matching users` with Clear filters, sits in the table's `#empty` slot. When the list fails to load, a danger `Alert` with Try again takes the table's place.

### Outcomes — through `toast`

A role or team change and a reactivation show at once; a deactivation and a removal wait for your page. The block only emits: your page toasts once each request resolves (with Undo on a role or team change), so nothing claims success before the server does. They are not deploys, so no toast carries Edit or Redeploy. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `UsersUser`, `UsersTeam`, `UsersInvitation` and `UsersProps` are exported from `account-users.vue`, and `sample.ts` holds the people and teams the preview passes. The page never imports it: with no `users` the table shows No users yet. `sample-requests.ts` answers the events in the preview the way your app does.

| Prop                | Type                  | What it does                                                                                                                                                                                                                                                                          |
| ------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`             | `UsersUser[]`         | The people of the account; filtered, sorted and paged in the browser. The owner alone shows the invite empty state.                                                                                                                                                                   |
| `teams`             | `UsersTeam[]`         | Every team, the options of the Teams pickers.                                                                                                                                                                                                                                         |
| `loading`           | `boolean`             | A request is in flight. With no rows it is the first load; with rows it is a refresh.                                                                                                                                                                                                 |
| `error`             | `ResourceErrorInput`  | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `inviteTeams`       | `string[]`            | The team values an invitation starts with; left out, none.                                                                                                                                                                                                                            |
| `defaultInviteOpen` | `boolean`             | Opens the invite drawer on mount.                                                                                                                                                                                                                                                     |
| `defaultEditRoleId` | `string`              | Opens the Edit role drawer for the user with this id on mount.                                                                                                                                                                                                                        |
| `defaultQuery`      | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the list already filtered.                                                                                                                                                                                                      |
| `deleting`          | `boolean`             | The delete request is in flight: the dialog stays open and the confirm button spins; when it ends with no `deleteError`, the dialog closes.                                                                                                                                           |
| `deleteError`       | `string`              | Why the delete was refused, shown in the dialog, which stays open for another try.                                                                                                                                                                                                    |
| `deactivating`      | `boolean`             | The deactivate request is in flight: the dialog stays open and Deactivate user spins; when it ends with no `deactivateError`, the dialog closes.                                                                                                                                      |
| `deactivateError`   | `string`              | Why the deactivation was refused, shown in the dialog, which stays open for another try.                                                                                                                                                                                              |
| `labels`            | `UsersLabels`         | Copy that replaces the English defaults, key by key.                                                                                                                                                                                                                                  |

| Event               | Payload                           | When                                                                                      |
| ------------------- | --------------------------------- | ----------------------------------------------------------------------------------------- |
| `invite`            | `(event, { email, role, teams })` | Send invitation passed validation; the person is already in the list as Invited.          |
| `refresh`           | `(event)`                         | Refresh.                                                                                  |
| `retry`             | `(event)`                         | Try again in the error alert.                                                             |
| `role-change`       | `(event, { user, role })`         | Save role, or Undo in its toast; the row already shows the new role.                      |
| `teams-change`      | `({ user, teams })`               | A row's Teams picker closed with a different set of teams, or Undo in its toast.          |
| `resend-invitation` | `(event, user)`                   | Resend invitation in the row menu.                                                        |
| `deactivate`        | `(event, user)`                   | Deactivate user was confirmed; the row stays Active until your page changes it.           |
| `reactivate`        | `(event, user)`                   | Reactivate in the row menu; the row already reads Active.                                 |
| `remove`            | `(event, user)`                   | Remove user or Cancel invitation was confirmed; the row stays until your page removes it. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useUsers } from '@/api'
  import AccountUsers, { type UsersUser } from './account-users.vue'

  const { data, teams, pending, error, refresh, invite, setRole, setTeams, remove, setActive } =
    useUsers()
  const loadError = 'The users could not be loaded. Nothing was changed; try again.'
  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (_event: Event, user: UsersUser) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await remove(user.id)
      await refresh()
    } catch {
      deleteError.value = 'Could not remove the user. Try again.'
    }
    deleting.value = false
  }
  const deactivating = ref(false)
  const deactivateError = ref('')
  const onDeactivate = async (_event: Event, user: UsersUser) => {
    deactivating.value = true
    deactivateError.value = ''
    try {
      await setActive(user.id, false)
      await refresh()
    } catch {
      deactivateError.value = 'Could not deactivate the user. Try again.'
    }
    deactivating.value = false
  }
</script>

<template>
  <AccountUsers
    :users="data ?? []"
    :teams="teams"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
    @invite="(_event, values) => invite(values)"
    @role-change="(_event, { user, role }) => setRole(user.id, role)"
    @teams-change="({ user, teams }) => setTeams(user.id, teams)"
    :deleting="deleting"
    :delete-error="deleteError"
    @remove="onDelete"
    :deactivating="deactivating"
    :deactivate-error="deactivateError"
    @deactivate="onDeactivate"
    @reactivate="(_event, user) => setActive(user.id, true)"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.

## Do

- Guard unsaved entries: while the Invite user or Edit role drawer is open and differs from how it opened, it registers with `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, so Cancel, Escape, the overlay and a route change ask before discarding (the unsaved-changes `ConfirmDialog`, as `edit/edit-rule-builder` does). A submit that the page answers by closing the drawer never asks.
- Show pending invitations in the same list, marked Invited, with Resend and Cancel.
- Name the teams in the invitation toast and in every team change, and offer Undo for a team change.
- Say what stays when a person is removed (their teams and the resources they created) or deactivated (their role and teams).
- Keep the owner's row visible, with its controls locked and the reason on the tooltip; the owner keeps View profile.
- Say in the role drawer what the chosen role allows, and that teams still decide the resources.

## Don't

- Don't grant a resource permission to one person here; teams are the only way. The role covers account settings only.
- Don't offer Owner in the role list; ownership is transferred elsewhere.
- Don't apply an invitation without a team silently; a person with no team gets no access, so the form asks for one.
- Don't hide the email of an invited person; it is the only name they have until they accept.

## Copy

- **Translate or reword through `labels`:** every string lives in `users-copy.ts`; pass `labels` with any key (`{ inviteUser: 'Convidar usuário' }`) to replace it. The role and status names have keys too (`roleAdmin`, `statusActive`): they reword the tags, the role pickers, the filter options and what the search matches, while the data, the events and the filter values keep `Admin` and `Active`.
- **Title:** `Users`. **Action:** `Invite user`; the drawer title `Invite user`, the submit `Send invitation`.
- **Roles:** `Owner`, `Admin`, `Developer`, `Viewer`; the drawer `Edit role` with `Save role`.
- **Statuses:** `Active`, `Invited`, `Inactive`; **Last active** for an invitation: `Not signed in yet`.
- **Errors:** `Enter the email address to invite.`, `Enter an email address like name@example.com.`, `This person is already in the account.`, `Choose at least one team, or they get no access.`
- **Toasts:** `Invitation sent to sam.okafor@example.com.`, `Teams updated for Priya Nair.`, `Jordan Reyes is now Developer.`, `Invitation sent again to sam.okafor@example.com.`, `Jordan Reyes removed from the account.`, `Jordan Reyes is deactivated.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The filter is named Filter users; Refresh and Download CSV are icon buttons with an accessible name and a tooltip.
- Each Teams control is named `Teams of <person>`; the row menu is named `Actions for <person>`.
- The role form is a `form` named Edit role; the `Select` is labelled Role and described by what the role allows.
- The invite form is a `form` named Invite user; each `Field` ties its label, description and error to the control, and `Field.Error` is announced when it appears.
- After a failed Send, focus moves to the first invalid control.
- The owner's locked controls are disabled and the reason is on the tooltip, not only in color.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter opens the person's profile, and Delete or Backspace opens the remove (or cancel invitation) dialog; the owner's row ignores Delete. After a removal, focus lands on the next row.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Invite user drawer and the Edit role drawer from any field, the same as Send invitation and Save role; both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: six people (the owner, four active or inactive, one invited) with the property filter, Refresh, Download CSV, preferences, inline team changes, View profile, Edit role, resend, cancel, deactivate and remove wired.
- Invite: the invite drawer open (`defaultInviteOpen`).
- EditRole: the Edit role drawer open for Jordan Reyes (`defaultEditRoleId`).
- OnlyOwner: the owner alone (`users` holds only the owner) and the invite empty state.
- Loading: the first load (`loading` with no `users`).
- Error: the list did not load (`error` is set); a danger Alert with the message and Try again.
- NoMatch: a `defaultQuery` with the free text kubernetes, a search that matches no user; the table says No matching users with Clear filters.

## Related

- `account/account-team-permissions`: what each team can do.
- `account/account-mfa-settings`: who has multi-factor authentication on.
- `account/account-activity-history`: where invitations and removals are audited.
- `state/state-form-validation` (SectionRejected): the error pattern the invite form follows.
