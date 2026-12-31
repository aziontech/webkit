# AccountHierarchy (`account/account-hierarchy`)

> Every organization, group and workspace of an account in one tree table, with an inspector beside it that says who reaches the selected resource and moves, labels or deletes it. Use it to reorganize an account and check inherited access; for the people themselves use `account/account-users`.

- Surface: app
- Source: `blocks/account/account-hierarchy/account-hierarchy.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-hierarchy")`
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [ResourceActions](../../components/resource-actions.md), [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), [Table](../../components/table.md), `TableCellCategory`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `TableFooter`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-locale`, `use-shortcuts`, `utils/resource-error`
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

- A. Page heading — `PageHeader`, `Button` (required)
- B. Toolbar — `Button`, `Tooltip`, `IconButton` (required)
- C. Resource tree — `PropertyFilter`, `Card`, `DataTable`, `ResourceActions`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `Avatar`, `Tag`, `Link` (required)
- D. Inspector — `Card`, `CopyText`, `KeyValueList`, `StatusIndicator`, `Tag`, `IconButton`, `Button`, `Avatar` (conditional)
- E. Move — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Select` (required)
- F. Labels — `Drawer`, `Field`, `MultiSelect` (required)
- G. Delete — `ConfirmDialog` (required)
- H. Empty and failure — `EmptyState`, `Alert` (conditional)
- Outcomes — through `toast`

What each part takes: [account-hierarchy/api.md](account-hierarchy/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing. An organization's `colors` are the three theme colours of the mark picked at onboarding (`['var(--primary)', 'var(--primary)', 'var(--warning)']` for orange); leave them out and the `Avatar` default palette draws it. `AccountHierarchyResource`, `AccountHierarchyRoleBinding` and `AccountHierarchyProps` are exported from `account-hierarchy.vue`, and `sample.ts` holds the hierarchy the preview passes. The page never imports it: with no `resources` it shows its empty state. `sample-requests.ts` answers the events in the preview the way your app does.

| Prop | Type | What it does |
| --- | --- | --- |
| `resources` | `AccountHierarchyResource[]` | Every organization, group and workspace, flat; the tree is built from `parentId`. Pass `[]` for an account with none. |
| `currentId` | `string` | The workspace the person is in, marked with a Current tag. |
| `roleBindings` | `AccountHierarchyRoleBinding[]` | Role bindings, each with the `sourceId` of the resource it is set on; the inspector lists the ones that reach the selected resource and names where each is set. A binding without `sourceId` counts as set on the selection. |
| `selectedKeys` | `string[]` (`v-model:selected-keys`) | The ids of the selected rows; load the role bindings of that resource and its ancestors when it holds one id. |
| `loading` | `boolean` | A request is in flight. With no resources it is the first load (loading rows); with resources a refresh. |
| `error` | `ResourceErrorInput` | Why the load failed, shown in the danger `Alert` with Try again. A typed `ResourceError` with 401 or 403 shows a lock `EmptyState` (no Try again), 404 or 410 a not-found one (`resourceErrorKind` of `@aziontech/ui/utils/resource-error`). |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `labels` | `AccountHierarchyLabels` | Copy that replaces the English defaults of `hierarchy-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `move` | `(event, { resources, destination })` | Move was confirmed; the rows already sit under the new parent. A resource selected with its parent is not listed: it moves inside it. |
| `labels` | `(event, { resources, add, remove })` | Save labels was confirmed; the rows already show the new labels. |
| `delete` | `(event, resources)` | Delete was confirmed; `resources` holds everything to remove, what is inside included. The rows stay until your page removes them. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import {
    currentWorkspaceId,
    deleteResources,
    moveResources,
    useResources,
    useRoleBindings
  } from '@/api'
  import AccountHierarchy, { type AccountHierarchyResource } from './account-hierarchy.vue'

  const { data, pending, error, refresh } = useResources()
  const selectedKeys = ref<string[]>([])
  const { data: bindings } = useRoleBindings(selectedKeys)
  const loadError = 'The resources could not be loaded. Nothing was changed; try again.'
  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (_event: Event, resources: AccountHierarchyResource[]) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await deleteResources(resources)
      await refresh()
    } catch {
      deleteError.value = 'Could not delete the resources. Try again.'
    }
    deleting.value = false
  }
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
    @move="(_event, { resources, destination }) => moveResources(resources, destination)"
    :deleting="deleting"
    :delete-error="deleteError"
    @delete="onDelete"
  />
</template>
```

Then delete `sample.ts` and `sample-requests.ts`; the page imports neither.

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
- A change of selection announces the inspector heading through the page announcer (`useAnnouncer`). Its role bindings are a list named `Role bindings`, and each says where it is set in words, never by its mark alone.
- The drawers and the delete dialog trap focus and return it to the button that opened them. Close details moves focus to Show details in the toolbar.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move and Labels drawers, the same as Move and Save labels; Save labels takes it only once a label is chosen. Both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

## States

- Default: two organizations, three groups and six workspaces (`resources`); the first organization and its first group open, nothing selected, and every action wired.
- Selected: one workspace selected (`selectedKeys`); the inspector beside the table with its role bindings and where each is set.
- Empty: no resource (`resources` is `[]`); an empty state with Create workspace.
- Loading: the first load (`loading` with no `resources`); the table's loading rows.
- Error: the hierarchy did not load (`error` is set); a danger Alert with the message and Try again.

## Related

- `account/account-team-permissions`: what a role binding grants.
- `account/account-users`: who the members of a binding are.
- `view/view-table`: the flat list page this one extends with tree rows.
- `view/view-file-browser`: moving objects between folders with the same Move pattern.

## Variants

- `Default` — primary (the files below)
- `Selected` — Use to open on one workspace: the inspector shows its path, ID, facts, labels and the role bindings that reach it, each with where it is set.
- `Empty` — Use for an account with no resource yet: an empty state with Create workspace replaces the table; Create group and Refresh stay.
- `Loading` — Use on the first load: loading rows under the table headers.
- `Error` — Use when the hierarchy did not load: a danger alert with the reason and Try again replaces the table; a 403 or a 404 shows its own state instead.

Each variant is the same screen in another state: `get_block("account/account-hierarchy", { variant })`, or the file under `blocks/account/account-hierarchy/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add account/account-hierarchy`, or read every file on [account-hierarchy/code.md](account-hierarchy/code.md).

- `blocks/account/account-hierarchy/account-hierarchy.vue` (`Default`)
- `blocks/account/account-hierarchy/sample.ts`
- `blocks/account/account-hierarchy/sample-requests.ts`
- `blocks/account/account-hierarchy/hierarchy-model.ts`
- `blocks/account/account-hierarchy/hierarchy-copy.ts`
- `blocks/account/account-hierarchy/parts/hierarchy-details.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-labels-drawer.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-move-drawer.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resource-mark.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resources-table.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resources.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-toolbar.vue`
- `blocks/account/account-hierarchy/composables/use-hierarchy-filter.ts`
- `blocks/account/account-hierarchy/composables/use-hierarchy-inspector.ts`
