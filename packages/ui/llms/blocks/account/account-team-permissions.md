# AccountTeamPermissions (`account/account-team-permissions`)

> The teams of an account and what each one can reach. An admin lists teams, creates or edits one by ticking View and Edit per resource, and sets who belongs to it. Use it for role-based access; to invite people or change one person's role use `account/account-users`.

- Surface: app
- Source: `blocks/account/account-team-permissions/account-team-permissions.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-team-permissions")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `ellaGrantAvatar`, `dylanRossAvatar`, `chloeParkAvatar`, `finnWalshAvatar`, `avaWilsonAvatar`, `brianHughesAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionControls](../../components/collection-controls.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [SaveBar](../../components/save-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), `use-collection`, `use-entry-focus`, `use-leave-guard`, `use-shortcuts`, `utils/resource-error`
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

- A. Page heading — `PageHeader`, `Button` (required)
- B. Controls row — `CollectionControls` (required)
- C. Team table — `Card`, `DataTable`, `DataTablePagination`, `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `Avatar`, `useCollection` (required)
- D. Row actions — `DropdownMenu`, `ConfirmDialog` (required)
- E. No match and empty — `ListState`, `EmptyState` (required)
- F. Load failure — `Alert` (conditional)
- G. Members — `Button`, `Avatar`, `IconButton` (EditTeam)
- H. Delete team and save — `ConfirmDialog`, `Button` (EditTeam)
- I. Creation frame — `IconButton` (CreateTeam)
- J. Permission matrix — `ListState` (CreateTeam, EditTeam)
- Outcomes — through `toast`

What each part takes: [account-team-permissions/api.md](account-team-permissions/api.md#building-blocks).

## Data

The list takes its teams through props and emits every action; it fetches nothing. `TeamPermissionsTeam` and `TeamPermissionsProps` are exported from `account-team-permissions.vue`, and `sample.ts` holds the teams the preview passes. With `teams` left out the page says there is no team yet, never a sample. CreateTeam and EditTeam are separate pages (`parts/create-team-page.vue`, `parts/edit-team-page.vue`) with their own form state, props in and events out:

- CreateTeam takes `saving` (the request is in flight), `error` (set when it failed, so the unsaved-changes guard stays) and `homeHref` (where the product mark leads, default `/home`), and emits `submit` with `CreateTeamValues` (name, description, active, permissions); on success the app opens the new team.
- EditTeam takes `team` (`EditTeamRecord`, the saved team; left out, the page says `Team not found` and links back to the list), `users` (`EditTeamUser[]`, the account users Add member lists; left out, there is nobody to add), `saving`, `deleting` and `deleteError`. It emits `submit` with the edited `EditTeamRecord`: run the request, then pass the saved team back as `team`, which resets what Discard returns to. It emits `delete` once Delete team is confirmed: run the request and navigate back to the teams list; the dialog stays open while `deleting` is set, closes when it ends with no `deleteError`, and shows `deleteError` in a danger `Alert` so the person can try again.

| Prop | Type | What it does |
| --- | --- | --- |
| `teams` | `TeamPermissionsTeam[]` | The rows; the filter, the sort and the pages run on them in the browser. Pass `[]` for an account with none. |
| `loading` | `boolean` | A request is in flight. With no teams it is the first load (the table shows its loading rows); with teams Refresh spins. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again that replaces the controls and the table. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete team spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `labels` | `TeamPermissionsLabels` | Copy that replaces the English defaults, key by key; the parts take the same `labels`. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, team })` | Edit or Duplicate in the row menu. |
| `delete` | `(event, team)` | The delete dialog was confirmed; the row stays until your page removes it. |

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

## Variants

- `Default` — primary (the files below)
- `CreateTeam` — Use for the page behind Create team: a name and the permission matrix in the creation frame. Copy `parts/create-team-page.vue`.
- `EditTeam` — Use for the page of one saved team: the same form plus its members and Delete team. Copy `parts/edit-team-page.vue`.
- `Empty` — Use when the account has no team: pass `[]`. The page keeps its heading and offers Create team.
- `Loading` — Use while the first request runs: pass `loading` with no teams. A refresh keeps the rows on screen.
- `Error` — Use when the teams could not load: pass the message in `error`, and answer `retry`.

Each variant is the same screen in another state: `get_block("account/account-team-permissions", { variant })`, or the file under `blocks/account/account-team-permissions/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-team-permissions`, or read every file on [account-team-permissions/code.md](account-team-permissions/code.md).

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
