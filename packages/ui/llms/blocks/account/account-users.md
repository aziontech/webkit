# AccountUsers (`account/account-users`)

> The people who can sign in to an account. A `PageHeader` with Documentation and the primary Invite user over the view-table `CollectionControls` row (its filter over name, email, role and status, Refresh, Download CSV and the preferences) and a flush `Card` holding a `DataTable` on one `useCollection`: Name (square `Avatar`, the name or the invited email), Email, Role as a `Tag` (Owner, Admin, Developer, Viewer), Teams as an inline `MultiSelect` per person that applies at once with an Undo toast (disabled for the owner and inactive people), Status as `TableCellStatus` (Active, Invited, Inactive), Last active as `TableCellTime` or `Not signed in yet`, and `TableCellActions` with View profile (a `Dialog` with `KeyValueList`), Edit role (a `Drawer` with a role `Select` and an Undo toast), Resend invitation for invited people, Deactivate or Reactivate (emitting `deactivate` / `reactivate`), and Remove from account (or Cancel invitation) behind a `ConfirmDialog`. Invite user opens a large `Drawer` form with Email and a Teams `MultiSelect` preselected from `inviteTeams`, errors after Send, and a toast that names the teams. Built from `PageHeader`, `Button`, `CollectionControls`, `Card`, `DataTable`, `Avatar`, `Tag`, `MultiSelect`, `DropdownMenu`, `Dialog` and its parts, `KeyValueList`, `Select`, `ConfirmDialog`, `Drawer` and its parts, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `EmptyState`, `ListState`, `Alert`; a 403 shows the permission state and a 404 not found; its toasts go through `toast` into the app's one toast region (ToastPlugin, or one Toaster at the app root), never a Toaster in the page body. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-users/account-users.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-users")`
- Components: [Alert](../../components/alert.md), `lenaFischerAvatar`, `marcoBianchiAvatar`, `priyaNairAvatar`, `averyStoneAvatar`, `jordanReyesAvatar`, [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [Table](../../components/table.md), `TableCellActions`, `TableCellStatus`, `TableCellTime`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

users; users management; invite user; invite teammates; members; account members; assign teams; resend invitation; remove user; usuários; gerenciar usuários; convidar usuário; membros da conta; atribuir times; edit role; change role; user roles; view profile; alterar papel; papel do usuário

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

`TableCellActions` named after the person. Everyone gets `View profile`; everyone but the owner gets `Edit role`. An invited person gets `Resend invitation` (toast: the earlier link stops working) and `Cancel invitation`; everyone else but the owner gets `Deactivate` (an active person: they can no longer sign in and keep their role and teams; emits `deactivate` and confirms with a toast) or `Reactivate` (an inactive one; emits `reactivate`), and `Remove from account`. Both removals ask in a `ConfirmDialog` that says what the person loses and what stays.

### F. Profile dialog and role drawer — `Dialog`, `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `KeyValueList`, `Select` (required)

View profile opens a medium `Dialog` titled with the person's name and `Avatar`: `KeyValueList` with Email, Role, Teams, Status and Last active, then Close and, for anyone but the owner, `Edit role`. Edit role opens a medium `Drawer` (an edit is always a drawer, never a dialog) around a `form`: a role `Select` (Admin, Developer, Viewer; Owner is never assignable) whose `Field.Description` says what the chosen role allows, then Cancel and the primary `Save role`. Saving changes the Role tag at once and raises a toast with Undo; saving the same role closes without a toast. Closing it with a changed role asks first through `useLeaveGuard`.

### G. Invite drawer — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Input`, `MultiSelect`, `Button` (required)

A large right `Drawer` around a `form`: a description of what the invitation does, a required Email `Field`, a required Role `Select` (Admin, Developer or Viewer, Developer preselected, its hint under it, so the role is always chosen and seen before sending) and a required Teams `Field` preselected with `inviteTeams` (none by default with your own `teams`; the sample preselects Developers) and a description saying permissions add up. Footer: Cancel and the primary `Send invitation`, which shows its loading state; the drawer cannot be dismissed while it sends. Errors follow `state/state-form-validation` (SectionRejected): nothing is red before the first Send; after it each field shows its own `Field.Error` and focus moves to the first invalid one.

### H. Only the owner, no match and load failure — `EmptyState`, `ListState`, `Alert` (conditional)

With only the owner, a small `EmptyState` under the table invites the first teammate. A `ListState` (`size="medium"`), `No matching users` with Clear filters, sits in the table's `#empty` slot. When the list fails to load, a danger `Alert` with Retry takes the table's place.

### Outcomes — through `toast`

With the sample, invitations, role and team changes, deactivations, resends and removals end in a success toast. With your `users` the block only emits: the page toasts once each request resolves (with Undo where this page offers it), so nothing claims success before the server does. They are not deploys, so no toast carries Edit or Redeploy. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `UsersUser`, `UsersTeam`, `UsersInvitation` and `UsersProps` are exported from `account-users.vue`, and `sample.ts` holds the people and teams the block renders when `users` or `teams` is left out (and never while `loading` or `error` is set).

| Prop                | Type                  | What it does                                                                                                                                                                                                                                                                  |
| ------------------- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`             | `UsersUser[]`         | The people of the account; filtered, sorted and paged in the browser. The owner alone shows the invite empty state.                                                                                                                                                           |
| `teams`             | `UsersTeam[]`         | Every team, the options of the Teams pickers.                                                                                                                                                                                                                                 |
| `loading`           | `boolean`             | A request is in flight. With no rows it is the first load; with rows it is a refresh.                                                                                                                                                                                         |
| `error`             | `ResourceErrorInput`  | Why the load failed, shown in the danger `Alert` with Retry that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `inviteTeams`       | `string[]`            | The team values an invitation starts with; left out, none (the sample preselects Developers).                                                                                                                                                                                 |
| `defaultInviteOpen` | `boolean`             | Opens the invite drawer on mount.                                                                                                                                                                                                                                             |
| `defaultEditRoleId` | `string`              | Opens the Edit role drawer for the user with this id on mount.                                                                                                                                                                                                                |
| `defaultQuery`      | `PropertyFilterQuery` | Filter tokens applied on mount, for a link that opens the list already filtered.                                                                                                                                                                                              |

| Event               | Payload                           | When                                                                                    |
| ------------------- | --------------------------------- | --------------------------------------------------------------------------------------- |
| `invite`            | `(event, { email, role, teams })` | Send invitation passed validation; the person is already in the list as Invited.        |
| `refresh`           | `(event)`                         | Refresh.                                                                                |
| `retry`             | `(event)`                         | Retry in the error alert.                                                               |
| `role-change`       | `(event, { user, role })`         | Save role, or Undo in its toast; the row already shows the new role.                    |
| `teams-change`      | `({ user, teams })`               | A row's Teams picker closed with a different set of teams, or Undo in its toast.        |
| `resend-invitation` | `(event, user)`                   | Resend invitation in the row menu.                                                      |
| `deactivate`        | `(event, user)`                   | Deactivate in the row menu; the row already reads Inactive.                             |
| `reactivate`        | `(event, user)`                   | Reactivate in the row menu; the row already reads Active.                               |
| `remove`            | `(event, user)`                   | Remove user or Cancel invitation was confirmed; the row is already gone from the table. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import AccountUsers from './account-users.vue'

  const { data, teams, pending, error, refresh, invite, setRole, setTeams, remove } = useUsers()
  const loadError = 'The users could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountUsers
    :users="data ?? []"
    :teams="teams"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
    @invite="(event, values) => invite(values)"
    @role-change="(event, { user, role }) => setRole(user.id, role)"
    @teams-change="({ user, teams }) => setTeams(user.id, teams)"
    @remove="(event, user) => remove(user.id)"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Guard unsaved entries: while the Invite user or Edit role drawer is open and differs from how it opened, it registers with `useLeaveGuard` from `@aziontech/ui/use-leave-guard`, so Cancel, Escape, the overlay and a route change ask before discarding (the unsaved-changes `ConfirmDialog`, as `edit/edit-rule-builder` does). A submit that the page answers by closing the drawer never asks.
- Show pending invitations in the same list, marked Invited, with Resend and Cancel.
- Name the teams in the invitation toast and in every team change, and offer Undo for a team change.
- Say what stays when a person is removed (their teams and the resources they created).
- Keep the owner's row visible, with its controls locked and the reason on the tooltip; the owner keeps View profile.
- Say in the role dialog what the chosen role allows, and that teams still decide the resources.

## Don't

- Don't grant a resource permission to one person here; teams are the only way. The role covers account settings only.
- Don't offer Owner in the role list; ownership is transferred elsewhere.
- Don't apply an invitation without a team silently; a person with no team gets no access, so the form asks for one.
- Don't hide the email of an invited person; it is the only name they have until they accept.

## Copy

- **Translate or reword through `labels`:** every string lives in `users-copy.ts`; pass `labels` with any key (`{ inviteUser: 'Convidar usuário' }`) to replace it.
- **Title:** `Users`. **Action:** `Invite user`; the drawer title `Invite user`, the submit `Send invitation`.
- **Roles:** `Owner`, `Admin`, `Developer`, `Viewer`; the drawer `Edit role` with `Save role`.
- **Statuses:** `Active`, `Invited`, `Inactive`; **Last active** for an invitation: `Not signed in yet`.
- **Errors:** `Enter the email address to invite.`, `Enter an email address like name@example.com.`, `This person is already in the account.`, `Choose at least one team, or they get no access.`
- **Toasts:** `Invitation sent to sam.okafor@example.com.`, `Teams updated for Priya Nair.`, `Jordan Reyes is now Developer.`, `Invitation sent again to sam.okafor@example.com.`, `Jordan Reyes removed from the account.`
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

- Default: six people (the owner, four active or inactive, one invited) with the property filter, Refresh, Download CSV, preferences, inline team changes, View profile, Edit role, resend, cancel and remove wired.
- Invite: the invite drawer open (`defaultInviteOpen`).
- EditRole: the Edit role dialog open for Jordan Reyes (`defaultEditRoleId`).
- OnlyOwner: the owner alone (`users` holds only the owner) and the invite empty state.
- Loading: the first load (`loading` with no `users`).
- Error: the list did not load (`error` is set); a danger Alert with the message and Retry.
- NoMatch: a `defaultQuery` with the free text kubernetes, a search that matches no user; the table says No matching users with Clear filters.

## Related

- `account/account-team-permissions`: what each team can do.
- `account/account-mfa-settings`: who has multi-factor authentication on.
- `account/account-activity-history`: where invitations and removals are audited.
- `state/state-form-validation` (SectionRejected): the error pattern the invite form follows.

## Variants

- `Default` — primary (the files below)
- `Invite` — The Invite user drawer open over the list: Email and Teams (Developers preselected), Cancel and Send invitation; Send with an empty, malformed or existing email or no team shows the error on that field and focuses it.
- `EditRole` — The Edit role drawer open for Jordan Reyes: a role Select (Admin, Developer, Viewer) whose description says what the role allows, Cancel and Save role; saving changes the Role tag and raises a toast with Undo.
- `OnlyOwner` — An account with only its owner: the owner's row, then a small EmptyState that invites the first teammate.
- `NoMatch` — A search that matches no user: the filter keeps the token, Invite users stays, and the table's ListState says No matching users with Clear filters.
- `Loading` — The first load: the controls row and the table's loading rows.
- `Error` — The users did not load: a danger Alert with Retry replaces the table; Retry loads them.

Each variant is the same screen in another state: `get_block("account/account-users", { variant })`, or the file under `blocks/account/account-users/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-users`.

- `blocks/account/account-users/account-users.vue` (`Default`)
- `blocks/account/account-users/sample.ts`
- `blocks/account/account-users/account-users-format.ts`
- `blocks/account/account-users/users-copy.ts`
- `blocks/account/account-users/parts/invite-user-drawer.vue`
- `blocks/account/account-users/parts/user-profile-dialog.vue`
- `blocks/account/account-users/parts/user-role-drawer.vue`
- `blocks/account/account-users/parts/users-table.vue`
- `blocks/account/account-users/parts/users-load-error.vue`
- `blocks/account/account-users/parts/users-leave-dialog.vue`
