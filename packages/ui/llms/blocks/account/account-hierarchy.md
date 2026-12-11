# AccountHierarchy (`account/account-hierarchy`)

> The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection. Each level has its own mark: an organization draws the marble `Avatar` in the accent picked at onboarding (`colors`), a group its initials, a workspace the folder glyph; the current workspace carries a Current tag. A `PageHeader` with Create workspace, a `PropertyFilter` over name, ID, type and labels that keeps the ancestors of each match (a small `EmptyState` with Clear filters when nothing matches), the tree, and an action row with Create group, Refresh and Hide details. A row click or a selection opens an inspector beside the table (the table drops ID, Last accessed and Labels while it is open): for one resource its path, copyable ID, facts (status, last accessed and charges for a workspace; workspaces inside and their charges for an organization or group), labels, and Who has access, the role bindings set on it or inherited from an ancestor, each naming where it is set, with what a move out of its group would remove; for several, the selection; Move, Edit labels and Delete in its footer. Move picks a new parent in a `Dialog` (never the resource itself or anything inside it); Labels adds and removes labels on every selected resource; Delete counts what is inside in a `ConfirmDialog` and keeps it in Resources pending deletion for 30 days; each ends in a toast, Move and Delete with Undo. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-hierarchy/account-hierarchy.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-hierarchy")`
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), [Table](../../components/table.md), `TableCellActions`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `TableFooter`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

manage resources; resource hierarchy; account hierarchy; organizations and workspaces; resource tree; tree table; move resources; bulk actions on a tree; gerenciar recursos; hierarquia de contas; organizações e workspaces; árvore de recursos; mover recursos; inherited role bindings; resource inspector; herança de permissões

Where an account admin arranges the account's hierarchy. Workspaces sit under groups, groups under organizations, and a role binding set on a parent applies to everything under it, so where a workspace lives decides who can reach it. The page shows the whole hierarchy as one tree table, lets the admin select across levels and act on the selection (move, label, delete), and shows the role bindings and labels of the one resource selected. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header and the `main`.

## When to use

- Any parent and child structure of billable or permission-bearing resources: organizations, groups, folders, projects, workspaces.
- Bulk changes where the position in the hierarchy matters (moving under a new parent, deleting a branch).

## When not to use

- A flat list of one resource type: use `view/view-table`.
- Switching the current account: use the account switcher in `shell/shell-console`.
- Editing who belongs to a team: use `account/account-team-permissions`.
- A read-only file or folder browser: use `view/view-file-browser`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Manage resources` and one sentence on what the hierarchy decides. The page's primary, `Create workspace` at `size="medium"`, sits in the heading's actions as on every sibling list page. Refresh and the details toggle stay at the end of the toolbar, so the heading holds one action that stretches cleanly on phones.

### B. Toolbar — `Button`, `Tooltip`, `IconButton` (required)

A `role="group"` row named `Resource actions`: Create group (outlined). At the end, Refresh (spins while the table reloads) and, while something is selected, a transparent `Hide details` / `Show details` that toggles the inspector (`aria-expanded`, `aria-controls`). Move, Labels and Delete live in the inspector, so the row never shows actions disabled for want of a selection. The row wraps on narrow screens.

### C. Resource tree — `PropertyFilter`, `Card`, `DataTable`, `TableCellActions`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `Avatar`, `Tag`, `DropdownMenu`, `Link` (required)

A `PropertyFilter` named `Filter resources` sits above the tree: free text over name, ID, type and labels, and the Name, ID, Type and Label properties, as on every list. A match keeps its ancestors (so a workspace shows under its group and organization) and opens every branch while a filter is on; clearing it restores the branches the person had open. No match shows a small `EmptyState` (`No matching resources`) with Clear filters in the card. Then a flush `Card` holding `DataTable` (tree rows, not paginated: a page of top-level rows would count organizations while every open row shows), with `:get-sub-rows="(row) => row.children"`, `v-model:open-keys` (the first organization and its first group open) and `v-model:selected-keys`. The table turns into a treegrid: chevrons in the Name column, one indent step per level, and `aria-level` and `aria-expanded` on rows. Name: each level has its own mark (`parts/hierarchy-resource-mark.vue`): an organization draws `Avatar pattern="marble"` seeded by its name in the `colors` picked at onboarding, the mark it has everywhere else in the console; a group a square `Avatar` with its initials; a workspace the folder glyph. The current workspace carries a neutral `Current` tag. A row click (or Enter on a row that does not expand) selects that row alone and opens the inspector. ID as `TableCellId` with copy for workspaces. Type as a neutral `Tag` with the level's glyph: the marks already tell the levels apart, so the tags add no colour. Last accessed (`TableCellTime` over a `Date` or an ISO string), Status (`TableCellStatus`: Active, Pending, Suspended), Charges right-aligned in tabular figures with a help tooltip on the header (an empty charge is a muted dash through `data-empty`, never a class ternary), Labels as `TableCellTags` with `+N`, and `TableCellActions` (View details, Move, Edit labels, then Delete on its own). A dash stands in for any empty value. The `TableFooter` counts every resource in the tree, open branches or not (`11 resources`), never the top-level rows alone. Below the card, a `Link` to Resources pending deletion. While the resources fail to load, the danger `Alert` with Retry stands alone: no details panel and no pending-deletion link, since there is nothing to select.

The data stays flat (`parentId`) and the page builds the tree for the table, so a move only changes one field.

### D. Inspector — `Card`, `CopyText`, `KeyValueList`, `StatusIndicator`, `Tag`, `IconButton`, `Button`, `Avatar` (conditional)

An `aside` that opens with the first selection: beside the table from `xl` (sticky at the top of the page body), under it below that. While it is open the table drops ID, Last accessed and Labels, which the inspector shows for the selected resource, so the tree keeps Name, Type, Status and Charges at full width. Close (`Close details`) hides it and keeps the selection; `Show details` brings it back.

- **One resource.** Header: its mark, its name as the polite live heading, `Current` on the current workspace, Close, and its path (`Acme Inc. › Retail and marketplace`). Then its ID as `CopyText` and a split `KeyValueList`: for a workspace Status, Last accessed and Month to date; for an organization or a group the workspaces inside it and their month-to-date charges, summed at any depth; Labels for every level. Then `Who has access`, with `Manage access` to the team permissions page: every role binding set on the resource or on one of its ancestors, with its member count and where it is set (`Inherited from Acme Inc.`, `Set on this workspace`) next to that resource's mark. When the parent is a group that sets bindings, one line says what a move out of it removes (`Moving Checkout out of Retail and marketplace removes Editor access for 5 members.`).
- **Several.** The heading counts them (`2 resources selected`), one sentence says what moves with them, and the list names the first six with their marks, then `and N more`.
- The footer holds Move, Edit labels (`Labels` for several) and Delete, which act on the selection.

### E. Move — `Dialog`, `DialogContent`, `DialogTitle`, `DialogDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Select` (required)

Title `Move <name>` or `Move 3 resources`. The description says that everything inside moves too and that inherited bindings stop applying. One `Select` of organizations and groups, excluding the moving resources and everything inside them. Move without a choice shows `Choose where to move the resources.` under the field. The new parent opens after the move.

### F. Labels — `Dialog`, `Field`, `MultiSelect` (required)

The same dialog frame as Move.

Add labels (every label in use in the account) and Remove labels (only those on the selection). Save labels is disabled until one of them has a value.

### G. Delete — `ConfirmDialog` (required)

Title `Delete <name>` or `Delete 3 resources`. The description counts what is inside the selection and says it stays recoverable for 30 days. Confirming clears the selection.

### H. Empty and failure — `EmptyState`, `Alert` (conditional)

No resource: a flush `EmptyState` with Create workspace replaces the table. Load failure: a danger `Alert` with Retry takes the table's place; the heading and toolbar stay.

### Outcomes — through `toast`

With the sample, every action ends in a success toast. With your `resources` the block only emits: the page toasts once each request resolves, so nothing claims success before the server does. Move and Delete carry Undo. Hierarchy changes are not deploys, so no toast offers Edit or Redeploy. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing. An organization's `colors` are the three theme colours of the mark picked at onboarding (`['var(--primary)', 'var(--primary)', 'var(--warning)']` for orange); leave them out and the `Avatar` default palette draws it. `AccountHierarchyResource`, `AccountHierarchyRoleBinding` and `AccountHierarchyProps` are exported from `account-hierarchy.vue`, and `sample.ts` holds the sample hierarchy the block renders when `resources` is left out (and never while `loading` or `error` is set).

| Prop           | Type                                 | What it does                                                                                                                                                                                                                         |
| -------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `resources`    | `AccountHierarchyResource[]`         | Every organization, group and workspace, flat; the tree is built from `parentId`. Pass `[]` for an account with none.                                                                                                                |
| `currentId`    | `string`                             | The workspace the person is in, marked with a Current tag.                                                                                                                                                                           |
| `roleBindings` | `AccountHierarchyRoleBinding[]`      | Role bindings, each with the `sourceId` of the resource it is set on; the inspector lists the ones that reach the selected resource and names where each is set. A binding without `sourceId` counts as set on the selection.        |
| `selectedKeys` | `string[]` (`v-model:selected-keys`) | The ids of the selected rows; load the role bindings of that resource and its ancestors when it holds one id.                                                                                                                        |
| `loading`      | `boolean`                            | A request is in flight. With no resources it is the first load (loading rows); with resources a refresh.                                                                                                                             |
| `error`        | `ResourceErrorInput`                 | Why the load failed, shown in the danger `Alert` with Retry. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Retry), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |

| Event     | Payload                               | When                                                                                  |
| --------- | ------------------------------------- | ------------------------------------------------------------------------------------- |
| `refresh` | `(event)`                             | Refresh.                                                                              |
| `retry`   | `(event)`                             | Retry in the error alert.                                                             |
| `move`    | `(event, { resources, destination })` | Move was confirmed; the rows already sit under the new parent.                        |
| `labels`  | `(event, { resources, add, remove })` | Save labels was confirmed; the rows already show the new labels.                      |
| `delete`  | `(event, resources)`                  | Delete was confirmed; `resources` holds everything removed, what was inside included. |
| `undo`    | `(event, { action, resources })`      | Undo in the toast after a move or a delete; the rows are already back.                |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import AccountHierarchy from './account-hierarchy.vue'

  const { data, pending, error, refresh } = useResources()
  const selectedKeys = ref<string[]>([])
  const { data: bindings } = useRoleBindings(selectedKeys)
  const loadError = 'The resources could not be loaded. Nothing was changed; try again.'
</script>

<template>
  <AccountHierarchy
    v-model:selected-keys="selectedKeys"
    :resources="data ?? []"
    :current-id="currentWorkspaceId"
    :role-bindings="bindings ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
    @move="(event, { resources, destination }) => moveResources(resources, destination)"
    @delete="(event, resources) => deleteResources(resources)"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Keep selection per row: selecting a group does not select its workspaces; Delete then says how many are inside.
- Open the destination after a move so the moved rows are visible.
- Say what moves with a resource, and what happens to its inherited bindings, before the move.
- Keep deleted resources recoverable and link to where they wait.

## Don't

- Don't offer a resource, or anything inside it, as its own new parent.
- Don't hide the chevron behind hover; leaves keep a blank space of the same width so names align.
- Don't put a separate expand button in the tab order; the row is the tab stop and Arrow Right and Arrow Left open and close it.
- Don't delete a branch without counting what is inside it.

## Copy

- **Title:** `Manage resources`. **Create:** `Create workspace`, `Create group` (the entity keeps its capital, as in `Create team`).
- **Filter:** `Filter resources`; no match `No matching resources`, `No resource matches these filters.`, `Clear filters`.
- **Inspector:** the resource's name, or `2 resources selected`; `Close details`, `Hide details`, `Show details`; `Who has access`, `Manage access`, `Inherited from Acme Inc.`, `Set on this workspace`, `No role bindings reach this group.`; `Moving Checkout out of Retail and marketplace removes Editor access for 5 members.`; for several `Move, label or delete them together. Everything inside a selected organization or group goes with it.` and `and 3 more`.
- **Actions:** `Move`, `Edit labels` (`Labels` for several), `Delete`; row menu `View details`, `Move`, `Edit labels`, `Delete`.
- **Toasts:** `2 resources moved to Digital services.`; `3 resources scheduled for deletion.` with `They stay in Resources pending deletion for 30 days.`; `Labels updated on 1 resource.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The table is a `treegrid` labelled by the Resources heading. Rows carry `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` when they have children, and `aria-selected` when selected.
- One row is in the tab order. Arrow Up and Arrow Down move between rows, Home and End go to the first and last, Arrow Right opens a row or moves into it, Arrow Left closes it or goes to its parent (mirrored right to left), Enter opens or closes a row with children and opens the inspector on a leaf, Space selects it, and Delete or Backspace opens the delete dialog for it (with what it holds); after the delete, focus lands on the next row. Tab reaches the checkbox, ID copy and row menu of the focused row.
- The chevron is pointer-only and hidden from assistive technology; the row's `aria-expanded` is the state.
- The action row is a `role="group"` named `Resource actions` (plain Tab order, no arrow-key toolbar).
- The inspector heading is a polite live region, so a change of selection is announced. Its role bindings are a list named `Role bindings`, and each says where it is set in words, never by its mark alone.
- Dialogs trap focus and return it to the button that opened them.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move and Labels dialogs, the same as Move and Save labels; Save labels takes it only once a label is chosen. Both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: two organizations, three groups and six workspaces (`resources`); the first organization and its first group open, nothing selected, and every action wired.
- Selected: one workspace selected (`selectedKeys`); the inspector beside the table with its role bindings and where each is set.
- Empty: no resource (`resources` is `[]`); an empty state with Create workspace.
- Loading: the first load (`loading` with no `resources`); the table's loading rows.
- Error: the hierarchy did not load (`error` is set); a danger Alert with the message and Retry.

## Related

- `account/account-team-permissions`: what a role binding grants.
- `account/account-users`: who the members of a binding are.
- `view/view-table`: the flat list page this one extends with tree rows.
- `view/view-file-browser`: moving objects between folders with the same Move dialog pattern.

## Variants

- `Default` — primary (the code below)
- `Selected` — One workspace selected: the inspector beside the table shows its path, ID, facts, labels and the role bindings that reach it, each with where it is set, and Move, Edit labels and Delete.
- `Empty` — No resource yet: a flush EmptyState with Create workspace replaces the table; the toolbar keeps Create group and Refresh.
- `Loading` — The first load: the table's loading rows under its headers.
- `Error` — The hierarchy did not load: a danger Alert with Retry replaces the table; Retry loads it.

Each variant is the same screen in another state: `get_block("account/account-hierarchy", { variant })`, or the file under `blocks/account/account-hierarchy/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import {
    type FilteringProperty,
    matchesQuery,
    type PropertyFilterQuery
  } from '@aziontech/ui/use-collection'
  import type { ResourceErrorInput } from '@aziontech/ui/utils/resource-error'
  import { computed, ref, useId, watch } from 'vue'

  import {
    ancestorsIn,
    buildTree,
    descendantsIn,
    plural,
    pruneTree,
    type ResourceNode,
    types
  } from './hierarchy-model'
  import HierarchyDetails, { type HierarchyDetailsBinding } from './parts/hierarchy-details.vue'
  import HierarchyLabelsDialog from './parts/hierarchy-labels-dialog.vue'
  import HierarchyMoveDialog from './parts/hierarchy-move-dialog.vue'
  import HierarchyResources from './parts/hierarchy-resources.vue'
  import HierarchyToolbar from './parts/hierarchy-toolbar.vue'
  import { sampleCurrentId, sampleResources, sampleRoleBindings } from './sample'

  /** The level of a resource in the hierarchy. */
  export type AccountHierarchyResourceType = 'organization' | 'group' | 'workspace'
  /** The state of a workspace. */
  export type AccountHierarchyResourceStatus = 'Active' | 'Suspended' | 'Pending'

  /** One organization, group or workspace; the tree is built from parentId. */
  export interface AccountHierarchyResource {
    /** Stable key, shown in the ID column. */
    id: string
    /** Display name. */
    name: string
    /** Organization, group or workspace. */
    type: AccountHierarchyResourceType
    /** The id of the parent, or null at the top level. */
    parentId: string | null
    /** Labels used for search, billing reports and policies. */
    labels?: string[]
    /** When it was last accessed: a Date or an ISO 8601 string. */
    lastAccessed?: Date | string
    /** Workspace state. */
    status?: AccountHierarchyResourceStatus
    /** Estimated month-to-date charges in USD. */
    charges?: number
    /** The three theme colours of an organization's mark, the accent picked at onboarding. */
    colors?: string[]
  }

  /** One role and how many members hold it on the selected resource. */
  export interface AccountHierarchyRoleBinding {
    /** Role name. */
    role: string
    /** Members bound to the role. */
    members: number
    /** The id of the resource the binding is set on; it reaches everything inside. Left out, it is set on the selected resource. */
    sourceId?: string
  }

  export interface AccountHierarchyProps {
    /** Every resource of the account, flat. Left out, the sample renders. */
    resources?: AccountHierarchyResource[]
    /** The id of the workspace the person is in, marked with a check. */
    currentId?: string
    /** Role bindings of the account; the inspector lists the ones set on the selected resource or on one of its ancestors. */
    roleBindings?: AccountHierarchyRoleBinding[]
    /** A request is in flight: with no resources it is the first load, with resources a refresh. */
    loading?: boolean
    /** Why the resources could not load, as a message or a `ResourceError`: 403 shows the permission state, 404 not found, others a danger alert with Retry. */
    error?: ResourceErrorInput
  }

  type Resource = AccountHierarchyResource

  const props = withDefaults(defineProps<AccountHierarchyProps>(), {
    resources: undefined,
    currentId: undefined,
    roleBindings: undefined,
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    retry: [event: MouseEvent]
    move: [event: Event, payload: { resources: Resource[]; destination: Resource }]
    labels: [event: Event, payload: { resources: Resource[]; add: string[]; remove: string[] }]
    delete: [event: MouseEvent, resources: Resource[]]
    undo: [event: MouseEvent, payload: { action: 'move' | 'delete'; resources: Resource[] }]
  }>()

  const selectedKeys = defineModel<string[]>('selectedKeys', { default: () => [] })

  const uid = useId()
  const blank = computed(() => props.loading || Boolean(props.error))
  const source = computed<Resource[]>(() => props.resources ?? (blank.value ? [] : sampleResources))
  const items = ref<Resource[]>([])
  watch(
    source,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )
  const currentId = computed(() => props.currentId ?? (props.resources ? '' : sampleCurrentId))
  const roleBindings = computed(
    () => props.roleBindings ?? (props.resources ? [] : sampleRoleBindings)
  )
  const refreshing = computed(() => props.loading && items.value.length > 0)

  const tree = computed<ResourceNode[]>(() => buildTree(items.value))

  const query = ref<PropertyFilterQuery>({ tokens: [], operation: 'and' })
  const filtered = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length > 0)
  )
  const properties = computed<FilteringProperty[]>(() => [
    { key: 'name', label: 'Name' },
    { key: 'id', label: 'ID' },
    {
      key: 'type',
      label: 'Type',
      options: Object.entries(types).map(([value, meta]) => ({ value, label: meta.label }))
    },
    {
      key: 'labels',
      label: 'Label',
      options: [...new Set(items.value.flatMap((item) => item.labels ?? []))]
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ value }))
    }
  ])
  const matches = (item: Resource) =>
    matchesQuery({ ...item, typeLabel: types[item.type].label }, query.value, properties.value, [
      'name',
      'id',
      'typeLabel',
      'labels'
    ])
  const visibleTree = computed<ResourceNode[]>(() =>
    filtered.value ? pruneTree(tree.value, matches) : tree.value
  )
  const empty = computed<boolean>(
    () =>
      !blank.value && (!items.value.length || (filtered.value && !visibleTree.value.length))
  )

  const expanded = ref<string[]>(['org-1001', 'grp-2101'])
  const parentIds = computed(() => [
    ...new Set(items.value.map((item) => item.parentId).filter((id) => id !== null))
  ])
  const tableExpanded = computed<string[]>({
    get: () => (filtered.value ? parentIds.value : expanded.value),
    set: (value) => {
      if (!filtered.value) expanded.value = value
    }
  })

  const selectedResources = computed(() =>
    items.value.filter((item) => selectedKeys.value.includes(item.id))
  )
  const selectedCount = computed(() => selectedResources.value.length)
  const focused = computed(() => (selectedCount.value === 1 ? selectedResources.value[0] : null))

  const descendantsOf = (id: string): Resource[] => descendantsIn(items.value, id)

  const detailsOpen = ref(true)
  const inspecting = computed(() => detailsOpen.value && selectedCount.value > 0 && !props.error)
  watch(selectedCount, (count, before) => {
    if (count > 0 && !before) detailsOpen.value = true
  })
  const focusedPath = computed(() => (focused.value ? ancestorsIn(items.value, focused.value.id) : []))
  const focusedBindings = computed<HierarchyDetailsBinding[]>(() => {
    const target = focused.value
    if (!target) return []
    const reach = new Map([...focusedPath.value, target].map((item) => [item.id, item]))
    return roleBindings.value
      .filter((binding) => !binding.sourceId || reach.has(binding.sourceId))
      .map((binding) => ({
        role: binding.role,
        members: binding.members,
        source:
          binding.sourceId && binding.sourceId !== target.id
            ? (reach.get(binding.sourceId) ?? null)
            : null
      }))
  })
  const focusedTotals = computed(() => {
    const inside = focused.value
      ? descendantsOf(focused.value.id).filter((item) => item.type === 'workspace')
      : []
    return {
      workspaces: inside.length,
      charges: inside.reduce((sum, item) => sum + (item.charges ?? 0), 0)
    }
  })
  const openInspector = (_event: MouseEvent | KeyboardEvent, row: Resource) => {
    selectedKeys.value = [row.id]
    detailsOpen.value = true
  }
  const notify = (...args: Parameters<typeof toast.success>) => {
    if (!props.resources) toast.success(...args)
  }

  const moveOpen = ref(false)
  const moving = ref<Resource[]>([])
  const destination = ref('')
  const destinationError = ref('')
  const destinationOptions = computed(() => {
    const blocked = new Set(
      moving.value.flatMap((item) => [item.id, ...descendantsOf(item.id).map((child) => child.id)])
    )
    return items.value
      .filter((item) => item.type !== 'workspace' && !blocked.has(item.id))
      .map((item) => ({ value: item.id, label: item.name, type: item.type }))
  })
  const openMove = (items: Resource[]) => {
    moving.value = items
    destination.value = ''
    destinationError.value = ''
    moveOpen.value = true
  }
  const confirmMove = (event: Event) => {
    const target = items.value.find((item) => item.id === destination.value)
    if (!target) {
      destinationError.value = 'Choose where to move the resources.'
      return
    }
    const ids = new Set(moving.value.map((item) => item.id))
    const before = items.value
    const moved = moving.value
    items.value = items.value.map((item) =>
      ids.has(item.id) ? { ...item, parentId: target.id } : item
    )
    expanded.value = [...new Set([...expanded.value, target.id])]
    moveOpen.value = false
    emit('move', event, { resources: moved, destination: target })
    notify(`${plural(ids.size, 'resource', 'resources')} moved to ${target.name}.`, {
      description: 'Role bindings inherited from the old parent no longer apply.',
      actions: [
        {
          label: 'Undo',
          onClick: (undoEvent) => {
            items.value = before
            emit('undo', undoEvent, { action: 'move', resources: moved })
          }
        }
      ]
    })
  }

  const deleteOpen = ref(false)
  const deleting = ref<Resource[]>([])
  const deletingInside = computed(() => {
    const ids = new Set(deleting.value.map((item) => item.id))
    const inside = new Set<string>()
    for (const item of deleting.value)
      for (const child of descendantsOf(item.id)) if (!ids.has(child.id)) inside.add(child.id)
    return inside.size
  })
  const openDelete = (items: Resource[]) => {
    deleting.value = items
    deleteOpen.value = true
  }
  const confirmDelete = (event: MouseEvent) => {
    const removed = items.value.filter((item) =>
      deleting.value.some(
        (target) =>
          target.id === item.id || descendantsOf(target.id).some((child) => child.id === item.id)
      )
    )
    const ids = new Set(
      deleting.value.flatMap((item) => [
        item.id,
        ...descendantsOf(item.id).map((child) => child.id)
      ])
    )
    const before = items.value
    items.value = items.value.filter((item) => !ids.has(item.id))
    selectedKeys.value = []
    deleteOpen.value = false
    emit('delete', event, removed)
    notify(`${plural(ids.size, 'resource', 'resources')} scheduled for deletion.`, {
      description: 'They stay in Resources pending deletion for 30 days.',
      actions: [
        {
          label: 'Undo',
          onClick: (undoEvent) => {
            items.value = before
            emit('undo', undoEvent, { action: 'delete', resources: removed })
          }
        }
      ]
    })
  }

  const labelsOpen = ref(false)
  const labelling = ref<Resource[]>([])
  const addLabels = ref<string[]>([])
  const removeLabels = ref<string[]>([])
  const knownLabels = computed(() =>
    [...new Set(items.value.flatMap((item) => item.labels ?? []))].sort()
  )
  const presentLabels = computed(() =>
    [...new Set(labelling.value.flatMap((item) => item.labels ?? []))].sort()
  )
  const openLabels = (items: Resource[]) => {
    labelling.value = items
    addLabels.value = []
    removeLabels.value = []
    labelsOpen.value = true
  }
  const confirmLabels = (event: Event) => {
    const ids = new Set(labelling.value.map((item) => item.id))
    emit('labels', event, {
      resources: labelling.value,
      add: [...addLabels.value],
      remove: [...removeLabels.value]
    })
    items.value = items.value.map((item) => {
      if (!ids.has(item.id)) return item
      const next = new Set(item.labels ?? [])
      addLabels.value.forEach((label) => next.add(label))
      removeLabels.value.forEach((label) => next.delete(label))
      return { ...item, labels: [...next].sort() }
    })
    labelsOpen.value = false
    notify(`Labels updated on ${plural(ids.size, 'resource', 'resources')}.`)
  }

  const onRowAction = (value: DropdownMenuItemValue, row: Resource) => {
    const item = items.value.find((entry) => entry.id === row.id)
    if (!item) return
    if (value === 'details') {
      selectedKeys.value = [item.id]
      detailsOpen.value = true
    }
    if (value === 'move') openMove([item])
    if (value === 'labels') openLabels([item])
    if (value === 'delete') openDelete([item])
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex flex-1 flex-col">
      <PageHeader
        title="Manage resources"
        description="Organize workspaces into a hierarchy of organizations and groups. Role bindings set on a parent apply to everything under it."
      >
        <template #actions>
          <Button
            label="Create workspace"
            icon="az az-plus"
            variant="primary"
            size="medium"
            href="/account/resources/new"
          />
        </template>
      </PageHeader>

      <HierarchyToolbar
        v-model:details-open="detailsOpen"
        :uid="uid"
        :refreshing="refreshing"
        :details-available="!error && selectedCount > 0"
        @refresh="(event) => emit('refresh', event)"
      />

      <div
        :data-empty="empty || undefined"
        class="layout-group-start flex min-w-0 flex-col gap-(--spacing-lg) data-[empty]:flex-1 xl:flex-row xl:items-start"
      >
        <HierarchyResources
          v-model:query="query"
          v-model:open-keys="tableExpanded"
          v-model:selected-keys="selectedKeys"
          :uid="uid"
          :error="error"
          :loading="loading"
          :item-count="items.length"
          :selected-count="selectedCount"
          :properties="properties"
          :filtered="filtered"
          :visible-tree="visibleTree"
          :current-id="currentId"
          :compact="inspecting"
          @retry="(event) => emit('retry', event)"
          @row-action="onRowAction"
          @row-click="openInspector"
        />

        <HierarchyDetails
          v-if="selectedCount > 0 && !error"
          v-show="detailsOpen"
          :uid="uid"
          :focused="focused"
          :selected="selectedResources"
          :path="focusedPath"
          :bindings="focusedBindings"
          :totals="focusedTotals"
          :current-id="currentId"
          @close="detailsOpen = false"
          @move="openMove(selectedResources)"
          @labels="openLabels(selectedResources)"
          @delete="openDelete(selectedResources)"
        />
      </div>
    </div>

    <HierarchyMoveDialog
      v-model:open="moveOpen"
      v-model:destination="destination"
      v-model:error="destinationError"
      :moving="moving"
      :destination-options="destinationOptions"
      @confirm="confirmMove"
    />

    <HierarchyLabelsDialog
      v-model:open="labelsOpen"
      v-model:add="addLabels"
      v-model:remove="removeLabels"
      :labelling="labelling"
      :known-labels="knownLabels"
      :present-labels="presentLabels"
      @confirm="confirmLabels"
    />

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="
        deleting.length === 1
          ? `Delete ${deleting[0].name}`
          : `Delete ${plural(deleting.length, 'resource', 'resources')}`
      "
      :description="
        deletingInside
          ? `This also deletes the ${plural(deletingInside, 'resource', 'resources')} inside. Everything stays in Resources pending deletion for 30 days, then is removed with its data.`
          : 'It stays in Resources pending deletion for 30 days, then is removed with its data.'
      "
      confirm-label="Delete"
      size="small"
      @confirm="confirmDelete"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import type { AccountHierarchyResource, AccountHierarchyRoleBinding } from './account-hierarchy.vue'

export const sampleResources: AccountHierarchyResource[] = [
  {
    id: 'org-1001',
    name: 'Acme Inc.',
    type: 'organization',
    parentId: null,
    labels: ['primary'],
    colors: ['var(--primary)', 'var(--primary)', 'var(--warning)']
  },
  {
    id: 'org-1002',
    name: 'Acme Partners',
    type: 'organization',
    parentId: null,
    colors: ['var(--info)', 'var(--info)', 'var(--info-mark)']
  },
  { id: 'grp-2101', name: 'Retail and marketplace', type: 'group', parentId: 'org-1001' },
  { id: 'grp-2102', name: 'Digital services', type: 'group', parentId: 'org-1001' },
  { id: 'grp-2201', name: 'Resellers', type: 'group', parentId: 'org-1002' },
  {
    id: 'ws-30418',
    name: 'Storefront',
    type: 'workspace',
    parentId: 'grp-2101',
    lastAccessed: '2026-11-10T10:00:00Z',
    status: 'Active',
    charges: 1284,
    labels: ['retail', 'production']
  },
  {
    id: 'ws-30422',
    name: 'Checkout',
    type: 'workspace',
    parentId: 'grp-2101',
    lastAccessed: '2026-11-09T12:00:00Z',
    status: 'Active',
    charges: 612.4,
    labels: ['production']
  },
  {
    id: 'ws-30437',
    name: 'Loyalty program',
    type: 'workspace',
    parentId: 'grp-2101',
    lastAccessed: '2026-11-07T12:00:00Z',
    status: 'Pending',
    charges: 42.1
  },
  {
    id: 'ws-30455',
    name: 'Media library',
    type: 'workspace',
    parentId: 'grp-2102',
    lastAccessed: '2026-11-03T12:00:00Z',
    status: 'Active',
    charges: 3910.75,
    labels: ['media']
  },
  {
    id: 'ws-30461',
    name: 'Status page',
    type: 'workspace',
    parentId: 'grp-2102',
    status: 'Suspended',
    labels: ['staging']
  },
  {
    id: 'ws-30470',
    name: 'Partner portal',
    type: 'workspace',
    parentId: 'grp-2201',
    lastAccessed: '2026-10-11T12:00:00Z',
    status: 'Active',
    charges: 220
  }
]

export const sampleCurrentId = 'ws-30418'

export const sampleRoleBindings: AccountHierarchyRoleBinding[] = [
  { role: 'Owner', members: 2, sourceId: 'org-1001' },
  { role: 'Editor', members: 5, sourceId: 'grp-2101' },
  { role: 'Viewer', members: 11, sourceId: 'ws-30418' },
  { role: 'Owner', members: 1, sourceId: 'org-1002' },
  { role: 'Editor', members: 3, sourceId: 'grp-2102' }
]
```

## `hierarchy-model.ts`

```ts
import type { TagSeverity, TagVariant } from '@aziontech/ui/tag'

import type {
  AccountHierarchyResource,
  AccountHierarchyResourceStatus,
  AccountHierarchyResourceType
} from './account-hierarchy.vue'

/** How a resource level reads: its label, glyph and tag colour. */
export interface ResourceTypeMeta {
  /** The level name. */
  label: string
  /** The level glyph class. */
  icon: string
  /** The tag severity. */
  severity?: TagSeverity
  /** The tag variant. */
  variant?: TagVariant
}

/** A resource with the resources under it. */
export interface ResourceNode extends AccountHierarchyResource {
  /** The resources whose parent it is. */
  children?: ResourceNode[]
}

export const types: Record<AccountHierarchyResourceType, ResourceTypeMeta> = {
  organization: { label: 'Organization', icon: 'az az-building', severity: 'neutral' },
  group: { label: 'Group', icon: 'az az-users', severity: 'neutral' },
  workspace: { label: 'Workspace', icon: 'az az-folder', severity: 'neutral' }
}

const statusSeverities: Record<AccountHierarchyResourceStatus, TagSeverity> = {
  Active: 'success',
  Suspended: 'danger',
  Pending: 'warning'
}

export const statusSeverity = (status?: AccountHierarchyResourceStatus): TagSeverity =>
  status ? statusSeverities[status] : 'neutral'

export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

export const plural = (count: number, one: string, other: string): string =>
  `${count} ${count === 1 ? one : other}`

export const buildTree = (items: AccountHierarchyResource[]): ResourceNode[] => {
  const byParent = new Map<string | null, AccountHierarchyResource[]>()
  for (const item of items) {
    const list = byParent.get(item.parentId) ?? []
    list.push(item)
    byParent.set(item.parentId, list)
  }
  const build = (parentId: string | null): ResourceNode[] =>
    (byParent.get(parentId) ?? []).map((item) => {
      const children = build(item.id)
      return children.length ? { ...item, children } : { ...item }
    })
  return build(null)
}

export const pruneTree = (
  nodes: ResourceNode[],
  matches: (item: AccountHierarchyResource) => boolean
): ResourceNode[] =>
  nodes.flatMap((node) => {
    if (matches(node)) return [node]
    const children = pruneTree(node.children ?? [], matches)
    return children.length ? [{ ...node, children }] : []
  })

export const descendantsIn = (
  items: AccountHierarchyResource[],
  id: string
): AccountHierarchyResource[] => {
  const out: AccountHierarchyResource[] = []
  const walk = (parentId: string) => {
    for (const item of items)
      if (item.parentId === parentId) {
        out.push(item)
        walk(item.id)
      }
  }
  walk(id)
  return out
}

export const ancestorsIn = (
  items: AccountHierarchyResource[],
  id: string
): AccountHierarchyResource[] => {
  const byId = new Map(items.map((item) => [item.id, item]))
  const out: AccountHierarchyResource[] = []
  let parentId = byId.get(id)?.parentId ?? null
  while (parentId) {
    const parent = byId.get(parentId)
    if (!parent || out.includes(parent)) break
    out.unshift(parent)
    parentId = parent.parentId
  }
  return out
}
```

## `parts/hierarchy-details.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyText from '@aziontech/ui/copy-text'
  import IconButton from '@aziontech/ui/icon-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { plural, statusSeverity, types } from '../hierarchy-model'
  import HierarchyResourceMark from './hierarchy-resource-mark.vue'

  /** A role binding that reaches the selected resource, with the resource it is set on. */
  export interface HierarchyDetailsBinding {
    /** Role name. */
    role: string
    /** Members bound to the role. */
    members: number
    /** The resource the binding is set on; null when it is set on the selected resource. */
    source: AccountHierarchyResource | null
  }

  /** What an organization or a group holds, summed over everything inside it. */
  export interface HierarchyDetailsTotals {
    /** Workspaces inside, at any depth. */
    workspaces: number
    /** Their month-to-date charges in USD. */
    charges: number
  }

  export interface HierarchyDetailsProps {
    /** The prefix of the ids the panel labels itself with. */
    uid: string
    /** The single selected resource, or null. */
    focused: AccountHierarchyResource | null
    /** Every selected resource. */
    selected: AccountHierarchyResource[]
    /** The ancestors of the focused resource, outermost first. */
    path: AccountHierarchyResource[]
    /** The role bindings that reach the focused resource. */
    bindings: HierarchyDetailsBinding[]
    /** What the focused organization or group holds. */
    totals: HierarchyDetailsTotals
    /** The id of the workspace the person is in. */
    currentId: string
  }

  const props = defineProps<HierarchyDetailsProps>()

  const emit = defineEmits<{
    close: [event: MouseEvent]
    move: [event: MouseEvent]
    labels: [event: MouseEvent]
    delete: [event: MouseEvent]
  }>()

  const { formatNumber, formatDate } = useLocale()
  const money = (value: number) => formatNumber(value, { style: 'currency', currency: 'USD' })

  const heading = computed(() =>
    props.focused
      ? props.focused.name
      : `${plural(props.selected.length, 'resource', 'resources')} selected`
  )
  const typeWord = computed(() => (props.focused ? types[props.focused.type].label.toLowerCase() : ''))
  const shownSelection = computed(() => props.selected.slice(0, 6))

  const sourceLabel = (binding: HierarchyDetailsBinding) =>
    binding.source ? `Inherited from ${binding.source.name}` : `Set on this ${typeWord.value}`

  const impact = computed(() => {
    const parent = props.path.at(-1)
    if (!props.focused || !parent || parent.type !== 'group') return ''
    const lost = props.bindings.filter((binding) => binding.source?.id === parent.id)
    if (!lost.length) return ''
    const roles = lost
      .map((binding) => `${binding.role} access for ${plural(binding.members, 'member', 'members')}`)
      .join(' and ')
    return `Moving ${props.focused.name} out of ${parent.name} removes ${roles}.`
  })
</script>

<template>
  <aside
    :id="`${uid}-details`"
    :aria-labelledby="`${uid}-details-heading`"
    class="w-full shrink-0 xl:sticky xl:top-(--spacing-md) xl:w-(--container-xs)"
  >
    <Card :padded="false">
      <template #header>
        <div class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)">
          <div class="flex min-w-0 items-center gap-(--spacing-xs)">
            <HierarchyResourceMark
              v-if="focused"
              :resource="focused"
            />
            <h2
              :id="`${uid}-details-heading`"
              class="truncate text-title-sm text-(--text-default)"
              aria-live="polite"
            >
              {{ heading }}
            </h2>
            <Tag
              v-if="focused && focused.id === currentId"
              label="Current"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
            <IconButton
              icon="az az-x"
              variant="ghost"
              size="small"
              aria-label="Close details"
              class="ms-auto"
              @click="emit('close', $event)"
            />
          </div>
          <p
            v-if="focused && path.length"
            class="truncate text-body-sm text-(--text-muted)"
          >
            {{ path.map((item) => item.name).join(' › ') }}
          </p>
        </div>
      </template>

      <template #default>
        <div
          v-if="focused"
          class="flex flex-col"
        >
          <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
            <CopyText
              :value="focused.id"
              size="small"
              :aria-label="`Copy ${typeWord} ID`"
            />
            <KeyValueList
              variant="split"
              :aria-label="`About this ${typeWord}`"
            >
              <template v-if="focused.type === 'workspace'">
                <KeyValueList.Item label="Status">
                  <StatusIndicator
                    v-if="focused.status"
                    :label="focused.status"
                    :severity="statusSeverity(focused.status)"
                  />
                  <span v-else>—</span>
                </KeyValueList.Item>
                <KeyValueList.Item label="Last accessed">{{
                  focused.lastAccessed
                    ? formatDate(focused.lastAccessed, { dateStyle: 'medium' })
                    : '—'
                }}</KeyValueList.Item>
                <KeyValueList.Item label="Month to date">
                  <span class="tabular-nums">{{
                    focused.charges ? money(focused.charges) : '—'
                  }}</span>
                </KeyValueList.Item>
              </template>
              <template v-else>
                <KeyValueList.Item label="Workspaces">{{ totals.workspaces }}</KeyValueList.Item>
                <KeyValueList.Item label="Month to date">
                  <span class="tabular-nums">{{
                    totals.charges ? money(totals.charges) : '—'
                  }}</span>
                </KeyValueList.Item>
              </template>
              <KeyValueList.Item label="Labels">
                <ul
                  v-if="focused.labels?.length"
                  aria-label="Labels"
                  class="m-0 flex list-none flex-wrap justify-end gap-(--spacing-2xs) p-0"
                >
                  <li
                    v-for="label in focused.labels"
                    :key="label"
                  >
                    <Tag
                      :label="label"
                      severity="neutral"
                      size="small"
                    />
                  </li>
                </ul>
                <span v-else>—</span>
              </KeyValueList.Item>
            </KeyValueList>
          </div>

          <section
            :aria-labelledby="`${uid}-access-heading`"
            class="flex flex-col gap-(--spacing-sm) border-t-(length:--border-width-default) border-(--border-default) p-(--spacing-md)"
          >
            <div class="flex items-center justify-between gap-(--spacing-sm)">
              <h3
                :id="`${uid}-access-heading`"
                class="text-label-md text-(--text-default)"
              >
                Who has access
              </h3>
              <Button
                label="Manage access"
                icon="az az-key"
                variant="outline"
                size="small"
                href="/account/teams"
              />
            </div>
            <ul
              v-if="bindings.length"
              aria-label="Role bindings"
              class="m-0 flex list-none flex-col gap-(--spacing-sm) p-0"
            >
              <li
                v-for="binding in bindings"
                :key="`${binding.role}-${binding.source?.id ?? 'here'}`"
                class="flex items-center justify-between gap-(--spacing-sm)"
              >
                <span class="flex shrink-0 flex-col">
                  <span class="text-label-md text-(--text-default)">{{ binding.role }}</span>
                  <span class="text-body-xs text-(--text-muted)">{{
                    plural(binding.members, 'member', 'members')
                  }}</span>
                </span>
                <span
                  class="flex min-w-0 items-center gap-(--spacing-xs) text-body-xs text-(--text-muted)"
                >
                  <HierarchyResourceMark :resource="binding.source ?? focused" />
                  <span class="text-end">{{ sourceLabel(binding) }}</span>
                </span>
              </li>
            </ul>
            <p
              v-else
              class="text-body-sm text-(--text-muted)"
            >
              No role bindings reach this {{ typeWord }}.
            </p>
            <p
              v-if="impact"
              class="text-body-xs text-(--text-muted)"
            >
              {{ impact }}
            </p>
          </section>
        </div>

        <div
          v-else
          class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)"
        >
          <p class="text-body-sm text-(--text-muted)">
            Move, label or delete them together. Everything inside a selected organization or group
            goes with it.
          </p>
          <ul
            aria-label="Selected resources"
            class="m-0 flex list-none flex-col gap-(--spacing-xs) p-0"
          >
            <li
              v-for="item in shownSelection"
              :key="item.id"
              class="flex min-w-0 items-center gap-(--spacing-xs)"
            >
              <HierarchyResourceMark :resource="item" />
              <span class="truncate text-label-md text-(--text-default)">{{ item.name }}</span>
            </li>
            <li
              v-if="selected.length > shownSelection.length"
              class="text-body-sm text-(--text-muted)"
            >
              and {{ selected.length - shownSelection.length }} more
            </li>
          </ul>
        </div>
      </template>

      <template #footer>
        <div class="flex w-full flex-wrap items-center gap-(--spacing-xs)">
          <Button
            label="Move"
            icon="az az-arrow-right-left"
            variant="outline"
            size="small"
            @click="emit('move', $event)"
          />
          <Button
            :label="focused ? 'Edit labels' : 'Labels'"
            icon="az az-tag"
            variant="outline"
            size="small"
            @click="emit('labels', $event)"
          />
          <Button
            label="Delete"
            icon="az az-trash"
            variant="outline"
            size="small"
            class="ms-auto"
            @click="emit('delete', $event)"
          />
        </div>
      </template>
    </Card>
  </aside>
</template>
```

## `parts/hierarchy-labels-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import MultiSelect from '@aziontech/ui/multi-select'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { plural } from '../hierarchy-model'

  export interface HierarchyLabelsDialogProps {
    /** The resources whose labels change. */
    labelling: AccountHierarchyResource[]
    /** Every label the account uses. */
    knownLabels: string[]
    /** The labels the resources carry. */
    presentLabels: string[]
  }

  defineProps<HierarchyLabelsDialogProps>()

  const labelsOpen = defineModel<boolean>('open', { required: true })
  const addLabels = defineModel<string[]>('add', { required: true })
  const removeLabels = defineModel<string[]>('remove', { required: true })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const confirmLabels = (event: Event) => emit('confirm', event)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save labels',
    group: 'Dialog',
    element: formEl,
    when: () => labelsOpen.value && Boolean(addLabels.value.length || removeLabels.value.length),
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="labelsOpen"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{
            labelling.length === 1
              ? `Labels of ${labelling[0].name}`
              : `Labels of ${plural(labelling.length, 'resource', 'resources')}`
          }}</DialogTitle>
          <DialogDescription>
            Labels group resources for search, billing reports and policies. Changes apply to every
            selected resource.
          </DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="confirmLabels"
        >
          <Field>
            <Field.Label>Add labels</Field.Label>
            <MultiSelect
              v-model="addLabels"
              placeholder="Choose labels"
            >
              <MultiSelect.Trigger />
              <MultiSelect.Content>
                <MultiSelect.Item
                  v-for="label in knownLabels"
                  :key="label"
                  :value="label"
                  >{{ label }}</MultiSelect.Item
                >
              </MultiSelect.Content>
            </MultiSelect>
          </Field>
          <Field v-if="presentLabels.length">
            <Field.Label>Remove labels</Field.Label>
            <MultiSelect
              v-model="removeLabels"
              placeholder="Choose labels"
            >
              <MultiSelect.Trigger />
              <MultiSelect.Content>
                <MultiSelect.Item
                  v-for="label in presentLabels"
                  :key="label"
                  :value="label"
                  >{{ label }}</MultiSelect.Item
                >
              </MultiSelect.Content>
            </MultiSelect>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            label="Cancel"
            variant="outline"
            size="medium"
            @click="labelsOpen = false"
          />
          <Button
            variant="primary"
            size="medium"
            :disabled="!addLabels.length && !removeLabels.length"
            :aria-keyshortcuts="
              shortcutsEnabled && (addLabels.length || removeLabels.length)
                ? toAriaKeyshortcuts('meta+enter')
                : undefined
            "
            @click="confirmLabels"
          >
            Save labels
            <Kbd
              v-if="addLabels.length || removeLabels.length"
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
```

## `parts/hierarchy-move-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { ref } from 'vue'

  import type {
    AccountHierarchyResource,
    AccountHierarchyResourceType
  } from '../account-hierarchy.vue'
  import { plural, types } from '../hierarchy-model'

  export interface HierarchyMoveDialogProps {
    /** The resources being moved. */
    moving: AccountHierarchyResource[]
    /** Where they can go: organizations and groups outside them. */
    destinationOptions: { value: string; label: string; type: AccountHierarchyResourceType }[]
  }

  defineProps<HierarchyMoveDialogProps>()

  const moveOpen = defineModel<boolean>('open', { required: true })
  const destination = defineModel<string>('destination', { required: true })
  const destinationError = defineModel<string>('error', { required: true })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const confirmMove = (event: Event) => emit('confirm', event)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: 'Move',
    group: 'Dialog',
    element: formEl,
    when: () => moveOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Dialog
    v-model:open="moveOpen"
    size="medium"
  >
    <DialogContent>
      <PanelHeader class="w-full">
        <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
          <DialogTitle>{{
            moving.length === 1
              ? `Move ${moving[0].name}`
              : `Move ${plural(moving.length, 'resource', 'resources')}`
          }}</DialogTitle>
          <DialogDescription>
            Everything inside moves with it. Role bindings inherited from the old parent stop
            applying; bindings set on the resource itself stay.
          </DialogDescription>
        </div>
      </PanelHeader>
      <PanelBody>
        <form
          ref="formEl"
          class="flex flex-col gap-(--spacing-md)"
          novalidate
          @submit.prevent="confirmMove"
        >
          <Field :invalid="!!destinationError">
            <Field.Label>New parent</Field.Label>
            <Select
              v-model="destination"
              size="large"
              placeholder="Choose an organization or group"
              @update:model-value="destinationError = ''"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in destinationOptions"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }}, {{ types[option.type].label }}</Select.Item
                >
              </Select.Content>
            </Select>
            <Field.Description
              >A resource cannot move into itself or into anything inside it.</Field.Description
            >
            <Field.Error v-if="destinationError">{{ destinationError }}</Field.Error>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            label="Cancel"
            variant="outline"
            size="medium"
            @click="moveOpen = false"
          />
          <Button
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            @click="confirmMove"
          >
            Move
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </div>
      </PanelFooter>
    </DialogContent>
  </Dialog>
</template>
```

## `parts/hierarchy-resource-mark.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { initials, types } from '../hierarchy-model'

  export interface HierarchyResourceMarkProps {
    /** The resource the mark stands for: an organization draws its onboarding mark, a group its initials, a workspace the folder glyph. */
    resource: Pick<AccountHierarchyResource, 'name' | 'type' | 'colors'>
  }

  defineProps<HierarchyResourceMarkProps>()
</script>

<template>
  <Avatar
    v-if="resource.type === 'organization'"
    key="organization"
    :label="resource.name"
    :colors="resource.colors"
    pattern="marble"
    size="small"
    variant="square"
  />
  <Avatar
    v-else-if="resource.type === 'group'"
    key="group"
    :label="initials(resource.name)"
    size="small"
    variant="square"
  />
  <span
    v-else
    class="inline-flex size-6 shrink-0 items-center justify-center"
    aria-hidden="true"
  >
    <i
      :class="types[resource.type].icon"
      class="text-body-sm text-(--text-muted)"
    />
  </span>
</template>
```

## `parts/hierarchy-resources-table.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import { type TableColumn } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import TableFooter from '@aziontech/ui/table-footer'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { plural, type ResourceNode, statusSeverity, types } from '../hierarchy-model'
  import HierarchyResourceMark from './hierarchy-resource-mark.vue'

  export interface HierarchyResourcesTableProps {
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** A request is in flight. */
    loading: boolean
    /** The id of the heading that names the table. */
    labelledby: string
    /** The inspector sits beside the table: ID, Last accessed and Labels move into it. */
    compact: boolean
  }

  const props = defineProps<HierarchyResourcesTableProps>()

  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
    'row-click': [event: MouseEvent | KeyboardEvent, row: AccountHierarchyResource]
  }>()

  const onRowAction = (value: DropdownMenuItemValue, row: AccountHierarchyResource) =>
    emit('row-action', value, row)

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, grow: 3 },
    { accessorKey: 'id', header: 'ID', minWidth: 128, narrow: false },
    { accessorKey: 'type', header: 'Type', minWidth: 136 },
    { accessorKey: 'lastAccessed', header: 'Last accessed', minWidth: 120 },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'charges', header: 'Charges', align: 'end', minWidth: 112 },
    { accessorKey: 'labels', header: 'Labels', minWidth: 120 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const columnVisibility = computed<Record<string, boolean>>(() =>
    props.compact ? { id: false, lastAccessed: false, labels: false } : {}
  )

  const { formatNumber } = useLocale()

  const countNodes = (nodes: ResourceNode[]): number =>
    nodes.reduce((sum, node) => sum + 1 + countNodes(node.children ?? []), 0)
  const resourceCount = computed(() => countNodes(props.visibleTree))

  const money = (value: number) => formatNumber(value, { style: 'currency', currency: 'USD' })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        v-model:open-keys="tableExpanded"
        v-model:selected-keys="selectedKeys"
        :data="visibleTree"
        :columns="columns"
        :get-sub-rows="(row) => row.children"
        :loading="loading"
        row-key="id"
        selectable
        :bordered="false"
        :aria-labelledby="labelledby"
        :column-visibility="columnVisibility"
        @row-click="(event, row) => emit('row-click', event, row)"
        @row-remove="(_event, row) => onRowAction('delete', row)"
      >
        <template #cell-name="{ row }">
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <HierarchyResourceMark :resource="row" />
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-label-sm text-(--text-default)">{{ row.name }}</span>
              <span
                aria-hidden="true"
                data-slot="narrow-summary"
                class="truncate text-body-xs text-(--text-muted) sm:hidden"
                dir="ltr"
                >{{ row.id }}</span
              >
            </span>
            <Tag
              v-if="row.id === currentId"
              label="Current"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </span>
        </template>
        <template #cell-id="{ row, value }">
          <TableCellId
            v-if="row.type === 'workspace'"
            :value="value"
            resource="workspace"
          />
          <span
            v-else
            class="text-body-sm text-(--text-muted)"
            >{{ value }}</span
          >
        </template>
        <template #cell-type="{ value }">
          <Tag
            :label="types[value].label"
            :icon="types[value].icon"
            :variant="types[value].variant"
            :severity="types[value].severity"
            size="small"
          />
        </template>
        <template #cell-lastAccessed="{ value }">
          <TableCellTime :value="value" />
        </template>
        <template #cell-status="{ value }">
          <TableCellStatus
            :label="value"
            :severity="statusSeverity(value)"
          />
        </template>
        <template #cell-charges="{ value }">
          <span
            class="tabular-nums text-(--text-default) data-[empty]:text-(--text-muted)"
            :data-empty="!value || null"
            >{{ value ? money(value) : '—' }}</span
          >
        </template>
        <template #header-charges>
          <span class="inline-flex items-center gap-(--spacing-2xs)">
            Charges
            <Hint
              content="Estimated month-to-date charges."
              aria-label="About charges"
            />
          </span>
        </template>
        <template #cell-labels="{ value }">
          <TableCellTags
            :items="value ?? []"
            icon="az az-tag"
            :noun="{ one: 'label', other: 'labels' }"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">Actions</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(_event, value) => onRowAction(value, row)"
          >
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="details"
                label="View details"
              />
              <DropdownMenu.Item
                value="move"
                label="Move"
              />
              <DropdownMenu.Item
                value="labels"
                label="Edit labels"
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
        <template #footer>
          <TableFooter v-if="!loading">
            <p
              class="px-(--spacing-sm) py-(--spacing-xs) text-body-sm text-(--text-muted)"
              dir="auto"
            >
              {{ plural(resourceCount, 'resource', 'resources') }}
            </p>
          </TableFooter>
        </template>
      </DataTable>
    </template>
  </Card>
</template>
```

## `parts/hierarchy-resources.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import type { FilteringProperty, PropertyFilterQuery } from '@aziontech/ui/use-collection'
  import {
    type ResourceErrorInput,
    resourceErrorKind,
    resourceErrorMessage
  } from '@aziontech/ui/utils/resource-error'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import type { ResourceNode } from '../hierarchy-model'
  import HierarchyResourcesTable from './hierarchy-resources-table.vue'

  export interface HierarchyResourcesProps {
    /** The prefix of the ids the section labels itself with. */
    uid: string
    /** Why the resources could not load. */
    error: ResourceErrorInput
    /** A request is in flight. */
    loading: boolean
    /** How many resources the account holds. */
    itemCount: number
    /** How many resources are selected. */
    selectedCount: number
    /** The properties the filter offers. */
    properties: FilteringProperty[]
    /** The filter holds at least one token. */
    filtered: boolean
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** The inspector sits beside the table, so the table drops the columns it shows. */
    compact: boolean
  }

  const props = defineProps<HierarchyResourcesProps>()
  const errorKind = computed(() => resourceErrorKind(props.error))
  const errorMessage = computed(() => resourceErrorMessage(props.error))
  const errorState = computed(() =>
    errorKind.value === 'permission'
      ? {
          icon: 'az az-lock',
          title: "You can't view resources",
          description: 'Ask an account owner for access to the account hierarchy.'
        }
      : {
          icon: 'az az-search',
          title: 'Account not found',
          description: 'This account no longer exists or you followed an old link.'
        }
  )

  const query = defineModel<PropertyFilterQuery>('query', { required: true })
  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
    'row-click': [event: MouseEvent | KeyboardEvent, row: AccountHierarchyResource]
  }>()

  const clearSelection = () => {
    selectedKeys.value = []
  }
  const clearQuery = () => {
    query.value = { tokens: [], operation: 'and' }
  }
</script>

<template>
  <section
    :aria-labelledby="`${uid}-resources`"
    class="flex min-w-0 flex-1 flex-col gap-(--spacing-sm)"
  >
    <div class="flex min-h-8 items-center justify-between gap-(--spacing-xs)">
      <h2
        :id="`${uid}-resources`"
        class="text-title-sm text-(--text-default)"
      >
        Resources
      </h2>
      <Button
        v-if="selectedCount"
        label="Clear selection"
        variant="ghost"
        size="small"
        @click="clearSelection"
      />
    </div>

    <Alert
      v-if="error && errorKind === 'generic'"
      severity="danger"
    >
      {{ errorMessage }}
      <template #actions>
        <Button
          label="Retry"
          variant="secondary"
          size="small"
          @click="emit('retry', $event)"
        />
      </template>
    </Alert>
    <Card
      key="blocked"
      v-else-if="error"
      :padded="false"
      data-testid="account-hierarchy__blocked"
      :data-type="errorKind"
    >
      <EmptyState
        size="medium"
        :icon="errorState.icon"
        :title="errorState.title"
        :description="errorState.description"
      />
    </Card>

    <Card
      key="card-1"
      v-else-if="!loading && !itemCount"
      :padded="false"
      class="flex-1"
    >
      <template #default>
        <EmptyState
          :heading-level="3"
          class="flex-1"
          size="medium"
          icon="az az-sitemap"
          title="No resources yet"
          description="Create a workspace, then group workspaces under organizations and groups to share role bindings."
        >
          <template #actions>
            <Button
              label="Create workspace"
              icon="az az-plus"
              variant="secondary"
              size="small"
              href="/account/resources/new"
            />
          </template>
        </EmptyState>
      </template>
    </Card>

    <template v-else>
      <PropertyFilter
        v-model:query="query"
        :properties="properties"
        :show-clear="false"
        placeholder="Filter resources"
        aria-label="Filter resources"
      />

      <Card
        key="card-3"
        v-if="filtered && !visibleTree.length"
        :padded="false"
        class="flex-1"
      >
        <template #default>
          <EmptyState
            :heading-level="3"
            class="flex-1"
            size="small"
            icon="az az-filter-off"
            title="No matching resources"
            description="No resource matches these filters."
          >
            <template #actions>
              <Button
                label="Clear filters"
                variant="outline"
                size="small"
                @click="clearQuery"
              />
            </template>
          </EmptyState>
        </template>
      </Card>

      <HierarchyResourcesTable
        key="card-2"
        v-else
        v-model:open-keys="tableExpanded"
        v-model:selected-keys="selectedKeys"
        :visible-tree="visibleTree"
        :current-id="currentId"
        :loading="loading"
        :labelledby="`${uid}-resources`"
        :compact="compact"
        @row-action="(value, row) => emit('row-action', value, row)"
        @row-click="(event, row) => emit('row-click', event, row)"
      />
    </template>

    <Link
      v-if="!error"
      label="Resources pending deletion"
      size="medium"
      href="/account/resources/pending-deletion"
      class="self-start"
    />
  </section>
</template>
```

## `parts/hierarchy-toolbar.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'

  export interface HierarchyToolbarProps {
    /** The prefix of the ids the toolbar points at. */
    uid: string
    /** A refresh is in flight. */
    refreshing: boolean
    /** The inspector has something to show: a selection, and a list that loaded. */
    detailsAvailable: boolean
  }

  defineProps<HierarchyToolbarProps>()

  const detailsOpen = defineModel<boolean>('detailsOpen', { required: true })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
  }>()
</script>

<template>
  <div
    role="group"
    aria-label="Resource actions"
    class="layout-section-start flex flex-wrap items-center gap-(--spacing-xs)"
  >
    <Button
      label="Create group"
      icon="az az-plus"
      variant="outline"
      size="medium"
      href="/account/resources/new-group"
    />
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Tooltip content="Refresh">
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="refreshing"
          aria-label="Refresh resources"
          @click="emit('refresh', $event)"
        />
      </Tooltip>
      <Button
        v-if="detailsAvailable"
        :label="detailsOpen ? 'Hide details' : 'Show details'"
        :icon="detailsOpen ? 'az az-eye-off' : 'az az-eye'"
        variant="ghost"
        size="medium"
        :aria-expanded="detailsOpen"
        :aria-controls="`${uid}-details`"
        @click="detailsOpen = !detailsOpen"
      />
    </div>
  </div>
</template>
```
