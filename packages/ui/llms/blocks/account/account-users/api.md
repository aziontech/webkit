# AccountUsers API (`account/account-users`)

> The sections of [AccountUsers](../account-users.md) this page holds in full: Building blocks, Copy.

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

## Copy

- **Translate or reword through `labels`:** every string lives in `users-copy.ts`; pass `labels` with any key (`{ inviteUser: 'Convidar usuário' }`) to replace it. The role and status names have keys too (`roleAdmin`, `statusActive`): they reword the tags, the role pickers, the filter options and what the search matches, while the data, the events and the filter values keep `Admin` and `Active`.
- **Title:** `Users`. **Action:** `Invite user`; the drawer title `Invite user`, the submit `Send invitation`.
- **Roles:** `Owner`, `Admin`, `Developer`, `Viewer`; the drawer `Edit role` with `Save role`.
- **Statuses:** `Active`, `Invited`, `Inactive`; **Last active** for an invitation: `Not signed in yet`.
- **Errors:** `Enter the email address to invite.`, `Enter an email address like name@example.com.`, `This person is already in the account.`, `Choose at least one team, or they get no access.`
- **Toasts:** `Invitation sent to sam.okafor@example.com.`, `Teams updated for Priya Nair.`, `Jordan Reyes is now Developer.`, `Invitation sent again to sam.okafor@example.com.`, `Jordan Reyes removed from the account.`, `Jordan Reyes is deactivated.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.
