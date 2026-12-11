# AccountTeamPermissions (`account/account-team-permissions`)

> Teams and their permissions. The primary is the Teams and permissions list: a `PageHeader` with Create team, the view-table controls row (`PropertyFilter`, Refresh and Download CSV as `IconButton`s, `CollectionPreferences`) over a `Table` of teams (name as `TableCellLink` with a square `Avatar` and the description, permissions as `TableCellTags` with `+N`, members, `TableCellStatus`, and `TableCellActions` with Edit, Duplicate and Delete behind a `ConfirmDialog`), on one `useCollection`. The CreateTeam variant is the permission matrix: General (name, description), a Permissions table grouped by area with View and Edit columns, a group `Checkbox` that is indeterminate when partly checked, filter, Select all and Clear, Edit implying View, and a `SaveBar`. The EditTeam variant fills it with a saved team and adds Members (add from the account's users, remove) and Delete team. The list, its states and EditTeam are page bodies for ConsoleLayout, rendered in its default slot (EditTeam sets the trail Teams and permissions › the team with `ConsoleLayout.Breadcrumb`); CreateTeam is a full page in the creation frame of `create/create-page` (a `AppHeader` with Back to Teams and permissions, no rail). Both forms register with the app-wide leave guard (`useLeaveGuard`).

- Surface: app
- Source: `blocks/account/account-team-permissions/account-team-permissions.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-team-permissions")`
- Components: [Alert](../../components/alert.md), [AppHeader](../../components/app-header.md), `ellaGrantAvatar`, `dylanRossAvatar`, `chloeParkAvatar`, `finnWalshAvatar`, `avaWilsonAvatar`, `brianHughesAvatar`, [Avatar](../../components/avatar.md), [Brand](../../components/brand.md), [Breadcrumb](../../components/breadcrumb.md), [Button](../../components/button.md), [Card](../../components/card.md), [Checkbox](../../components/checkbox.md), [CollectionPreferences](../../components/collection-preferences.md), [Combobox](../../components/combobox.md), [ConfirmDialog](../../components/confirm-dialog.md), [ConsoleLayout](../../components/console-layout.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [PageHeader](../../components/page-header.md), [PropertyFilter](../../components/property-filter.md), [SaveBar](../../components/save-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Switch](../../components/switch.md), [Table](../../components/table.md), `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-leave-guard`, `use-shortcuts`, `utils/resource-error`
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

### B. Controls row — `PropertyFilter`, `Tooltip`, `IconButton`, `CollectionPreferences` (required)

The view-table controls row (`view/view-table`): a `PropertyFilter` bound with `v-bind="propertyFilterProps"` over name, description and status, then Refresh and Download CSV as outlined `IconButton`s with a `Tooltip` each (Download CSV writes every match through the table's `exportCsv`, disabled with no match), and `CollectionPreferences` bound with `v-bind="preferencesProps"` for page size and visible columns. Hidden when there is no team.

### C. Team table — `Card`, `DataTable`, `DataTablePagination`, `TableCellActions`, `TableCellLink`, `TableCellStatus`, `TableCellTags`, `Avatar`, `useCollection` (required)

`DataTable` with `v-bind="tableProps"` in a flush `Card`. Name: a square `Avatar` with the initials, the name as `TableCellLink` to the team's page and its description under it. Permissions: `TableCellTags` shows as many as fit and the rest behind `+N`; a team with every permission shows one `All permissions` tag. Members as a number, Status as `TableCellStatus` (Active, Inactive).

### D. Row actions — `DropdownMenu`, `ConfirmDialog` (required)

`TableCellActions` named after the team: Edit and Duplicate, then Delete in its own group. Edit and Duplicate emit `row-action` for the page to open the team or copy it. Delete asks in a `ConfirmDialog` that says how many members lose what the team grants, then removes the row and emits `delete`.

### E. No match and empty — `EmptyState` (required)

`No matching teams` with Clear filters in the table's `#empty` slot; `No teams yet` with Create team in a flush `Card` when the account has none.

### F. Load failure — `Alert` (conditional)

When the teams do not load, a danger `Alert` with Retry takes the table's place and the heading stays.

### G. Members — `Button`, `Avatar`, `IconButton` (EditTeam)

Variant EditTeam only; it adds `Combobox`, `Field`, `SettingsGroup`, `Switch`, `Textarea`, `Checkbox`, `Alert` and `SaveBar`.

On the Edit team page, a Members section above the matrix: an Add member `Combobox` over the account's users (`allow-custom` off, each option the name with the email as its description) with an Add button, then the members as a list with a square `Avatar`, name, email and a Remove `IconButton` named `Remove <name>`. With no member, a dashed sentence says the team grants nothing until someone joins. Members join from existing users only; inviting a new person belongs to `account/account-users`.

### H. Delete team and save — `ConfirmDialog`, `Button` (EditTeam)

A Delete team section at the end of the form opens a `ConfirmDialog` that says how many members lose what the team grants; the confirm button spins while the request runs. On Edit team the floating `SaveBar` appears only once something differs from the saved team: it says `You have unsaved changes.` and offers Discard and Save. On both pages the form registers with the app-wide leave guard (`useLeaveGuard` from `@aziontech/ui/use-leave-guard`; the app installs it once with `installLeaveGuard(router)`): with unsaved changes, every route change (Cancel, Back to teams, the back button, the breadcrumb, a rail row) and a reload or tab close first open the `Unsaved changes` dialog (Keep editing or Discard changes); nothing typed is lost silently. The block intercepts no click and never sets `window.location`.

### I. Creation frame — `IconButton` (CreateTeam)

Variant CreateTeam only; it adds `AppHeader`, `Brand` and `Breadcrumb`.

Creating a team is a full page in the creation frame of `create/create-page`, not a page body in `ConsoleLayout`: a `AppHeader` with no rail, a small outlined `IconButton` named `Back to Teams and permissions` that returns to the list, the `Brand` linking home, a `Breadcrumb` (`Teams and permissions` › `Create team` or `Edit team`) and nothing on the right: the frame is for one task, so it carries no account control that does nothing. The form scrolls in the `main` under it, and its `SaveBar variant="centered"` floats at the bottom of that scroll region. Edit team is not a flow but a resource page: it renders in the default slot of `ConsoleLayout` (rail and header from the layout, no `main` of its own), sets the trail `Teams and permissions` › the team name with `ConsoleLayout.Breadcrumb`, and saves like a settings page: a floating `SaveBar` (You have unsaved changes., Discard, Save with ⌘ S) slides in once the team differs from what was saved, and leaves after a save or a Discard.

### J. Permission matrix — `EmptyState` (CreateTeam, EditTeam)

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
- EditTeam: in the same creation frame, a saved team with three members and six permissions; add and remove members, Discard, Save with a success toast, Delete team behind a `ConfirmDialog`.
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

- `Default` — primary (the code below)
- `CreateTeam` — The Create team page in the creation frame (a `AppHeader` with Back to Teams and permissions, the brand and a breadcrumb; no rail): name and description, the View and Edit permission matrix as a `Table` grouped by area with group checkboxes (a small `EmptyState` with Clear filter when the filter matches nothing), filter, Select all and Clear, a status Switch, and Cancel and Create in a centered SaveBar floating over the bottom of the form; errors on the name field and above the matrix.
- `EditTeam` — The Edit team page, a page body in the console shell (the trail Teams and permissions › the team, set with `ConsoleLayout.Breadcrumb`): the CreateTeam form filled with a saved team, a Members section (Add member `Combobox` over the account's users with Add, each member with Remove), Delete team behind a `ConfirmDialog`, its bands as flush `Card`s of `SettingsRow` and member `Item` rows, and a floating `SaveBar` with Discard and Save that appears only once something changed.
- `Empty` — No team yet: the heading and a flush EmptyState with Create team replace the controls row and the table.
- `Loading` — The first load: the controls row and the table's loading rows.
- `Error` — The teams did not load: a danger Alert with Retry replaces the table; Retry loads them.

Each variant is the same screen in another state: `get_block("account/account-team-permissions", { variant })`, or the file under `blocks/account/account-team-permissions/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { type TableColumn, type TableExposed } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { type FilteringProperty, useCollection } from '@aziontech/ui/use-collection'
  import { type ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, watch } from 'vue'

  import TeamsLoadError from './parts/teams-load-error.vue'
  import { sampleTeams } from './sample'

  /** Whether a team grants its permissions. */
  export type TeamPermissionsStatus = 'Active' | 'Inactive'

  /** One team of the account. */
  export interface TeamPermissionsTeam {
    /** Stable key, used in the team's page link. */
    id: string
    /** Display name. */
    name: string
    /** One line under the name. */
    description: string
    /** Permission keys the team grants, such as applications.view. */
    permissions: string[]
    /** How many people belong to the team. */
    members: number
    /** Whether the team grants its permissions. */
    status: TeamPermissionsStatus
  }

  export interface TeamPermissionsProps {
    /** The teams to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    teams?: TeamPermissionsTeam[]
    /** A request is in flight: with no teams it is the first load, with teams a refresh. */
    loading?: boolean
    /** Why the teams could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
  }

  const props = withDefaults(defineProps<TeamPermissionsProps>(), {
    teams: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    'row-action': [
      event: Event,
      payload: { value: DropdownMenuItemValue; team: TeamPermissionsTeam }
    ]
    delete: [event: MouseEvent, team: TeamPermissionsTeam]
  }>()

  type TeamRow = TeamPermissionsTeam & { permissionNames: string[] }

  const permissionLabels: Record<string, string> = {
    'applications.view': 'View applications',
    'applications.edit': 'Edit applications',
    'domains.view': 'View domains',
    'domains.edit': 'Edit domains',
    'firewall.view': 'View firewall',
    'firewall.edit': 'Edit firewall',
    'certificates.view': 'View certificates',
    'certificates.edit': 'Edit certificates',
    'storage.view': 'View storage',
    'storage.edit': 'Edit storage',
    'metrics.view': 'View metrics',
    'logs.view': 'View logs',
    'billing.view': 'View billing',
    'billing.edit': 'Edit billing',
    'users.view': 'View users',
    'users.edit': 'Edit users',
    'tokens.edit': 'Manage personal tokens'
  }
  const allPermissions = Object.keys(permissionLabels)

  const source = computed<TeamPermissionsTeam[]>(
    () => props.teams ?? (props.loading || props.error ? [] : sampleTeams)
  )
  const items = ref<TeamPermissionsTeam[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const rows = computed<TeamRow[]>(() =>
    items.value.map((team) => ({
      ...team,
      permissionNames: team.permissions.map((id) => permissionLabels[id] ?? id)
    }))
  )

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true, hideable: false },
    { accessorKey: 'permissionNames', header: 'Permissions', grow: 2 },
    { accessorKey: 'members', header: 'Members', sortable: true, minWidth: 100 },
    { accessorKey: 'status', header: 'Status', minWidth: 110, narrow: false },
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
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'account-teams' }
  })

  const teamsTableEl = ref<TableExposed<TeamRow> | null>(null)
  const exportCsv = () => teamsTableEl.value?.exportCsv({ filename: 'teams.csv' })

  const statusSeverity = (value: TeamPermissionsStatus): TagSeverity =>
    value === 'Active' ? 'success' : 'neutral'

  const loadFailed = computed(() => Boolean(props.error))
  const refreshing = computed(() => props.loading && items.value.length > 0)
  const noRows = computed(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const pending = ref<TeamPermissionsTeam | null>(null)
  const deleteOpen = ref(false)

  const onAction = (event: Event, value: DropdownMenuItemValue, row: TeamRow) => {
    const team = items.value.find((item) => item.id === row.id)
    if (!team) return
    if (value === 'delete') {
      pending.value = team
      deleteOpen.value = true
      return
    }
    emit('row-action', event, { value, team })
  }

  const onRowOpen = (event: MouseEvent | KeyboardEvent, row: TeamRow) => {
    if (event instanceof KeyboardEvent) onAction(event, 'edit', row)
  }

  const remove = (event: MouseEvent) => {
    const team = pending.value
    if (!team) return
    items.value = items.value.filter((item) => item.id !== team.id)
    deleteOpen.value = false
    emit('delete', event, team)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        title="Teams and permissions"
        description="A team is a named set of permissions. A person's role decides what they can do on the account; their teams decide which resources they reach."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/teams"
            target="_blank"
          />
          <Button
            label="Create team"
            icon="az az-plus"
            variant="primary"
            size="medium"
            href="/account/teams/new"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
        <header
          v-if="!loadFailed && (loading || status !== 'empty')"
          class="flex flex-wrap items-start gap-(--layout-group-gap)"
        >
          <div class="flex min-w-0 grow basis-(--container-2xs)">
            <PropertyFilter
              v-bind="propertyFilterProps"
              placeholder="Filter teams"
              aria-label="Filter teams"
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
                :loading="refreshing"
                aria-label="Refresh"
                @click="emit('refresh', $event)"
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
                :disabled="!matchingItems.length"
                aria-label="Download CSV"
                @click="exportCsv"
              />
            </Tooltip>
            <CollectionPreferences
              v-bind="preferencesProps"
              title="Table preferences"
            />
          </div>
        </header>

        <section
          :data-empty="noRows || undefined"
          class="flex min-h-0 flex-col data-[empty]:flex-1"
        >
          <TeamsLoadError
            v-if="loadFailed"
            key="blocked"
            :error="error"
            @retry="(event) => emit('retry', event)"
          />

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
                icon="az az-users"
                title="No teams yet"
                description="Create a team for each role in your organization, then add people to it."
              >
                <template #actions>
                  <Button
                    label="Create team"
                    icon="az az-plus"
                    variant="secondary"
                    size="small"
                    href="/account/teams/new"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <Card
            key="card-2"
            v-else
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <DataTable
                ref="teamsTableEl"
                v-bind="tableProps"
                :loading="loading"
                sortable
                :bordered="false"
                aria-label="Teams"
                @row-click="onRowOpen"
                @row-remove="(event, row) => onAction(event, 'delete', row)"
              >
                <template #cell-name="{ row }">
                  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                    <Avatar
                      :label="row.name"
                      size="small"
                      variant="square"
                    />
                    <div class="flex min-w-0 flex-col">
                      <TableCellLink
                        :label="row.name"
                        :href="`/account/teams/${row.id}`"
                        destination="Team settings"
                      />
                      <span class="truncate text-body-xs text-(--text-muted)">{{
                        row.description
                      }}</span>
                      <div
                        aria-hidden="true"
                        data-slot="narrow-summary"
                        class="mt-(--spacing-2xs) sm:hidden"
                      >
                        <TableCellStatus
                          :label="row.status"
                          :severity="statusSeverity(row.status)"
                        />
                      </div>
                    </div>
                  </div>
                </template>
                <template #cell-permissionNames="{ value }">
                  <TableCellTags
                    :items="value.length < allPermissions.length ? value : ['All permissions']"
                  />
                </template>
                <template #cell-members="{ value }">
                  <span class="tabular-nums">{{ value }}</span>
                </template>
                <template #cell-status="{ value }">
                  <TableCellStatus
                    :label="value"
                    :severity="statusSeverity(value)"
                  />
                </template>
                <template #header-actions>
                  <span class="sr-only">Actions</span>
                </template>
                <template #cell-actions="{ row }">
                  <TableCellActions
                    :name="row.name"
                    @select="(event, value) => onAction(event, value, row)"
                  >
                    <DropdownMenu.Group>
                      <DropdownMenu.Item
                        value="edit"
                        label="Edit"
                      />
                      <DropdownMenu.Item
                        value="duplicate"
                        label="Duplicate"
                      />
                    </DropdownMenu.Group>
                    <DropdownMenu.Group>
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
                    title="No matching teams"
                    description="No team matches these filters."
                  >
                    <template #actions>
                      <Button
                        label="Clear filters"
                        variant="outline"
                        size="small"
                        @click="clearFilters"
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
        </section>
      </section>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete team"
      :description="
        pending?.members
          ? `The ${pending.members} members of “${pending.name}” lose the permissions it grants, unless another team grants them.`
          : `“${pending?.name ?? ''}” has no members. Deleting it removes it from this list.`
      "
      confirm-label="Delete team"
      size="small"
      @confirm="remove"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import ellaGrantAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
import dylanRossAvatar from '@aziontech/ui/assets/placeholder-avatar-3.jpg'
import chloeParkAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
import finnWalshAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
import avaWilsonAvatar from '@aziontech/ui/assets/placeholder-avatar-7.jpg'
import brianHughesAvatar from '@aziontech/ui/assets/placeholder-avatar-8.jpg'

import type { TeamPermissionsTeam } from './account-team-permissions.vue'
import type { EditTeamRecord, EditTeamUser } from './parts/edit-team-page.vue'

export const sampleTeams: TeamPermissionsTeam[] = [
  {
    id: 'team-1',
    name: 'Administrators',
    description: 'Full access to the account',
    permissions: [
      'applications.view',
      'applications.edit',
      'domains.view',
      'domains.edit',
      'firewall.view',
      'firewall.edit',
      'certificates.view',
      'certificates.edit',
      'storage.view',
      'storage.edit',
      'metrics.view',
      'logs.view',
      'billing.view',
      'billing.edit',
      'users.view',
      'users.edit',
      'tokens.edit'
    ],
    members: 3,
    status: 'Active'
  },
  {
    id: 'team-2',
    name: 'Developers',
    description: 'Build and deploy applications',
    permissions: [
      'applications.view',
      'applications.edit',
      'domains.view',
      'storage.view',
      'storage.edit',
      'metrics.view',
      'logs.view'
    ],
    members: 12,
    status: 'Active'
  },
  {
    id: 'team-3',
    name: 'Security',
    description: 'Firewall rules and certificates',
    permissions: [
      'firewall.view',
      'firewall.edit',
      'certificates.view',
      'certificates.edit',
      'logs.view'
    ],
    members: 4,
    status: 'Active'
  },
  {
    id: 'team-4',
    name: 'Finance',
    description: 'Invoices and payment methods',
    permissions: ['billing.view', 'billing.edit'],
    members: 2,
    status: 'Active'
  },
  {
    id: 'team-5',
    name: 'Contractors',
    description: 'Read-only access for audits',
    permissions: ['applications.view', 'domains.view', 'metrics.view'],
    members: 0,
    status: 'Inactive'
  }
]

export const sampleAccountUsers: EditTeamUser[] = [
  { email: 'ava.wilson@example.com', name: 'Ava Wilson', avatar: avaWilsonAvatar },
  { email: 'brian.hughes@example.com', name: 'Brian Hughes', avatar: brianHughesAvatar },
  { email: 'chloe.park@example.com', name: 'Chloe Park', avatar: chloeParkAvatar },
  { email: 'dylan.ross@example.com', name: 'Dylan Ross', avatar: dylanRossAvatar },
  { email: 'ella.grant@example.com', name: 'Ella Grant', avatar: ellaGrantAvatar },
  { email: 'finn.walsh@example.com', name: 'Finn Walsh', avatar: finnWalshAvatar }
]

export const sampleEditedTeam: EditTeamRecord = {
  name: 'Developers',
  description: 'Builds and ships applications and their domains.',
  active: true,
  permissions: [
    'applications.view',
    'applications.edit',
    'domains.view',
    'domains.edit',
    'metrics.view',
    'logs.view'
  ],
  members: ['ava.wilson@example.com', 'brian.hughes@example.com', 'chloe.park@example.com']
}
```

## `parts/create-team-page.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, onMounted, reactive, ref, watch } from 'vue'

  import { validateTeam } from '../lib/team-form'
  import TeamFormHeader from './team-form-header.vue'
  import TeamLeaveDialog from './team-leave-dialog.vue'
  import TeamPermissionsField from './team-permissions-field.vue'
  import TeamStatusGroup from './team-status-group.vue'

  /** The values Create team sends. */
  export interface CreateTeamValues {
    name: string
    description: string
    active: boolean
    permissions: string[]
  }

  const props = withDefaults(
    defineProps<{
      /** The create request is in flight: the form locks and Create team spins. */
      saving?: boolean
      /** Why the create failed; set when the request ends, it keeps the form and its unsaved-changes guard. */
      error?: string
      /** Where the product mark in the header leads. */
      homeHref?: string
    }>(),
    { saving: false, error: '', homeHref: '/home' }
  )

  const emit = defineEmits<{
    /** A valid Create team: run the request, then open the new team. */
    submit: [values: CreateTeamValues]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const form = reactive({ name: '', description: '', active: true })
  const selected = ref<string[]>(['applications.view', 'domains.view', 'metrics.view'])
  const errors = reactive({ name: '', permissions: '' })
  const submitting = computed(() => props.saving)
  const guard = useLeaveGuard(() => ({ form, selected: selected.value }), {
    enabled: () => !submitting.value
  })

  const submit = () => {
    if (submitting.value) return
    if (!validateTeam(form.name, selected.value, errors)) return
    emit('submit', { ...form, name: form.name.trim(), permissions: [...selected.value] })
  }
  watch(submitting, (now, before) => {
    if (before && !now && !props.error) guard.commit()
  })

  const formEl = ref<HTMLFormElement | null>(null)
  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  onMounted(() => nameEl.value?.focus())

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create team',
    group: 'Page',
    element: formEl,
    when: () => !submitting.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <div class="flex h-dvh flex-col bg-(--bg-canvas)">
    <TeamFormHeader
      page="Create team"
      :home-href="homeHref"
    />

    <main
      class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col overflow-auto"
    >
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="create-team-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex-1">
          <div
            class="layout-column-form-single layout-boundary-inline flex flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              title="Create team"
              description="A team is a named set of permissions. People added to it get exactly what it grants."
              size="small"
              title-id="create-team-title"
            />

            <fieldset
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
              :disabled="submitting"
            >
              <legend class="sr-only">Create team</legend>

              <SettingsGroup
                label="General"
                hint="The name is the only required field."
              >
                <Card>
                  <template #default>
                    <div class="flex flex-col gap-(--spacing-lg)">
                      <Field
                        required
                        :invalid="!!errors.name"
                      >
                        <Field.Label for="team-name">Name</Field.Label>
                        <Input
                          ref="nameEl"
                          id="team-name"
                          v-model="form.name"
                          placeholder="Developers"
                          autocomplete="off"
                          @update:model-value="errors.name = ''"
                        />
                        <Field.Description>{{
                          errors.name || 'Usually the role or the area the team is responsible for.'
                        }}</Field.Description>
                      </Field>
                      <Field>
                        <Field.Label for="team-description">Description</Field.Label>
                        <Textarea
                          id="team-description"
                          v-model="form.description"
                          :rows="3"
                        />
                      </Field>
                    </div>
                  </template>
                </Card>
              </SettingsGroup>

              <TeamPermissionsField
                v-model="selected"
                v-model:error="errors.permissions"
              />

              <TeamStatusGroup v-model="form.active" />
            </fieldset>
          </div>

          <SaveBar variant="centered">
            <template #actions>
              <Button
                type="button"
                label="Cancel"
                variant="outline"
                size="medium"
                href="/account/teams"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="submitting"
                :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              >
                Create
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </template>
          </SaveBar>
        </div>
      </form>
    </main>
    <TeamLeaveDialog :guard="guard" />
  </div>
</template>
```

## `parts/edit-team-page.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Combobox from '@aziontech/ui/combobox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import ConsoleLayout from '@aziontech/ui/console-layout'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, reactive, ref, watch } from 'vue'

  import { focusById, validateTeam } from '../lib/team-form'
  import { sampleAccountUsers, sampleEditedTeam } from '../sample'
  import TeamLeaveDialog from './team-leave-dialog.vue'
  import TeamPermissionsField from './team-permissions-field.vue'
  import TeamStatusGroup from './team-status-group.vue'

  /** A user of the account that can join the team. */
  export interface EditTeamUser {
    email: string
    name: string
    /** The person's photo URL; empty shows the initials. */
    avatar?: string
  }

  /** The saved team the form edits, and the values Save sends. */
  export interface EditTeamRecord {
    name: string
    description: string
    active: boolean
    permissions: string[]
    /** Member emails, users of the account. */
    members: string[]
  }

  const props = withDefaults(
    defineProps<{
      /** The saved team; the form opens on it, and a new one after a save resets what Discard returns to. Left out, the sample renders. */
      team?: EditTeamRecord
      /** The users of the account the Add member picker lists. Left out, the sample renders. */
      users?: EditTeamUser[]
      /** The save is in flight: the form locks and Save spins. */
      saving?: boolean
      /** The delete is in flight: Delete team spins; the dialog closes when it ends. */
      deleting?: boolean
    }>(),
    { team: undefined, users: undefined, saving: false, deleting: false }
  )

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved team back as `team`. */
    submit: [values: EditTeamRecord]
    /** Delete team was confirmed: run the request, then go back to the teams list. */
    delete: []
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const accountUsers = computed(() => props.users ?? sampleAccountUsers)
  const userByEmail = (email: string) => accountUsers.value.find((user) => user.email === email)
  const initials = (name: string): string =>
    name
      .split(' ')
      .map((part) => part[0])
      .join('')

  const saved = computed(() => props.team ?? sampleEditedTeam)

  const form = reactive({
    name: saved.value.name,
    description: saved.value.description,
    active: saved.value.active
  })
  const selected = ref([...saved.value.permissions])
  const members = ref([...saved.value.members])
  const errors = reactive({ name: '', permissions: '', member: '' })
  const submitting = computed(() => props.saving)
  const baseline = ref(JSON.stringify(saved.value))
  const snapshot = () =>
    JSON.stringify({
      name: form.name,
      description: form.description,
      active: form.active,
      permissions: selected.value,
      members: members.value
    })
  const dirty = computed(() => snapshot() !== baseline.value)
  const guard = useLeaveGuard(() => dirty.value, { enabled: () => !submitting.value })

  const candidate = ref('')
  const candidateOptions = computed(() =>
    accountUsers.value
      .filter((user) => !members.value.includes(user.email))
      .map((user) => ({ value: user.email, label: user.name, description: user.email }))
  )
  const addMember = () => {
    const user = userByEmail(candidate.value)
    if (!user) {
      errors.member = candidate.value.trim()
        ? 'Choose a user of this account from the list.'
        : 'Choose a user to add.'
      focusById('team-add-member')
      return
    }
    members.value = [...members.value, user.email]
    candidate.value = ''
    errors.member = ''
  }
  const removeMember = (email: string) => {
    const index = members.value.indexOf(email)
    members.value = members.value.filter((item) => item !== email)
    const next = members.value[Math.min(index, members.value.length - 1)]
    focusById(next ? `team-member-remove-${next}` : 'team-add-member')
  }

  const deleteOpen = ref(false)
  const deleting = computed(() => props.deleting)
  const deleteTeam = () => {
    if (!deleting.value) emit('delete')
  }
  watch(deleting, (now, before) => {
    if (before && !now) deleteOpen.value = false
  })

  const submit = () => {
    if (submitting.value) return
    if (!validateTeam(form.name, selected.value, errors)) return
    emit('submit', { ...JSON.parse(snapshot()), name: form.name.trim() })
  }
  watch(saved, (next) => {
    baseline.value = JSON.stringify(next)
    discard()
  })
  const onSaveShortcut = () => {
    if (!dirty.value || submitting.value) return
    submit()
  }

  const discard = () => {
    const last = JSON.parse(baseline.value)
    Object.assign(form, { name: last.name, description: last.description, active: last.active })
    selected.value = [...last.permissions]
    members.value = [...last.members]
    Object.assign(errors, { name: '', permissions: '', member: '' })
  }
</script>

<template>
  <div class="flex min-h-full flex-col">
    <ConsoleLayout.Breadcrumb
      :items="[{ label: 'Teams and permissions', href: '/account/teams' }, { label: saved.name }]"
    />
    <div class="flex min-h-0 flex-1 flex-col">
      <form
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="edit-team-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex-1">
          <div
            class="layout-column-form layout-boundary-inline flex flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              title="Edit team"
              description="A team is a named set of permissions. People added to it get exactly what it grants."
              size="small"
              title-id="edit-team-title"
            />

            <fieldset
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
              :disabled="submitting"
            >
              <legend class="sr-only">Edit team</legend>

              <SettingsGroup
                label="General"
                hint="The name is the only required field."
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        title="Name"
                        required
                        description="Usually the role or the area the team is responsible for."
                      >
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <Input
                            id="team-name"
                            v-model="form.name"
                            class="w-full"
                            aria-label="Name"
                            placeholder="Developers"
                            autocomplete="off"
                            required
                            :invalid="!!errors.name"
                            :aria-describedby="errors.name ? 'team-name-error' : undefined"
                            @update:model-value="errors.name = ''"
                          />
                          <FieldError
                            v-if="errors.name"
                            id="team-name-error"
                            >{{ errors.name }}</FieldError
                          >
                        </div>
                      </SettingsRow>
                      <SettingsRow
                        title="Description"
                        description="What the team is for, shown in the teams list."
                        variant="stacked"
                      >
                        <Textarea
                          id="team-description"
                          v-model="form.description"
                          aria-label="Description"
                          :rows="3"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                label="Members"
                :hint="`People in this team get its permissions. ${members.length} ${members.length === 1 ? 'member' : 'members'}.`"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List aria-label="Members">
                      <SettingsRow
                        title="Add member"
                        description="Only users of this account can join. Invite new people from Users."
                        variant="stacked"
                      >
                        <div class="flex w-full flex-col gap-(--spacing-xs)">
                          <div class="flex flex-wrap items-start gap-(--spacing-xs)">
                            <div class="min-w-0 grow basis-(--container-3xs)">
                              <Combobox
                                id="team-add-member"
                                v-model="candidate"
                                aria-label="Add member"
                                :options="candidateOptions"
                                :allow-custom="false"
                                :invalid="!!errors.member"
                                :aria-describedby="
                                  errors.member ? 'team-add-member-error' : undefined
                                "
                                placeholder="Search users of this account"
                                empty-title="Everyone in this account is already a member."
                                @update:model-value="errors.member = ''"
                              />
                            </div>
                            <Button
                              type="button"
                              label="Add"
                              variant="outline"
                              size="medium"
                              icon="az az-plus"
                              @click="addMember"
                            />
                          </div>
                          <FieldError
                            v-if="errors.member"
                            id="team-add-member-error"
                            >{{ errors.member }}</FieldError
                          >
                        </div>
                      </SettingsRow>
                      <template v-if="members.length">
                        <Item
                          v-for="email in members"
                          :key="email"
                          size="small"
                        >
                          <Item.Media>
                            <Avatar
                              :src="userByEmail(email)?.avatar"
                              :alt="userByEmail(email)?.name ?? email"
                              :label="initials(userByEmail(email)?.name ?? email)"
                              size="small"
                              variant="square"
                            />
                          </Item.Media>
                          <Item.Content>
                            <Item.Title>
                              <span data-member-name>{{ userByEmail(email)?.name ?? email }}</span>
                            </Item.Title>
                            <Item.Description>{{ email }}</Item.Description>
                          </Item.Content>
                          <Item.Actions>
                            <IconButton
                              :id="`team-member-remove-${email}`"
                              icon="az az-x"
                              variant="ghost"
                              size="small"
                              :aria-label="`Remove ${userByEmail(email)?.name ?? email}`"
                              @click="removeMember(email)"
                            />
                          </Item.Actions>
                        </Item>
                      </template>
                      <Item
                        v-else
                        size="small"
                      >
                        <Item.Content>
                          <Item.Description
                            >No members. The team grants nothing until someone joins
                            it.</Item.Description
                          >
                        </Item.Content>
                      </Item>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <TeamPermissionsField
                v-model="selected"
                v-model:error="errors.permissions"
              />

              <TeamStatusGroup v-model="form.active" />

              <SettingsGroup
                label="Delete team"
                hint="Members lose the permissions this team grants. Their user accounts stay."
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        title="Delete this team"
                        description="Deleting cannot be undone."
                        variant="compact"
                      >
                        <Button
                          type="button"
                          label="Delete team"
                          variant="danger"
                          size="medium"
                          icon="az az-trash"
                          @click="deleteOpen = true"
                        />
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>
            </fieldset>
          </div>
        </div>

        <Transition
          enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
          enter-from-class="translate-y-2 opacity-0"
          leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
          leave-to-class="translate-y-2 opacity-0"
        >
          <SaveBar
            v-if="dirty || submitting"
            shortcut="meta+s"
            @save="onSaveShortcut"
          >
            You have unsaved changes.
            <template #actions>
              <Button
                type="button"
                label="Discard"
                variant="outline"
                size="medium"
                :disabled="submitting"
                @click="discard"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="submitting"
                :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
              >
                Save
                <Kbd
                  meta
                  size="small"
                  aria-hidden="true"
                  >S</Kbd
                >
              </Button>
            </template>
          </SaveBar>
        </Transition>
      </form>
    </div>

    <ConfirmDialog
      v-model:open="deleteOpen"
      title="Delete team"
      :description="`Delete ${saved.name}? Its ${saved.members.length} members lose the permissions it grants. Their user accounts stay.`"
      confirm-label="Delete team"
      :loading="deleting"
      size="small"
      @confirm="deleteTeam"
    />
    <TeamLeaveDialog :guard="guard" />
  </div>
</template>
```

## `parts/team-form-header.vue`

```ts
<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb from '@aziontech/ui/breadcrumb-root'
  import IconButton from '@aziontech/ui/icon-button'
  import { computed } from 'vue'

  export interface TeamFormHeaderProps {
    /** The page after the Teams and permissions crumb. */
    page: string
    /** Where the product mark leads. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<TeamFormHeaderProps>(), { homeHref: '/home' })

  const breadcrumb = computed(() => [
    { label: 'Teams and permissions', href: '/account/teams' },
    { label: props.page }
  ])
</script>

<template>
  <AppHeader aria-label="Console">
    <AppHeader.Start>
      <IconButton
        icon="az az-chevron-left"
        aria-label="Back to Teams and permissions"
        variant="outline"
        size="small"
        href="/account/teams"
      />
      <AppHeader.Brand
        :href="homeHref"
        aria-label="Azion home"
      >
        <Brand
          variant="default"
          size="small"
        />
      </AppHeader.Brand>
      <div class="min-w-0 max-sm:hidden">
        <Breadcrumb :items="breadcrumb" />
      </div>
      <span
        aria-hidden="true"
        class="min-w-0 truncate text-label-md text-(--text-default) sm:hidden"
        >Teams and permissions</span
      >
    </AppHeader.Start>
    <AppHeader.Center />
  </AppHeader>
</template>
```

## `parts/team-leave-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseUnsavedChangesReturn } from '@aziontech/ui/use-unsaved-changes'

  export interface TeamLeaveDialogProps {
    /** The guard whose leave dialog this renders. */
    guard: Pick<
      UseUnsavedChangesReturn<unknown>,
      'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
  }

  defineProps<TeamLeaveDialogProps>()
</script>

<template>
  <ConfirmDialog
    v-bind="guard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```

## `parts/team-permissions-field.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Checkbox from '@aziontech/ui/checkbox'
  import EmptyState from '@aziontech/ui/empty-state'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Table from '@aziontech/ui/table'
  import { computed, ref } from 'vue'

  import { focusById } from '../lib/team-form'

  type PermissionAction = 'view' | 'edit'

  interface PermissionResource {
    key: string
    label: string
    only?: PermissionAction
  }

  interface PermissionGroup {
    label: string
    resources: PermissionResource[]
  }

  const selected = defineModel<string[]>({ required: true })
  const error = defineModel<string>('error', { default: '' })

  const groups: PermissionGroup[] = [
    {
      label: 'Applications',
      resources: [
        { key: 'applications', label: 'Applications' },
        { key: 'domains', label: 'Domains' }
      ]
    },
    {
      label: 'Security',
      resources: [
        { key: 'firewall', label: 'Firewall' },
        { key: 'certificates', label: 'Certificates' }
      ]
    },
    { label: 'Storage', resources: [{ key: 'storage', label: 'Storage' }] },
    {
      label: 'Observability',
      resources: [
        { key: 'metrics', label: 'Metrics', only: 'view' },
        { key: 'logs', label: 'Logs', only: 'view' }
      ]
    },
    { label: 'Billing', resources: [{ key: 'billing', label: 'Billing' }] },
    {
      label: 'Account',
      resources: [
        { key: 'users', label: 'Users' },
        { key: 'tokens', label: 'Personal tokens', only: 'edit' }
      ]
    }
  ]

  const ACTIONS: PermissionAction[] = ['view', 'edit']
  const permissionsOf = (resource: PermissionResource): string[] =>
    ACTIONS.filter((action) => !resource.only || resource.only === action).map(
      (action) => `${resource.key}.${action}`
    )
  const groupIds = (group: PermissionGroup): string[] => group.resources.flatMap(permissionsOf)
  const allIds = groups.flatMap(groupIds)

  const has = (resource: PermissionResource, action: PermissionAction) =>
    permissionsOf(resource).includes(`${resource.key}.${action}`)

  const isChecked = (id: string) => selected.value.includes(id)
  const setChecked = (id: string, checked: boolean) => {
    const next = new Set(selected.value)
    if (checked) next.add(id)
    else next.delete(id)
    const [key, action] = id.split('.')
    if (checked && action === 'edit') next.add(`${key}.view`)
    if (!checked && action === 'view') next.delete(`${key}.edit`)
    selected.value = allIds.filter((item) => next.has(item))
    error.value = ''
  }

  const groupState = (group: PermissionGroup) => {
    const ids = groupIds(group)
    const count = ids.filter(isChecked).length
    return { all: count === ids.length, some: count > 0 && count < ids.length }
  }
  const toggleGroup = (group: PermissionGroup, checked: boolean) => {
    const ids = new Set(groupIds(group))
    selected.value = checked
      ? allIds.filter((id) => ids.has(id) || isChecked(id))
      : selected.value.filter((id) => !ids.has(id))
    error.value = ''
  }

  const query = ref('')
  const visibleGroups = computed<PermissionGroup[]>(() => {
    const needle = query.value.trim().toLowerCase()
    if (!needle) return groups
    return groups
      .map((group) => ({
        ...group,
        resources: group.label.toLowerCase().includes(needle)
          ? group.resources
          : group.resources.filter((resource) => resource.label.toLowerCase().includes(needle))
      }))
      .filter((group) => group.resources.length)
  })

  const selectAll = () => {
    selected.value = [...allIds]
    error.value = ''
  }
  const clearQuery = () => {
    query.value = ''
    focusById('team-permissions-filter')
  }
  const clearAll = () => {
    selected.value = []
  }
</script>

<template>
  <SettingsGroup
    label="Permissions"
    :hint="`What this team can see and change. ${selected.length} of ${allIds.length} selected.`"
  >
    <Card>
      <template #default>
        <div class="flex flex-col gap-(--spacing-md)">
          <div class="flex flex-wrap items-center gap-(--spacing-xs)">
            <div class="min-w-0 grow basis-(--container-3xs)">
              <Input
                id="team-permissions-filter"
                v-model="query"
                placeholder="Filter permissions"
                aria-label="Filter permissions"
                class="w-full"
              >
                <template #leading>
                  <i
                    class="az az-search"
                    aria-hidden="true"
                  />
                </template>
              </Input>
            </div>
            <Button
              type="button"
              label="Select all"
              variant="outline"
              size="medium"
              @click="selectAll"
            />
            <Button
              type="button"
              label="Clear"
              variant="ghost"
              size="medium"
              @click="clearAll"
            />
          </div>

          <Alert
            v-if="error"
            severity="danger"
            size="small"
            :label="error"
          />

          <EmptyState
            v-if="!visibleGroups.length"
            size="small"
            icon="az az-search"
            title="No matching permissions"
            :description="`No permission matches “${query}”.`"
          >
            <template #actions>
              <Button
                type="button"
                label="Clear filter"
                variant="outline"
                size="small"
                @click="clearQuery"
              />
            </template>
          </EmptyState>
          <Table
            v-else
            bordered
            aria-label="Permissions granted by this team"
          >
            <Table.Header>
              <Table.Row>
                <Table.HeadCell principal>Resource</Table.HeadCell>
                <Table.HeadCell align="center">View</Table.HeadCell>
                <Table.HeadCell align="center">Edit</Table.HeadCell>
              </Table.Row>
            </Table.Header>
            <Table.Body
              v-for="group in visibleGroups"
              :key="group.label"
            >
              <Table.Row>
                <Table.Cell principal>
                  <Field orientation="horizontal">
                    <Checkbox
                      :model-value="groupState(group).all"
                      :indeterminate="groupState(group).some"
                      @update:model-value="(checked) => toggleGroup(group, checked)"
                    />
                    <Field.Label>
                      <span class="text-label-md">{{ group.label }}</span>
                    </Field.Label>
                  </Field>
                </Table.Cell>
                <Table.Cell align="center" />
                <Table.Cell align="center" />
              </Table.Row>
              <Table.Row
                v-for="resource in group.resources"
                :key="resource.key"
              >
                <Table.Cell principal>
                  <span class="ps-(--spacing-xl) text-body-sm text-(--text-default)">{{
                    resource.label
                  }}</span>
                </Table.Cell>
                <Table.Cell
                  v-for="action in ACTIONS"
                  :key="action"
                  align="center"
                >
                  <Checkbox
                    v-if="has(resource, action)"
                    :model-value="isChecked(`${resource.key}.${action}`)"
                    :aria-label="`${action === 'view' ? 'View' : 'Edit'} ${resource.label.toLowerCase()}`"
                    @update:model-value="
                      (checked) => setChecked(`${resource.key}.${action}`, checked)
                    "
                  />
                  <span
                    v-else
                    class="text-body-sm text-(--text-muted)"
                    >–<span class="sr-only">Not available</span></span
                  >
                </Table.Cell>
              </Table.Row>
            </Table.Body>
          </Table>
          <p class="text-body-xs text-(--text-muted)">
            Edit includes View: checking Edit checks View, and clearing View clears Edit.
          </p>
        </div>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `parts/team-status-group.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  const active = defineModel<boolean>({ required: true })
</script>

<template>
  <SettingsGroup
    label="Status"
    hint="Inactive teams keep their permissions but grant nothing to their members."
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            title="Active"
            description="Members get the team's permissions while it is active."
            variant="compact"
          >
            <Switch
              v-model="active"
              aria-label="Active"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
```

## `lib/team-form.ts`

```ts
import { nextTick } from 'vue'

export interface TeamFormErrors {
  /** Message under the Name field; empty when valid. */
  name: string
  /** Message over the permissions table; empty when valid. */
  permissions: string
}

export const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

export function validateTeam(name: string, permissions: string[], errors: TeamFormErrors): boolean {
  errors.name = name.trim() ? '' : 'This field is required.'
  errors.permissions = permissions.length ? '' : 'Select at least one permission.'
  if (errors.name) {
    focusById('team-name')
    return false
  }
  if (errors.permissions) {
    focusById('team-permissions-filter')
    return false
  }
  return true
}
```

## `parts/teams-load-error.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  const props = defineProps<{
    /** Why the load failed, as a message or a `ResourceError`. */
    error: ResourceErrorInput
  }>()

  const emit = defineEmits<{ retry: [event: MouseEvent] }>()

  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view teams",
          description: 'Ask an account owner for access to team permissions.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )
</script>

<template>
  <Alert
    v-if="errorKind === 'generic'"
    severity="danger"
  >
    {{ errorMessage }}
    <template #actions>
      <Button
        label="Retry"
        variant="secondary"
        size="small"
        @click="(event: MouseEvent) => emit('retry', event)"
      />
    </template>
  </Alert>
  <Card
    v-else
    :padded="false"
    data-testid="account-team-permissions__blocked"
    :data-type="errorKind"
  >
    <EmptyState
      size="medium"
      :icon="errorState.icon"
      :title="errorState.title"
      :description="errorState.description"
    />
  </Card>
</template>
```
