# AccountTeamPermissions (`account/account-team-permissions`)

> Teams and their permissions. The primary is the Teams and permissions list: a `PageHeader` with Create team, the view-table `CollectionControls` row (its filter, Refresh, Download CSV and the preferences) over a `Table` of teams (name as `TableCellLink` with a square `Avatar` and the description, permissions as `TableCellTags` with `+N`, members, `TableCellStatus`, and `TableCellActions` with Edit, Duplicate and Delete behind a `ConfirmDialog`), on one `useCollection`. The CreateTeam variant is the permission matrix: General (name, description), a Permissions table grouped by area with View and Edit columns, a group `Checkbox` that is indeterminate when partly checked, filter, Select all and Clear, Edit implying View, and a `SaveBar`. The EditTeam variant fills it with a saved team and adds Members (add from the account's users, remove) and Delete team. The list, its states and EditTeam are page bodies for ConsoleLayout, rendered in its default slot (EditTeam sets the trail Teams and permissions › the team with `ConsoleLayout.Breadcrumb`); CreateTeam is a full page in the creation frame of `create/create-page` (a `AppHeader` with Back to Teams and permissions, no rail). Both forms register with the app-wide leave guard (`useLeaveGuard`).

- Surface: app
- Source: `blocks/account/account-team-permissions/account-team-permissions.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-team-permissions")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `ellaGrantAvatar`, `dylanRossAvatar`, `chloeParkAvatar`, `finnWalshAvatar`, `avaWilsonAvatar`, `brianHughesAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionControls](../../components/collection-controls.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-collection`, `use-leave-guard`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-form`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

teams; teams and permissions; roles; roles and permissions; permission matrix; access control; rbac; create team; user groups; times e permissões; papéis e permissões; matriz de permissões; controle de acesso; criar time; edit team; team members; editar time; membros do time

Who can do what in the account. An admin keeps one team per role (Administrators, Developers, Security, Finance), sees what each grants and how many people it covers, and creates or edits a team by ticking View and Edit per resource in one matrix. Two parts make up access, said the same way here and in `account/account-users`: a person's role decides what they can do on the account, and their teams decide which resources they reach, so the list of teams is the whole resource model. The list is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`. Edit team is a page body too, since editing a resource stays in the console; Create team is a full page in the creation frame instead (building block I).

## When to use

- Role-based access for an account or organization: teams, roles or groups that bundle permissions.
- Any grant of view and edit rights over a fixed list of resources.

## When not to use

- Inviting people or assigning them to teams: a users list with a team `MultiSelect` per person.
- Credentials that act as one person: use `account/account-personal-tokens`.
- Feature flags or plan entitlements: use `settings/settings-form`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Teams and permissions` and the sentence that states the model. Actions: Documentation and the primary `Create team` at `size="medium"`, which opens the CreateTeam page.

### B. Controls row — `CollectionControls` (required)

The view-table controls row (`view/view-table`): one `CollectionControls` bound with `:property-filter-props` and `:preferences-props`, its filter over name, description and status, then Refresh, Download CSV (every match through the table's `exportCsv`, disabled with its reason when nothing matches) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters. Hidden when there is no team.

### C. Team table — `Card`, `DataTable`, `DataTablePagination`, `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `Avatar`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`. Name: a square `Avatar` with the initials, the name as `TableCellLink` to the team's page and its description under it. Permissions: `TableCellTags` shows as many as fit and the rest behind `+N`; a team with every permission shows one `All permissions` tag. Members as a number, Status as `TableCellStatus` (Active, Inactive).

### D. Row actions — `DropdownMenu`, `ConfirmDialog` (required)

`TableCellActions` named after the team: Edit and Duplicate, then Delete in its own group. Edit and Duplicate emit `row-action` for the page to open the team or copy it. Delete asks in a `ConfirmDialog` that says how many members lose what the team grants, then removes the row and emits `delete`.

### E. No match and empty — `ListState`, `EmptyState` (required)

A medium `ListState`, `No matching teams` with Clear filters, in the table's `#empty` slot; `No teams yet` with Create team in a flush `Card` when the account has none.

### F. Load failure — `Alert` (conditional)

When the teams do not load, a danger `Alert` with Retry takes the table's place and the heading stays.

### G. Members — `Button`, `Avatar`, `IconButton` (EditTeam)

Variant EditTeam only; it adds `Combobox`, `Item`, `SettingsGroup`, `SettingsRow`, `Switch`, `Textarea`, `Checkbox`, `Alert` and `SaveBar`.

On the Edit team page, a Members section above the matrix: an Add member `Combobox` over the account's users (`allow-custom` off, each option the name with the email as its description) with an Add button, then the members as `Item` rows in the same flush `Card` (`parts/team-members-group.vue`), each with a square `Avatar` (the photo, or the initials), name, email and a Remove `IconButton` named `Remove <name>`. With no member, one row says the team grants nothing until someone joins. Members join from existing users only; inviting a new person belongs to `account/account-users`.

### H. Delete team and save — `ConfirmDialog`, `Button` (EditTeam)

A Delete team section at the end of the form opens a `ConfirmDialog` that says how many members lose what the team grants; the confirm button spins while the request runs. On Edit team the floating `SaveBar` appears only once something differs from the saved team: it says `You have unsaved changes.` and offers Discard and Save. On both pages the form registers with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`; the app installs it once with `installLeaveGuard(router)`): with unsaved changes, every route change (Cancel, Back to teams, the back button, the breadcrumb, a rail row) and a reload or tab close first open the `Unsaved changes` dialog (Keep editing or Discard changes); nothing typed is lost silently. The block intercepts no click and never sets `window.location`.

### I. Creation frame — `IconButton` (CreateTeam)

Variant CreateTeam only; it adds `AppHeader`, `Brand` and `Breadcrumb`.

Creating a team is a full page in the creation frame of `create/create-page`, not a page body in `ConsoleLayout`: a `AppHeader` with no rail, a small outlined `IconButton` named `Back to Teams and permissions` that returns to the list, the `Brand` linking home, a `Breadcrumb` (`Teams and permissions` › `Create team`) and nothing on the right: the frame is for one task, so it carries no account control that does nothing. The form scrolls in the `main` under it, and its `SaveBar variant="centered"` floats at the bottom of that scroll region. Edit team is not a flow but a resource page: it renders in the default slot of `ConsoleLayout` (rail and header from the layout, no `main` of its own), sets the trail `Teams and permissions` › the team name with `ConsoleLayout.Breadcrumb`, and saves like a settings page: a floating `SaveBar` (You have unsaved changes., Discard, Save with ⌘ S) slides in once the team differs from what was saved, and leaves after a save or a Discard.

### J. Permission matrix — `ListState` (CreateTeam, EditTeam)

The matrix is the `Table` compound composed by hand, `bordered`: `aria-label="Permissions granted by this team"` names it, `Table.Header` holds Resource, View and Edit as `Table.HeadCell`s, and each area is one `Table.Body` whose first `Table.Row` carries the area's group `Checkbox` and whose next rows are the resources, with a `Checkbox` per action in a centred `Table.Cell` (a dash for an action the resource does not have). When the filter matches nothing, a small `EmptyState` (`No matching permissions`) with Clear filter takes the table's place.

### Outcomes — through `toast`

The list emits Duplicate and Delete, and CreateTeam and EditTeam emit `submit` and `delete`; the page that runs the request ends it in a success toast, never the block (the CreateTeam and EditTeam variants simulate the request and its toast; the parts do not) (Team changes are not deploys, so the toast has no Edit or Redeploy). The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The list takes its teams through props and emits every action; it fetches nothing. `TeamPermissionsTeam` and `TeamPermissionsProps` are exported from `account-team-permissions.vue`, and `sample.ts` holds the sample teams the block renders when `teams` is left out (and never while `loading` or `error` is set). CreateTeam and EditTeam are separate pages (`parts/create-team-page.vue`, `parts/edit-team-page.vue`) with their own form state, props in and events out:

- CreateTeam takes `saving` (the request is in flight), `error` (set when it failed, so the unsaved-changes guard stays) and `homeHref` (where the product mark leads, default `/home`), and emits `submit` with `CreateTeamValues` (name, description, active, permissions); on success the app opens the new team.
- EditTeam takes `team` (`EditTeamRecord`, the saved team; left out, `sampleEditedTeam`), `users` (`EditTeamUser[]`, the account users Add member lists; left out, `sampleAccountUsers`), `saving` and `deleting`. It emits `submit` with the edited `EditTeamRecord`: run the request, then pass the saved team back as `team`, which resets what Discard returns to. It emits `delete` once Delete team is confirmed: run the request and navigate back to the teams list; the dialog closes when `deleting` ends.

| Prop      | Type                    | What it does                                                                                                                                                                                                                                                                  |
| --------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `teams`   | `TeamPermissionsTeam[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                                                                                                                                                  |
| `loading` | `boolean`               | A request is in flight. With no teams it is the first load (the table shows its loading rows); with teams Refresh spins.                                                                                                                                                      |
| `error`   | `ResourceErrorInput`    | Why the load failed, shown in the danger `Alert` with Retry that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `labels`  | `TeamPermissionsLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`.                                                                                                                                                                                        |

| Event        | Payload                    | When                                                                     |
| ------------ | -------------------------- | ------------------------------------------------------------------------ |
| `refresh`    | `(event)`                  | Refresh.                                                                 |
| `retry`      | `(event)`                  | Retry in the error alert.                                                |
| `row-action` | `(event, { value, team })` | Edit or Duplicate in the row menu.                                       |
| `delete`     | `(event, team)`            | The delete dialog was confirmed; the row is already gone from the table. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import AccountTeamPermissions from './account-team-permissions.vue'

  const { data, pending, error, refresh } = useTeams()
  const loadError = 'The teams could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountTeamPermissions
    :teams="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Grant through teams only, and say so in the page description.
- In the matrix, make Edit imply View: checking Edit checks View, clearing View clears Edit.
- Give each area a group checkbox that is indeterminate when partly checked.
- Show how many permissions are selected out of the total while editing.
- Say how many people lose access before a team is deleted.

## Don't

- Don't list permissions as a long paragraph in the table; use `TableCellTags` with `+N`.
- Don't offer an Edit checkbox for a resource that has no edit action; show a dash with a hidden "Not available".
- Don't save a team with no permission; say so above the matrix.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/team-permissions-copy.ts`; pass `labels` with any key (`{ createTeam: 'Criar time' }`) to replace it. The create and edit pages (`parts/create-team-page.vue`, `parts/edit-team-page.vue`) take the same `labels`.
- **Title:** `Teams and permissions`. **Create:** `Create team`; the page title is `Create team`, the save button `Create`.
- **Permissions:** `View <Resource>`, `Edit <Resource>`; the whole set reads `All permissions`.
- **Matrix hint:** `What this team can see and change. 3 of 15 selected.`
- **Errors:** `This field is required.` under Name; `Select at least one permission.` above the matrix.
- **Edit:** the page title is `Edit team`, the save button `Save`; `Team "Developers" updated.` after saving.
- **Members:** `Add member`, `Search users of this account`, `Remove <name>`; `Choose a user to add.` when Add is pressed with nothing chosen.
- **Delete:** `Delete team`; `The 12 members of “Developers” lose the permissions it grants, unless another team grants them.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The matrix is the `DataTable` (role `table`) named by its `aria-label`, with column headers Resource, View and Edit and one row group per area whose first row holds the area's checkbox.
- Each matrix checkbox is named `View <Resource>` or `Edit <Resource>`; the area checkbox is named by its label and reports mixed when partly checked.
- After a failed save, focus moves to the name field or to the permissions filter.
- Members are a list named `Members`; after Remove, focus moves to the next member's Remove button, or to Add member when the list is empty.
- The filter is named Filter teams; Refresh and Download CSV carry an accessible name and a tooltip.
- The Back button of the creation frame is named `Back to Teams and permissions`.
- Table name links say where they go on their tooltip; the row menu is named `Actions for <team>`.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The team rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter edits the focused team as the row menu's Edit does, and Delete or Backspace opens the delete dialog. After a delete, focus lands on the next row.
- Create team opens with focus in the Name field.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits Create team from any field, the same as Create.
- In Edit team, `⌘ S` (`Ctrl S` off Apple) saves while the team has unsaved changes, the same as Save; with no changes there is no bar and it does nothing. Both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: `teams` holds five teams (one with every permission, one inactive with no members) with the property filter, Refresh, Download CSV, preferences, sorting, row menus, duplicate and delete wired.
- CreateTeam: the create page in the creation frame (Back to Teams and permissions, no rail) with three permissions preselected; the matrix filter, Select all, Clear, Edit-implies-View, required name and at-least-one-permission errors, and a success toast on Create. Cancel and Create sit in a `SaveBar variant="centered"`, a raised card centred over the bottom of the scroll region. A filter with no match shows a small `EmptyState` with Clear filter.
- EditTeam: a page body in the console shell, a saved team with three members and six permissions; add and remove members, Discard, Save with a success toast, Delete team behind a `ConfirmDialog`.
- Empty: no team yet (`teams` is `[]`); the heading and an empty state with Create team.
- Loading: the first load (`loading` with no `teams`); the controls row and the table's loading rows.
- Error: the teams did not load (`error` is set); a danger Alert with the message and Retry.

## Related

- `view/view-table`: the list page this one follows.
- `create/create-page`: the create page frame of the CreateTeam variant.
- `account/account-users`: invites people and assigns teams per person.
- `account/account-activity-history`: where role and team changes are audited.
- `account/account-personal-tokens`: tokens act with the permissions of the person who created them.

## Variants

- `Default` — primary (the files below)
- `CreateTeam` — The Create team page in the creation frame (a `AppHeader` with Back to Teams and permissions, the brand and a breadcrumb; no rail): name and description, the View and Edit permission matrix as a `Table` grouped by area with group checkboxes (a `ListState` no-match state with Clear filter when the filter matches nothing), filter, Select all and Clear, a status Switch, and Cancel and Create in a centered SaveBar floating over the bottom of the form; errors on the name field and above the matrix.
- `EditTeam` — The Edit team page, a page body in the console shell (the trail Teams and permissions › the team, set with `ConsoleLayout.Breadcrumb`): the CreateTeam form filled with a saved team, a Members section (Add member `Combobox` over the account's users with Add, each member with Remove), Delete team behind a `ConfirmDialog`, its bands as flush `Card`s of `SettingsRow` and member `Item` rows, and a floating `SaveBar` with Discard and Save that appears only once something changed.
- `Empty` — No team yet: the heading and a flush EmptyState with Create team replace the controls row and the table.
- `Loading` — The first load: the controls row and the table's loading rows.
- `Error` — The teams did not load: a danger Alert with Retry replaces the table; Retry loads them.

Each variant is the same screen in another state: `get_block("account/account-team-permissions", { variant })`, or the file under `blocks/account/account-team-permissions/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-team-permissions`.

- `blocks/account/account-team-permissions/account-team-permissions.vue` (`Default`)
- `blocks/account/account-team-permissions/sample.ts`
- `blocks/account/account-team-permissions/parts/create-team-page.vue`
- `blocks/account/account-team-permissions/parts/edit-team-page.vue`
- `blocks/account/account-team-permissions/parts/team-form-header.vue`
- `blocks/account/account-team-permissions/parts/team-leave-dialog.vue`
- `blocks/account/account-team-permissions/parts/team-permissions-field.vue`
- `blocks/account/account-team-permissions/parts/team-status-group.vue`
- `blocks/account/account-team-permissions/lib/team-form.ts`
- `blocks/account/account-team-permissions/parts/teams-load-error.vue`
- `blocks/account/account-team-permissions/lib/team-permissions-copy.ts`
- `blocks/account/account-team-permissions/parts/team-members-group.vue`
