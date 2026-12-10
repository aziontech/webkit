# AccountHierarchy (`account/account-hierarchy`)

> The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection. A `PageHeader` with Create workspace, a search `Input` over name, ID, type and labels that keeps the ancestors of each match (a small `EmptyState` with Clear search when nothing matches), the paginated tree, an action row with Create group, the bulk Move, Labels and Delete that act on the selection, Refresh and Hide details, and a details panel with Permissions (role bindings of the one selected resource as `KeyValueList`) and Labels tabs. Move picks a new parent in a `Dialog` (never the resource itself or anything inside it); Labels adds and removes labels on every selected resource; Delete counts what is inside in a `ConfirmDialog` and keeps it in Resources pending deletion for 30 days; each ends in a toast, Move and Delete with Undo. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-hierarchy/account-hierarchy.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-hierarchy")`
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Select](../../components/select.md), [Table](../../components/table.md), `TableCellActions`, `TableCellCategory`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `TableFooter`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-locale`, `use-shortcuts`
- Skills: `azion-ui-lists`, `azion-ui-tables`, `azion-ui-states`, `azion-ui-microcopy`

## Asked as

manage resources; resource hierarchy; account hierarchy; organizations and workspaces; resource tree; tree table; move resources; bulk actions on a tree; gerenciar recursos; hierarquia de contas; organizações e workspaces; árvore de recursos; mover recursos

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

A `role="group"` row named `Resource actions`: Create group (outlined), a divider, then Move, Labels and Delete. The three bulk actions are disabled until something is selected and act on every selected row, at any depth. At the end, Refresh (spins while the table reloads) and a transparent `Hide details` / `Show details` that toggles the details panel (`aria-expanded`, `aria-controls`). The row wraps on narrow screens.

### C. Resource tree — `Input`, `Card`, `DataTable`, `TableCellActions`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `Avatar`, `Tag`, `DropdownMenu`, `Link` (required)

A search `Input` named `Search resources` over name, ID, type and labels sits above the tree. A match keeps its ancestors (so a workspace shows under its group and organization) and opens every branch while the search is on; clearing it restores the branches the person had open. No match shows a small `EmptyState` (`No matching resources`) with Clear search in the card. Then a flush `Card` holding `DataTable` (tree rows, not paginated: a page of top-level rows would count organizations while every open row shows), with `:get-sub-rows="(row) => row.children"`, `v-model:open-keys` (the first organization and its first group open) and `v-model:selected-keys`. The table turns into a treegrid: chevrons in the Name column, one indent step per level, and `aria-level` and `aria-expanded` on rows. Name: a square `Avatar` for organizations and groups, the type glyph for workspaces, and a check for the current workspace. ID as `TableCellId` with copy for workspaces. Type as a `TableCellCategory` with the type glyph: a level is a category, so all three read in one neutral colour. Last accessed (`TableCellTime` over a `Date` or an ISO string), Status (`TableCellStatus`: Active, Pending, Suspended), Charges right-aligned in tabular figures with a help tooltip on the header (an empty charge is a muted dash through `data-empty`, never a class ternary), Labels as `TableCellTags` with `+N`, and `TableCellActions` (View details, Move, Edit labels, then Delete on its own). A dash stands in for any empty value. The `TableFooter` counts every resource in the tree, open branches or not (`11 resources`), never the top-level rows alone. Below the card, a `Link` to Resources pending deletion. While the resources fail to load, the danger `Alert` with Retry stands alone: no details panel and no pending-deletion link, since there is nothing to select.

The data stays flat (`parentId`) and the page builds the tree for the table, so a move only changes one field.

### D. Details panel — `Card`, `Tabs`, `KeyValueList`, `EmptyState`, `Tag` (required)

An `aside` beside the table from `2xl` and under it below that: next to the panel, the nine columns of the tree do not fit under 1536 px. Its heading says what is selected (`No resource selected`, `1 resource selected`, `3 resources selected`) and is polite live. Tabs: Permissions lists the role bindings of the one selected resource as split `KeyValueList` (role, member count); Labels shows its labels and an Edit labels button, or a small `No labels` `EmptyState`. With none or several selected, a small `EmptyState` (`Select a resource`, `Several resources selected`) says what to do.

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

Every action ends in a success toast. Move and Delete carry Undo. Hierarchy changes are not deploys, so no toast offers Edit or Redeploy. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.

## Data

The block takes its records through props and emits every action; it fetches nothing. `AccountHierarchyResource`, `AccountHierarchyRoleBinding` and `AccountHierarchyProps` are exported from `account-hierarchy.vue`, and `sample.ts` holds the sample hierarchy the block renders when `resources` is left out (and never while `loading` or `error` is set).

| Prop           | Type                                 | What it does                                                                                                          |
| -------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `resources`    | `AccountHierarchyResource[]`         | Every organization, group and workspace, flat; the tree is built from `parentId`. Pass `[]` for an account with none. |
| `currentId`    | `string`                             | The workspace the person is in, marked with a check.                                                                  |
| `roleBindings` | `AccountHierarchyRoleBinding[]`      | The role bindings of the one selected resource, in the Permissions tab.                                               |
| `selectedKeys` | `string[]` (`v-model:selected-keys`) | The ids of the selected rows; load the role bindings when it holds one id.                                            |
| `loading`      | `boolean`                            | A request is in flight. With no resources it is the first load (loading rows); with resources a refresh.              |
| `error`        | `string`                             | Why the load failed, shown in the danger `Alert` with Retry.                                                          |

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

- **Translate or reword through `labels`:** every string lives in `hierarchy-copy.ts`; pass `labels` with any key (`{ title: 'Gerenciar recursos' }`) to replace it. The `labels` field of a resource and the `labels` event are data, not copy.
- **Title:** `Manage resources`. **Create:** `Create workspace`, `Create group` (the entity keeps its capital, as in `Create team`).
- **Search:** `Search resources`; no match `No matching resources`, `No resource matches “…”.`, `Clear search`.
- **Bulk:** `Move`, `Labels`, `Delete`; row menu `View details`, `Move`, `Edit labels`, `Delete`.
- **Panel:** `No resource selected`, `1 resource selected`; empty states `Select a resource`, `Several resources selected`, `No labels`; `Select a resource to see its role bindings and labels.`; `Select a single resource to see its role bindings.`; `This resource has no labels.`
- **Toasts:** `2 resources moved to Digital services.`; `3 resources scheduled for deletion.` with `They stay in Resources pending deletion for 30 days.`; `Labels updated on 1 resource.`
- Follow `skills/azion-ui-microcopy`: sentence case, no "please", no exclamation marks.

## Accessibility

- The table is a `treegrid` labelled by the Resources heading. Rows carry `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded` when they have children, and `aria-selected` when selected.
- One row is in the tab order. Arrow Up and Arrow Down move between rows, Home and End go to the first and last, Arrow Right opens a row or moves into it, Arrow Left closes it or goes to its parent (mirrored right to left), Enter toggles it, Space selects it, and Delete or Backspace opens the delete dialog for it (with what it holds); after the delete, focus lands on the next row. Tab reaches the checkbox, ID copy and row menu of the focused row.
- The chevron is pointer-only and hidden from assistive technology; the row's `aria-expanded` is the state.
- The action row is a `role="group"` named `Resource actions` (plain Tab order, no arrow-key toolbar); disabled bulk buttons stay visible so the actions are discoverable.
- The details heading is a polite live region, so a change of selection is announced.
- Dialogs trap focus and return it to the button that opened them.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move and Labels dialogs, the same as Move and Save labels; Save labels takes it only once a label is chosen. Both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: two organizations, three groups and six workspaces (`resources`); the first organization and its first group open, nothing selected, and every action wired.
- Selected: one workspace selected (`selectedKeys`); bulk actions enabled and the details panel filled.
- Empty: no resource (`resources` is `[]`); an empty state with Create workspace.
- Loading: the first load (`loading` with no `resources`); the table's loading rows.
- Error: the hierarchy did not load (`error` is set); a danger Alert with the message and Retry.

## Related

- `account/account-team-permissions` — what a role binding grants.
- `account/account-users` — who the members of a binding are.
- `view/view-table` — the flat list page this one extends with tree rows.
- `view/view-file-browser` — moving objects between folders with the same Move dialog pattern.

## Variants

- `Default` — primary (the code below)
- `Selected` — One workspace selected: the bulk actions are enabled, Clear selection shows, and the details panel lists its role bindings and labels.
- `Empty` — No resource yet: a flush EmptyState with Create workspace replaces the table; the toolbar stays with the bulk actions disabled.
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
  import { computed, ref, useId, watch } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from './hierarchy-copy'
  import {
    buildTree,
    descendantsIn,
    pruneTree,
    type ResourceNode,
    typeLabel
  } from './hierarchy-model'
  import HierarchyDetails from './parts/hierarchy-details.vue'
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
  }

  /** One role and how many members hold it on the selected resource. */
  export interface AccountHierarchyRoleBinding {
    /** Role name. */
    role: string
    /** Members bound to the role. */
    members: number
  }

  /** The page's own copy; any key replaces the English default. */
  export type AccountHierarchyLabels = Partial<HierarchyCopy>

  export interface AccountHierarchyProps {
    /** Every resource of the account, flat. Left out, the sample renders. */
    resources?: AccountHierarchyResource[]
    /** The id of the workspace the person is in, marked with a check. */
    currentId?: string
    /** Role bindings of the single selected resource, shown in the details panel. */
    roleBindings?: AccountHierarchyRoleBinding[]
    /** A request is in flight: with no resources it is the first load, with resources a refresh. */
    loading?: boolean
    /** Why the resources could not load; a danger alert with Retry replaces the table. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: AccountHierarchyLabels
  }

  type Resource = AccountHierarchyResource

  const props = withDefaults(defineProps<AccountHierarchyProps>(), {
    resources: undefined,
    currentId: undefined,
    roleBindings: undefined,
    loading: false,
    error: '',
    labels: () => ({})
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
  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))
  const blank = computed(() => props.loading || props.error !== '')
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

  const query = ref('')
  const needle = computed(() => query.value.trim().toLowerCase())
  const matchesQuery = (item: Resource) =>
    [item.name, item.id, typeLabel(copy.value, item.type), ...(item.labels ?? [])].some((value) =>
      value.toLowerCase().includes(needle.value)
    )
  const visibleTree = computed<ResourceNode[]>(() =>
    needle.value ? pruneTree(tree.value, matchesQuery) : tree.value
  )

  const expanded = ref<string[]>(['org-1001', 'grp-2101'])
  const parentIds = computed(() => [
    ...new Set(items.value.map((item) => item.parentId).filter((id) => id !== null))
  ])
  const tableExpanded = computed<string[]>({
    get: () => (needle.value ? parentIds.value : expanded.value),
    set: (value) => {
      if (!needle.value) expanded.value = value
    }
  })

  const selectedResources = computed(() =>
    items.value.filter((item) => selectedKeys.value.includes(item.id))
  )
  const selectedCount = computed(() => selectedResources.value.length)
  const focused = computed(() => (selectedCount.value === 1 ? selectedResources.value[0] : null))

  const descendantsOf = (id: string): Resource[] => descendantsIn(items.value, id)

  const detailsOpen = ref(true)
  const detailsTab = ref('permissions')
  const detailsTitle = computed(() =>
    selectedCount.value === 0
      ? copy.value.noResourceSelected
      : copy.value.selectedCount(selectedCount.value)
  )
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
      destinationError.value = copy.value.newParentRequired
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
    toast.success(copy.value.moved(ids.size, target.name), {
      description: copy.value.movedDescription,
      actions: [
        {
          label: copy.value.undo,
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
    toast.success(copy.value.deleted(ids.size), {
      description: copy.value.deletedDescription,
      actions: [
        {
          label: copy.value.undo,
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
    toast.success(copy.value.labelsUpdated(ids.size))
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
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.createWorkspace"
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
        :selected-count="selectedCount"
        :refreshing="refreshing"
        :details-available="!error"
        :labels="labels"
        @move="openMove(selectedResources)"
        @labels="openLabels(selectedResources)"
        @delete="openDelete(selectedResources)"
        @refresh="(event) => emit('refresh', event)"
      />

      <div class="layout-group-start flex min-w-0 flex-col gap-(--spacing-lg) 2xl:flex-row">
        <HierarchyResources
          v-model:query="query"
          v-model:open-keys="tableExpanded"
          v-model:selected-keys="selectedKeys"
          :uid="uid"
          :error="error"
          :loading="loading"
          :item-count="items.length"
          :selected-count="selectedCount"
          :needle="needle"
          :visible-tree="visibleTree"
          :current-id="currentId"
          :labels="labels"
          @retry="(event) => emit('retry', event)"
          @row-action="onRowAction"
        />

        <HierarchyDetails
          v-show="detailsOpen && !error"
          v-model:tab="detailsTab"
          :uid="uid"
          :details-title="detailsTitle"
          :selected-count="selectedCount"
          :focused="focused"
          :role-bindings="roleBindings"
          :labels="labels"
          @edit-labels="(resource) => openLabels([resource])"
        />
      </div>
    </div>

    <HierarchyMoveDialog
      v-model:open="moveOpen"
      v-model:destination="destination"
      v-model:error="destinationError"
      :moving="moving"
      :destination-options="destinationOptions"
      :labels="labels"
      @confirm="confirmMove"
    />

    <HierarchyLabelsDialog
      v-model:open="labelsOpen"
      v-model:add="addLabels"
      v-model:remove="removeLabels"
      :labelling="labelling"
      :known-labels="knownLabels"
      :present-labels="presentLabels"
      :labels="labels"
      @confirm="confirmLabels"
    />

    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="
        deleting.length === 1
          ? copy.deleteTitle(deleting[0].name)
          : copy.deleteManyTitle(deleting.length)
      "
      :description="
        deletingInside ? copy.deleteInsideDescription(deletingInside) : copy.deleteDescription
      "
      :confirm-label="copy.delete"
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
    labels: ['primary']
  },
  { id: 'org-1002', name: 'Acme Partners', type: 'organization', parentId: null },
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
  { role: 'Owner', members: 2 },
  { role: 'Editor', members: 5 },
  { role: 'Viewer', members: 11 }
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
import type { HierarchyCopy } from './hierarchy-copy'

/** How a resource level reads: its glyph and tag colour. */
export interface ResourceTypeMeta {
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
  organization: { icon: 'az az-building', variant: 'accent' },
  group: { icon: 'az az-users', severity: 'info' },
  workspace: { icon: 'az az-layout-grid', severity: 'neutral' }
}

const typeKeys = {
  organization: 'typeOrganization',
  group: 'typeGroup',
  workspace: 'typeWorkspace'
} as const satisfies Record<AccountHierarchyResourceType, keyof HierarchyCopy>

export const typeLabel = (copy: HierarchyCopy, type: AccountHierarchyResourceType): string =>
  copy[typeKeys[type]]

const statusKeys = {
  Active: 'statusActive',
  Suspended: 'statusSuspended',
  Pending: 'statusPending'
} as const satisfies Record<AccountHierarchyResourceStatus, keyof HierarchyCopy>

export const statusLabel = (
  copy: HierarchyCopy,
  status?: AccountHierarchyResourceStatus
): string => (status ? copy[statusKeys[status]] : '')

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
```

## `hierarchy-copy.ts`

```ts
const count = (value: number, one: string, other: string) => `${value} ${value === 1 ? one : other}`

export const HIERARCHY_COPY = {
  title: 'Manage resources',
  description:
    'Organize workspaces into a hierarchy of organizations and groups. Role bindings set on a parent apply to everything under it.',
  createWorkspace: 'Create workspace',
  resourcesCount: (value: number) => count(value, 'resource', 'resources'),
  membersCount: (value: number) => count(value, 'member', 'members'),

  typeOrganization: 'Organization',
  typeGroup: 'Group',
  typeWorkspace: 'Workspace',
  statusActive: 'Active',
  statusSuspended: 'Suspended',
  statusPending: 'Pending',

  toolbarLabel: 'Resource actions',
  createGroup: 'Create group',
  move: 'Move',
  labels: 'Labels',
  delete: 'Delete',
  refresh: 'Refresh',
  refreshResources: 'Refresh resources',
  hideDetails: 'Hide details',
  showDetails: 'Show details',

  resources: 'Resources',
  clearSelection: 'Clear selection',
  retry: 'Retry',
  emptyTitle: 'No resources yet',
  emptyDescription:
    'Create a workspace, then group workspaces under organizations and groups to share role bindings.',
  searchPlaceholder: 'Search by name, ID, type or label',
  searchLabel: 'Search resources',
  noMatchTitle: 'No matching resources',
  noMatchDescription: (query: string) => `No resource matches “${query}”.`,
  clearSearch: 'Clear search',
  pendingDeletion: 'Resources pending deletion',

  columnName: 'Name',
  columnId: 'ID',
  columnType: 'Type',
  columnLastAccessed: 'Last accessed',
  columnStatus: 'Status',
  columnCharges: 'Charges',
  columnLabels: 'Labels',
  chargesHint: 'Estimated month-to-date charges.',
  chargesHintLabel: 'About charges',
  actions: 'Actions',
  currentWorkspace: 'Current workspace',
  viewDetails: 'View details',
  editLabels: 'Edit labels',
  labelNounOne: 'label',
  labelNounOther: 'labels',

  noResourceSelected: 'No resource selected',
  selectedCount: (value: number) => `${count(value, 'resource', 'resources')} selected`,
  detailsTabs: 'Details',
  permissions: 'Permissions',
  severalSelected: 'Several resources selected',
  selectResource: 'Select a resource',
  selectOneForBindings: 'Select a single resource to see its role bindings.',
  selectOneForLabels: 'Select a single resource to see its labels.',
  selectForDetails: 'Select a resource to see its role bindings and labels.',
  roleBindings: 'Role bindings',
  noLabelsTitle: 'No labels',
  noLabelsDescription: 'This resource has no labels.',

  moveTitle: (name: string) => `Move ${name}`,
  moveManyTitle: (value: number) => `Move ${count(value, 'resource', 'resources')}`,
  moveDescription:
    'Everything inside moves with it. Role bindings inherited from the old parent stop applying; bindings set on the resource itself stay.',
  newParent: 'New parent',
  newParentPlaceholder: 'Choose an organization or group',
  newParentHint: 'A resource cannot move into itself or into anything inside it.',
  newParentRequired: 'Choose where to move the resources.',
  cancel: 'Cancel',
  shortcutGroup: 'Dialog',
  moved: (value: number, target: string) =>
    `${count(value, 'resource', 'resources')} moved to ${target}.`,
  movedDescription: 'Role bindings inherited from the old parent no longer apply.',
  undo: 'Undo',

  labelsTitle: (name: string) => `Labels of ${name}`,
  labelsManyTitle: (value: number) => `Labels of ${count(value, 'resource', 'resources')}`,
  labelsDescription:
    'Labels group resources for search, billing reports and policies. Changes apply to every selected resource.',
  addLabels: 'Add labels',
  removeLabels: 'Remove labels',
  chooseLabels: 'Choose labels',
  saveLabels: 'Save labels',
  labelsUpdated: (value: number) => `Labels updated on ${count(value, 'resource', 'resources')}.`,

  deleteTitle: (name: string) => `Delete ${name}`,
  deleteManyTitle: (value: number) => `Delete ${count(value, 'resource', 'resources')}`,
  deleteDescription:
    'It stays in Resources pending deletion for 30 days, then is removed with its data.',
  deleteInsideDescription: (value: number) =>
    `This also deletes the ${count(value, 'resource', 'resources')} inside. Everything stays in Resources pending deletion for 30 days, then is removed with its data.`,
  deleted: (value: number) => `${count(value, 'resource', 'resources')} scheduled for deletion.`,
  deletedDescription: 'They stay in Resources pending deletion for 30 days.'
}

export type HierarchyCopy = typeof HIERARCHY_COPY
```

## `parts/hierarchy-details.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type {
    AccountHierarchyResource,
    AccountHierarchyRoleBinding
  } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import { typeLabel, types } from '../hierarchy-model'

  export interface HierarchyDetailsProps {
    /** The prefix of the ids the panel labels itself with. */
    uid: string
    /** What the panel heading says. */
    detailsTitle: string
    /** How many resources are selected. */
    selectedCount: number
    /** The single selected resource, or null. */
    focused: AccountHierarchyResource | null
    /** Role bindings of the selected resource. */
    roleBindings: AccountHierarchyRoleBinding[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyDetailsProps>(), {
    labels: () => ({})
  })

  const detailsTab = defineModel<string>('tab', { required: true })

  const emit = defineEmits<{
    'edit-labels': [resource: AccountHierarchyResource]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const openLabels = ([resource]: AccountHierarchyResource[]) => emit('edit-labels', resource)
</script>

<template>
  <aside
    :id="`${uid}-details`"
    :aria-labelledby="`${uid}-details-heading`"
    class="w-full shrink-0 2xl:w-(--container-xs)"
  >
    <Card>
      <template #default>
        <div class="flex flex-col gap-(--spacing-md)">
          <h2
            :id="`${uid}-details-heading`"
            class="text-title-sm text-(--text-default)"
            aria-live="polite"
          >
            {{ detailsTitle }}
          </h2>

          <Tabs v-model="detailsTab">
            <div class="flex w-full flex-col">
              <Tabs.List :aria-label="copy.detailsTabs">
                <Tabs.Trigger
                  value="permissions"
                  :label="copy.permissions"
                />
                <Tabs.Trigger
                  value="labels"
                  :label="copy.labels"
                />
              </Tabs.List>
              <div class="relative isolate w-full">
                <Tabs.Content value="permissions">
                  <EmptyState
                    :heading-level="3"
                    v-if="!focused"
                    size="small"
                    icon="az az-sitemap"
                    :title="selectedCount ? copy.severalSelected : copy.selectResource"
                    :description="selectedCount ? copy.selectOneForBindings : copy.selectForDetails"
                  />
                  <div
                    v-else
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
                      <Tag
                        :label="typeLabel(copy, focused.type)"
                        :icon="types[focused.type].icon"
                        :variant="types[focused.type].variant"
                        :severity="types[focused.type].severity"
                        size="small"
                      />
                      <span class="truncate text-label-md text-(--text-default)">{{
                        focused.name
                      }}</span>
                    </div>
                    <KeyValueList
                      variant="split"
                      :aria-label="copy.roleBindings"
                      class="max-w-(--layout-measure-form)"
                    >
                      <KeyValueList.Item
                        v-for="binding in roleBindings"
                        :key="binding.role"
                        :label="binding.role"
                        >{{ copy.membersCount(binding.members) }}</KeyValueList.Item
                      >
                    </KeyValueList>
                  </div>
                </Tabs.Content>
                <Tabs.Content value="labels">
                  <EmptyState
                    :heading-level="3"
                    v-if="!focused"
                    size="small"
                    icon="az az-tag"
                    :title="selectedCount ? copy.severalSelected : copy.selectResource"
                    :description="selectedCount ? copy.selectOneForLabels : copy.selectForDetails"
                  />
                  <div
                    v-else
                    class="flex flex-col gap-(--spacing-sm)"
                  >
                    <ul
                      v-if="focused.labels?.length"
                      :aria-label="copy.labels"
                      class="m-0 flex list-none flex-wrap gap-(--spacing-xs) p-0"
                    >
                      <li
                        v-for="label in focused.labels"
                        :key="label"
                      >
                        <Tag
                          :label="label"
                          severity="neutral"
                          size="medium"
                        />
                      </li>
                    </ul>
                    <EmptyState
                      :heading-level="3"
                      v-else
                      size="small"
                      icon="az az-tag"
                      :title="copy.noLabelsTitle"
                      :description="copy.noLabelsDescription"
                    />
                    <Button
                      :label="copy.editLabels"
                      icon="az az-tag"
                      variant="outline"
                      size="small"
                      class="self-start"
                      @click="openLabels([focused])"
                    />
                  </div>
                </Tabs.Content>
              </div>
            </div>
          </Tabs>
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
  import { computed, ref } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'

  export interface HierarchyLabelsDialogProps {
    /** The resources whose labels change. */
    labelling: AccountHierarchyResource[]
    /** Every label the account uses. */
    knownLabels: string[]
    /** The labels the resources carry. */
    presentLabels: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyLabelsDialogProps>(), {
    labels: () => ({})
  })

  const labelsOpen = defineModel<boolean>('open', { required: true })
  const addLabels = defineModel<string[]>('add', { required: true })
  const removeLabels = defineModel<string[]>('remove', { required: true })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const confirmLabels = (event: Event) => emit('confirm', event)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.saveLabels,
    group: copy.value.shortcutGroup,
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
              ? copy.labelsTitle(labelling[0].name)
              : copy.labelsManyTitle(labelling.length)
          }}</DialogTitle>
          <DialogDescription>
            {{ copy.labelsDescription }}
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
            <Field.Label>{{ copy.addLabels }}</Field.Label>
            <MultiSelect
              v-model="addLabels"
              :placeholder="copy.chooseLabels"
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
            <Field.Label>{{ copy.removeLabels }}</Field.Label>
            <MultiSelect
              v-model="removeLabels"
              :placeholder="copy.chooseLabels"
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
            :label="copy.cancel"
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
            {{ copy.saveLabels }}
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
  import { computed, ref } from 'vue'

  import type {
    AccountHierarchyResource,
    AccountHierarchyResourceType
  } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import { typeLabel } from '../hierarchy-model'

  export interface HierarchyMoveDialogProps {
    /** The resources being moved. */
    moving: AccountHierarchyResource[]
    /** Where they can go: organizations and groups outside them. */
    destinationOptions: { value: string; label: string; type: AccountHierarchyResourceType }[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyMoveDialogProps>(), {
    labels: () => ({})
  })

  const moveOpen = defineModel<boolean>('open', { required: true })
  const destination = defineModel<string>('destination', { required: true })
  const destinationError = defineModel<string>('error', { required: true })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const confirmMove = (event: Event) => emit('confirm', event)

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.move,
    group: copy.value.shortcutGroup,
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
            moving.length === 1 ? copy.moveTitle(moving[0].name) : copy.moveManyTitle(moving.length)
          }}</DialogTitle>
          <DialogDescription>
            {{ copy.moveDescription }}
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
            <Field.Label>{{ copy.newParent }}</Field.Label>
            <Select
              v-model="destination"
              size="large"
              :placeholder="copy.newParentPlaceholder"
              @update:model-value="destinationError = ''"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in destinationOptions"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }} · {{ typeLabel(copy, option.type) }}</Select.Item
                >
              </Select.Content>
            </Select>
            <Field.Description>{{ copy.newParentHint }}</Field.Description>
            <Field.Error v-if="destinationError">{{ destinationError }}</Field.Error>
          </Field>
        </form>
      </PanelBody>
      <PanelFooter>
        <div class="flex w-full justify-end gap-(--spacing-xs)">
          <Button
            :label="copy.cancel"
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
            {{ copy.move }}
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

## `parts/hierarchy-resources-table.vue`

```ts
<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import Hint from '@aziontech/ui/hint'
  import { type TableColumn } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import TableFooter from '@aziontech/ui/table-footer'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import {
    initials,
    type ResourceNode,
    statusLabel,
    statusSeverity,
    typeLabel,
    types
  } from '../hierarchy-model'

  export interface HierarchyResourcesTableProps {
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** A request is in flight. */
    loading: boolean
    /** The id of the heading that names the table. */
    labelledby: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyResourcesTableProps>(), {
    labels: () => ({})
  })

  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
  }>()

  const onRowAction = (value: DropdownMenuItemValue, row: AccountHierarchyResource) =>
    emit('row-action', value, row)

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const columns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.columnName, principal: true, grow: 3 },
    { accessorKey: 'id', header: copy.value.columnId, minWidth: 128, narrow: false },
    { accessorKey: 'type', header: copy.value.columnType, minWidth: 136 },
    { accessorKey: 'lastAccessed', header: copy.value.columnLastAccessed, minWidth: 120 },
    { accessorKey: 'status', header: copy.value.columnStatus, minWidth: 112 },
    { accessorKey: 'charges', header: copy.value.columnCharges, align: 'end', minWidth: 112 },
    { accessorKey: 'labels', header: copy.value.columnLabels, minWidth: 120 },
    { id: 'actions', type: 'action', hideable: false }
  ])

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
        @row-remove="(_event, row) => onRowAction('delete', row)"
      >
        <template #cell-name="{ row }">
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <Avatar
              v-if="row.type !== 'workspace'"
              :label="initials(row.name)"
              size="small"
              variant="square"
            />
            <i
              v-else
              :class="types[row.type].icon"
              class="shrink-0 text-body-sm text-(--text-muted)"
              aria-hidden="true"
            />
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
            <Tooltip
              v-if="row.id === currentId"
              :content="copy.currentWorkspace"
            >
              <i
                class="az az-check shrink-0 text-body-xs text-(--text-muted)"
                :aria-label="copy.currentWorkspace"
                role="img"
              />
            </Tooltip>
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
          <TableCellCategory
            :label="typeLabel(copy, value)"
            :icon="types[value].icon"
          />
        </template>
        <template #cell-lastAccessed="{ value }">
          <TableCellTime :value="value" />
        </template>
        <template #cell-status="{ value }">
          <TableCellStatus
            :label="statusLabel(copy, value)"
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
            {{ copy.columnCharges }}
            <Hint
              :content="copy.chargesHint"
              :aria-label="copy.chargesHintLabel"
            />
          </span>
        </template>
        <template #cell-labels="{ value }">
          <TableCellTags
            :items="value ?? []"
            icon="az az-tag"
            :noun="{ one: copy.labelNounOne, other: copy.labelNounOther }"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">{{ copy.actions }}</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(_event, value) => onRowAction(value, row)"
          >
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="details"
                :label="copy.viewDetails"
              />
              <DropdownMenu.Item
                value="move"
                :label="copy.move"
              />
              <DropdownMenu.Item
                value="labels"
                :label="copy.editLabels"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="delete"
                :label="copy.delete"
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
              {{ copy.resourcesCount(resourceCount) }}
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
  import Input from '@aziontech/ui/input'
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import type { AccountHierarchyResource } from '../account-hierarchy.vue'
  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'
  import type { ResourceNode } from '../hierarchy-model'
  import HierarchyResourcesTable from './hierarchy-resources-table.vue'

  export interface HierarchyResourcesProps {
    /** The prefix of the ids the section labels itself with. */
    uid: string
    /** Why the resources could not load. */
    error: string
    /** A request is in flight. */
    loading: boolean
    /** How many resources the account holds. */
    itemCount: number
    /** How many resources are selected. */
    selectedCount: number
    /** The search, trimmed and lower-cased. */
    needle: string
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyResourcesProps>(), {
    labels: () => ({})
  })

  const query = defineModel<string>('query', { required: true })
  const tableExpanded = defineModel<string[]>('openKeys', { required: true })
  const selectedKeys = defineModel<string[]>('selectedKeys', { required: true })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
    'row-action': [value: DropdownMenuItemValue, row: AccountHierarchyResource]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))

  const clearSelection = () => {
    selectedKeys.value = []
  }
  const clearQuery = () => {
    query.value = ''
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
        {{ copy.resources }}
      </h2>
      <Button
        v-if="selectedCount"
        :label="copy.clearSelection"
        variant="ghost"
        size="small"
        @click="clearSelection"
      />
    </div>

    <Alert
      v-if="error"
      severity="danger"
    >
      {{ error }}
      <template #actions>
        <Button
          :label="copy.retry"
          variant="secondary"
          size="small"
          @click="emit('retry', $event)"
        />
      </template>
    </Alert>

    <Card
      key="card-1"
      v-else-if="!loading && !itemCount"
      :padded="false"
    >
      <template #default>
        <EmptyState
          :heading-level="3"
          size="medium"
          icon="az az-sitemap"
          :title="copy.emptyTitle"
          :description="copy.emptyDescription"
        >
          <template #actions>
            <Button
              :label="copy.createWorkspace"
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
      <Input
        v-model="query"
        :placeholder="copy.searchPlaceholder"
        :aria-label="copy.searchLabel"
        class="w-full"
      >
        <template #leading>
          <i
            class="az az-search"
            aria-hidden="true"
          />
        </template>
      </Input>

      <Card
        key="card-3"
        v-if="needle && !visibleTree.length"
        :padded="false"
      >
        <template #default>
          <EmptyState
            :heading-level="3"
            size="small"
            icon="az az-search"
            :title="copy.noMatchTitle"
            :description="copy.noMatchDescription(query.trim())"
          >
            <template #actions>
              <Button
                :label="copy.clearSearch"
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
        :labels="labels"
        @row-action="(value, row) => emit('row-action', value, row)"
      />
    </template>

    <Link
      v-if="!error"
      :label="copy.pendingDeletion"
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
  import { computed } from 'vue'

  import { HIERARCHY_COPY, type HierarchyCopy } from '../hierarchy-copy'

  export interface HierarchyToolbarProps {
    /** The prefix of the ids the toolbar points at. */
    uid: string
    /** How many resources are selected. */
    selectedCount: number
    /** A refresh is in flight. */
    refreshing: boolean
    /** The details panel has something to show; false hides its toggle (a failed load). */
    detailsAvailable: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HierarchyCopy>
  }

  const props = withDefaults(defineProps<HierarchyToolbarProps>(), {
    labels: () => ({})
  })

  const detailsOpen = defineModel<boolean>('detailsOpen', { required: true })

  const emit = defineEmits<{
    move: []
    labels: []
    delete: []
    refresh: [event: MouseEvent]
  }>()

  const copy = computed<HierarchyCopy>(() => ({ ...HIERARCHY_COPY, ...props.labels }))
</script>

<template>
  <div
    role="group"
    :aria-label="copy.toolbarLabel"
    class="layout-section-start flex flex-wrap items-center gap-(--spacing-xs)"
  >
    <Button
      :label="copy.createGroup"
      icon="az az-folder"
      variant="outline"
      size="medium"
      href="/account/resources/new-group"
    />
    <span
      class="mx-(--spacing-2xs) h-(--size-5) w-px bg-(--border-muted)"
      aria-hidden="true"
    />
    <Button
      icon="az az-arrow-right-left"
      variant="outline"
      size="medium"
      :disabled="!selectedCount"
      @click="emit('move')"
    >
      <span class="max-sm:sr-only">{{ copy.move }}</span>
    </Button>
    <Button
      icon="az az-tag"
      variant="outline"
      size="medium"
      :disabled="!selectedCount"
      @click="emit('labels')"
    >
      <span class="max-sm:sr-only">{{ copy.labels }}</span>
    </Button>
    <Button
      icon="az az-trash"
      variant="outline"
      size="medium"
      :disabled="!selectedCount"
      @click="emit('delete')"
    >
      <span class="max-sm:sr-only">{{ copy.delete }}</span>
    </Button>
    <div class="ms-auto flex items-center gap-(--spacing-xs)">
      <Tooltip :content="copy.refresh">
        <IconButton
          icon="az az-refresh"
          variant="outline"
          size="medium"
          :loading="refreshing"
          :aria-label="copy.refreshResources"
          @click="emit('refresh', $event)"
        />
      </Tooltip>
      <Button
        v-if="detailsAvailable"
        :label="detailsOpen ? copy.hideDetails : copy.showDetails"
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
