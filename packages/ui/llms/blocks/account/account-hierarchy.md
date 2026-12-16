# AccountHierarchy (`account/account-hierarchy`)

> The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection. A `PageHeader` with Create workspace, a search `Input` over name, ID, type and labels that keeps the ancestors of each match (a `ListState` no-match state with Clear search when nothing matches), the paginated tree, an action row with Create group, the bulk Move, Labels and Delete that act on the selection, Refresh and Hide details, and a details panel with Permissions (role bindings of the one selected resource as `KeyValueList`) and Labels tabs. Move picks a new parent in a `Dialog` (never the resource itself or anything inside it); Labels adds and removes labels on every selected resource; Delete counts what is inside in a `ConfirmDialog` and keeps it in Resources pending deletion for 30 days; each ends in a toast, Move and Delete with Undo. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-hierarchy/account-hierarchy.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-hierarchy")`
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [Select](../../components/select.md), [Table](../../components/table.md), `TableCellActions`, `TableCellCategory`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `TableFooter`, [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-locale`, `use-shortcuts`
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

A search `Input` named `Search resources` over name, ID, type and labels sits above the tree. A match keeps its ancestors (so a workspace shows under its group and organization) and opens every branch while the search is on; clearing it restores the branches the person had open. No match shows a medium `ListState` (`No matching resources`) with Clear search in the card. Then a flush `Card` holding `DataTable` (tree rows, not paginated: a page of top-level rows would count organizations while every open row shows), with `:get-sub-rows="(row) => row.children"`, `v-model:open-keys` (the first organization and its first group open) and `v-model:selected-keys`. The table turns into a treegrid: chevrons in the Name column, one indent step per level, and `aria-level` and `aria-expanded` on rows. Name: a square `Avatar` for organizations and groups, the type glyph for workspaces, and a check for the current workspace. ID as `TableCellId` with copy for workspaces. Type as a `TableCellCategory` with the type glyph: a level is a category, so all three read in one neutral colour. Last accessed (`TableCellTime` over a `Date` or an ISO string), Status (`TableCellStatus`: Active, Pending, Suspended), Charges right-aligned in tabular figures with a help tooltip on the header (an empty charge is a muted dash through `data-empty`, never a class ternary), Labels as `TableCellTags` with `+N`, and `TableCellActions` (View details, Move, Edit labels, then Delete on its own). A dash stands in for any empty value. The `TableFooter` counts every resource in the tree, open branches or not (`11 resources`), never the top-level rows alone. Below the card, a `Link` to Resources pending deletion. While the resources fail to load, the danger `Alert` with Retry stands alone: no details panel and no pending-deletion link, since there is nothing to select.

The data stays flat (`parentId`) and the page builds the tree for the table, so a move only changes one field.

### D. Details panel — `Card`, `Tabs`, `KeyValueList`, `EmptyState`, `Tag` (required)

An `aside` beside the table from `2xl` and under it below that: next to the panel, the nine columns of the tree do not fit under 1536 px. Its heading says what is selected (`No resource selected`, `1 resource selected`, `3 resources selected`), and a change of it is announced through the page announcer. Tabs: Permissions lists the role bindings of the one selected resource as split `KeyValueList` (role, member count); Labels shows its labels and an Edit labels button, or a small `No labels` `EmptyState`. With none or several selected, a small `EmptyState` (`Select a resource`, `Several resources selected`) says what to do.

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
- A change of selection announces the details heading through the page announcer (`useAnnouncer`); the heading itself is not a live region.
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

- `Default` — primary (the files below)
- `Selected` — One workspace selected: the bulk actions are enabled, Clear selection shows, and the details panel lists its role bindings and labels.
- `Empty` — No resource yet: a flush EmptyState with Create workspace replaces the table; the toolbar stays with the bulk actions disabled.
- `Loading` — The first load: the table's loading rows under its headers.
- `Error` — The hierarchy did not load: a danger Alert with Retry replaces the table; Retry loads it.

Each variant is the same screen in another state: `get_block("account/account-hierarchy", { variant })`, or the file under `blocks/account/account-hierarchy/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add account/account-hierarchy`.

- `blocks/account/account-hierarchy/account-hierarchy.vue` (`Default`)
- `blocks/account/account-hierarchy/sample.ts`
- `blocks/account/account-hierarchy/hierarchy-model.ts`
- `blocks/account/account-hierarchy/hierarchy-copy.ts`
- `blocks/account/account-hierarchy/parts/hierarchy-details.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-labels-dialog.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-move-dialog.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resources-table.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resources.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-toolbar.vue`
