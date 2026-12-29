# AccountTeamPermissions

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

`TableCellActions` named after the team: Edit and Duplicate, then Delete in its own group. Edit and Duplicate emit `row-action` for the page to open the team or copy it. Delete asks in a `ConfirmDialog` that says how many members lose what the team grants, then emits `delete`. The row stays until your page takes it out of its data: the dialog stays open while `deleting` is set, closes when `deleting` ends with no `deleteError` or the row leaves the data, and shows `deleteError` in a danger `Alert` so the person can try again.

### E. No match and empty — `ListState`, `EmptyState` (required)

A medium `ListState`, `No matching teams` with Clear filters, in the table's `#empty` slot; `No teams yet` with Create team in a flush `Card` when the account has none.

### F. Load failure — `Alert` (conditional)

When the teams do not load, a danger `Alert` with Try again takes the table's place and the heading stays.

### G. Members — `Button`, `Avatar`, `IconButton` (EditTeam)

Variant EditTeam only; it adds `Combobox`, `Item`, `SettingsGroup`, `SettingsRow`, `Switch`, `Textarea`, `Checkbox`, `Alert` and `SaveBar`.

On the Edit team page, a Members section above the matrix: an Add member `Combobox` over the account's users (`allow-custom` off, each option the name with the email as its description) with an Add button, then the members as `Item` rows in the same flush `Card` (`parts/team-members-group.vue`), each with a square `Avatar` (the photo, or the initials), name, email and a Remove `IconButton` named `Remove <name>`. With no member, one row says the team grants nothing until someone joins. Members join from existing users only; inviting a new person belongs to `account/account-users`.

### H. Delete team and save — `ConfirmDialog`, `Button` (EditTeam)

A Delete team section at the end of the form opens a `ConfirmDialog` that says how many members lose what the team grants; the confirm button spins while the request runs, and a refusal shows in the dialog. On Edit team the floating `SaveBar` appears only once something differs from the saved team: it says `You have unsaved changes.` and offers Discard and Save. On both pages the form registers with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`; the app installs it once with `installLeaveGuard(router)`): with unsaved changes, every route change (Cancel, Back to teams, the back button, the breadcrumb, a rail row) and a reload or tab close first open the `Unsaved changes` dialog (Keep editing or Discard changes); nothing typed is lost silently. The block intercepts no click and never sets `window.location`.

### I. Creation frame — `IconButton` (CreateTeam)

Variant CreateTeam only; it adds `AppHeader`, `Brand` and `Breadcrumb`.

Creating a team is a full page in the creation frame of `create/create-page`, not a page body in `ConsoleLayout`: a `AppHeader` with no rail, a small outlined `IconButton` named `Back to Teams and permissions` that returns to the list, the `Brand` linking home, a `Breadcrumb` (`Teams and permissions` › `Create team`) and nothing on the right: the frame is for one task, so it carries no account control that does nothing. The form scrolls in the `main` under it, and its `SaveBar variant="centered"` floats at the bottom of that scroll region. Edit team is not a flow but a resource page: it renders in the default slot of `ConsoleLayout` (rail and header from the layout, no `main` of its own), sets the trail `Teams and permissions` › the team name with `ConsoleLayout.Breadcrumb`, and saves like a settings page: a floating `SaveBar` (You have unsaved changes., Discard, Save with ⌘ S) slides in once the team differs from what was saved, and leaves after a save or a Discard.

### J. Permission matrix — `ListState` (CreateTeam, EditTeam)

The matrix is the `Table` compound composed by hand, `bordered`: `aria-label="Permissions granted by this team"` names it, `Table.Header` holds Resource, View and Edit as `Table.HeadCell`s, and each area is one `Table.Body` whose first `Table.Row` carries the area's group `Checkbox` and whose next rows are the resources, with a `Checkbox` per action in a centred `Table.Cell` (a dash for an action the resource does not have). When the filter matches nothing, a small `EmptyState` (`No matching permissions`) with Clear filter takes the table's place.

### Outcomes — through `toast`

The list emits Duplicate and Delete, and CreateTeam and EditTeam emit `submit` and `delete`; the page that runs the request ends it in a success toast, never the block (the CreateTeam and EditTeam variants simulate the request and its toast; the parts do not) (Team changes are not deploys, so the toast has no Edit or Redeploy). The page calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The list takes its teams through props and emits every action; it fetches nothing. `TeamPermissionsTeam` and `TeamPermissionsProps` are exported from `account-team-permissions.vue`, and `sample.ts` holds the teams the preview passes. With `teams` left out the page says there is no team yet, never a sample. CreateTeam and EditTeam are separate pages (`parts/create-team-page.vue`, `parts/edit-team-page.vue`) with their own form state, props in and events out:

- CreateTeam takes `saving` (the request is in flight), `error` (set when it failed, so the unsaved-changes guard stays) and `homeHref` (where the product mark leads, default `/home`), and emits `submit` with `CreateTeamValues` (name, description, active, permissions); on success the app opens the new team.
- EditTeam takes `team` (`EditTeamRecord`, the saved team; left out, the page says `Team not found` and links back to the list), `users` (`EditTeamUser[]`, the account users Add member lists; left out, there is nobody to add), `saving`, `deleting` and `deleteError`. It emits `submit` with the edited `EditTeamRecord`: run the request, then pass the saved team back as `team`, which resets what Discard returns to. It emits `delete` once Delete team is confirmed: run the request and navigate back to the teams list; the dialog stays open while `deleting` is set, closes when it ends with no `deleteError`, and shows `deleteError` in a danger `Alert` so the person can try again.

| Prop          | Type                    | What it does                                                                                                                                                                                                                                                                          |
| ------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `teams`       | `TeamPermissionsTeam[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none.                                                                                                                                                                          |
| `loading`     | `boolean`               | A request is in flight. With no teams it is the first load (the table shows its loading rows); with teams Refresh spins.                                                                                                                                                              |
| `error`       | `ResourceErrorInput`    | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `deleting`    | `boolean`               | The delete request is in flight: the dialog stays open and Delete team spins; when it ends with no `deleteError`, the dialog closes.                                                                                                                                                  |
| `deleteError` | `string`                | Why the delete was refused, shown in the dialog, which stays open for another try.                                                                                                                                                                                                    |
| `labels`      | `TeamPermissionsLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`.                                                                                                                                                                                                |

| Event        | Payload                    | When                                                                       |
| ------------ | -------------------------- | -------------------------------------------------------------------------- |
| `refresh`    | `(event)`                  | Refresh.                                                                   |
| `retry`      | `(event)`                  | Try again in the error alert.                                              |
| `row-action` | `(event, { value, team })` | Edit or Duplicate in the row menu.                                         |
| `delete`     | `(event, team)`            | The delete dialog was confirmed; the row stays until your page removes it. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { deleteTeam, useTeams } from '@/api'
  import AccountTeamPermissions, { type TeamPermissionsTeam } from './account-team-permissions.vue'

  const { data, pending, error, refresh } = useTeams()
  const loadError = 'The teams could not be loaded. Nothing was changed; try again.'
  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (_event: Event, team: TeamPermissionsTeam) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await deleteTeam(team.id)
      await refresh()
    } catch {
      deleteError.value = 'Could not delete the team. Try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <AccountTeamPermissions
    :teams="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
    :deleting="deleting"
    :delete-error="deleteError"
    @delete="onDelete"
  />
</template>
```

Then delete `sample.ts`; the page never imports it.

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
- **Permissions:** `View <what>`, `Edit <what>`: a product or resource name keeps its capitals (`Edit Domains`, `View Object Storage`), an area is lowercase (`Edit billing`, `View logs`); the whole set reads `All permissions`. The table, the matrix and any toast use the same label (`skills/azion-ui-microcopy`, Permission labels).
- **Matrix hint:** `What this team can see and change. 3 of 15 selected.`
- **Errors:** `This field is required.` under Name; `Select at least one permission.` above the matrix.
- **Edit:** the page title is `Edit team`, the save button `Save`; `Team "Developers" updated.` after saving.
- **Members:** `Add member`, `Search users of this account`, `Remove <name>`; `Choose a user to add.` when Add is pressed with nothing chosen.
- **Delete:** `Delete team`; `The 12 members of “Developers” lose the permissions it grants, unless another team grants them.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The matrix is a `Table` (role `table`) named by its `aria-label`, with column headers Resource, View and Edit and one row group per area whose first row holds the area's checkbox.
- Each matrix checkbox is named by the label of its permission (`Edit Domains`, `View logs`); the area checkbox is named by its label and reports mixed when partly checked.
- After a failed save, focus moves to the name field or to the permissions filter.
- Members are a list named `Members`; after Remove, focus moves to the next member's Remove button, or to Add member when the list is empty.
- The filter is named Filter teams; Refresh and Download CSV carry an accessible name and a tooltip.
- The Back button of the creation frame is named `Back to Teams and permissions`.
- Table name links say where they go on their tooltip; the row menu is named `Actions for <team>`.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- The team rows are one tab stop: Arrow Up and Arrow Down move between rows, Home and End jump to the first and last, Enter edits the focused team as the row menu's Edit does, and Delete or Backspace opens the delete dialog. After a delete, focus lands on the next row.
- Create team opens with focus in the Name field. On a touch screen no field takes focus on arrival, so the on-screen keyboard stays closed until the reader taps a field (`useEntryFocus`).
- `⌘ Enter` (`Ctrl Enter` off Apple) submits Create team from any field, the same as Create.
- In Edit team, `⌘ S` (`Ctrl S` off Apple) saves while the team has unsaved changes, the same as Save; with no changes there is no bar and it does nothing. Both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: `teams` holds five teams (one with every permission, one inactive with no members) with the property filter, Refresh, Download CSV, preferences, sorting, row menus, duplicate and delete wired.
- CreateTeam: the create page in the creation frame (Back to Teams and permissions, no rail) with three permissions preselected; the matrix filter, Select all, Clear, Edit-implies-View, required name and at-least-one-permission errors, and a success toast on Create. Cancel and Create sit in a `SaveBar variant="centered"`, a raised card centred over the bottom of the scroll region. A filter with no match shows a small `EmptyState` with Clear filter.
- EditTeam: a page body in the console shell, a saved team with three members and six permissions; add and remove members, Discard, Save with a success toast, Delete team behind a `ConfirmDialog`.
- Empty: no team yet (`teams` is `[]`); the heading and an empty state with Create team.
- Loading: the first load (`loading` with no `teams`); the controls row and the table's loading rows.
- Error: the teams did not load (`error` is set); a danger Alert with the message and Try again.

## Related

- `view/view-table`: the list page this one follows.
- `create/create-page`: the create page frame of the CreateTeam variant.
- `account/account-users`: invites people and assigns teams per person.
- `account/account-activity-history`: where role and team changes are audited.
- `account/account-personal-tokens`: tokens act with the permissions of the person who created them.
