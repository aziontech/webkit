# AccountHierarchy (`account/account-hierarchy`)

> The account hierarchy: organizations, groups and workspaces in one `DataTable` with tree rows (`get-sub-rows`, `v-model:open-keys`, a treegrid with the row-focus keyboard map) and row selection. Each level has its own mark: an organization draws the marble `Avatar` in the accent picked at onboarding (`colors`), a group its initials, a workspace the folder glyph; the current workspace carries a Current tag. A `PageHeader` with Create workspace, a `PropertyFilter` over name, ID, type and labels that keeps the ancestors of each match (a `ListState` no-match state with Clear filters when nothing matches), the tree, and an action row with Create group, Refresh and Hide details. A row click or a selection opens an inspector beside the table (the table drops ID, Last accessed and Labels while it is open): for one resource its path, copyable ID, facts (status, last accessed and charges for a workspace; workspaces inside and their charges for an organization or group), labels, and Who has access, the role bindings set on it or inherited from an ancestor, each naming where it is set, with what a move out of its group would remove; for several, the selection; Move, Edit labels and Delete in its footer. Move picks a new parent in a `Drawer` (never the resource itself or anything inside it); Labels adds and removes labels on every selected resource in a `Drawer`; Delete counts what is inside in a `ConfirmDialog` and keeps it in Resources pending deletion for 30 days; each ends in a toast, Move and Delete with Undo. A page body for ConsoleLayout, rendered in its default slot.

- Surface: app
- Source: `blocks/account/account-hierarchy/account-hierarchy.vue` in `@aziontech/ui`
- MCP: `get_block("account/account-hierarchy")`
- Components: [Alert](../../components/alert.md), [Avatar](../../components/avatar.md), [Button](../../components/button.md), [Card](../../components/card.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [DataTable](../../components/data-table.md), `DrawerContent`, `DrawerDescription`, [Drawer](../../components/drawer.md), `DrawerTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Field](../../components/field.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [MultiSelect](../../components/multi-select.md), [PageHeader](../../components/page-header.md), `PanelBody`, `PanelFooter`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), [Table](../../components/table.md), `TableCellActions`, `TableCellCategory`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `TableFooter`, [Tag](../../components/tag.md), [Toast](../../components/toast.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-locale`, `use-shortcuts`, `utils/resource-error`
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

A `PropertyFilter` named `Filter resources` sits above the tree: free text over name, ID, type and labels, and the Name, ID, Type and Label properties, as on every list. A match keeps its ancestors (so a workspace shows under its group and organization) and opens every branch while a filter is on; clearing it restores the branches the person had open. No match shows the no-match state of a medium `ListState` (`No matching resources`) with a secondary Clear filters in the card. Then a flush `Card` holding `DataTable` (tree rows, not paginated: a page of top-level rows would count organizations while every open row shows), with `:get-sub-rows="(row) => row.children"`, `v-model:open-keys` (the first organization and its first group open) and `v-model:selected-keys`. The table turns into a treegrid: chevrons in the Name column, one indent step per level, and `aria-level` and `aria-expanded` on rows. Name: each level has its own mark (`parts/hierarchy-resource-mark.vue`): an organization draws `Avatar pattern="marble"` seeded by its name in the `colors` picked at onboarding, the mark it has everywhere else in the console; a group a square `Avatar` with its initials; a workspace the folder glyph. The current workspace carries a neutral `Current` tag. A row click (or Enter on a row that does not expand) selects that row alone and opens the inspector. ID as `TableCellId` with copy for workspaces. Type as a `TableCellCategory` with the type glyph: a level is a category, so all three read in one neutral colour. Last accessed (`TableCellTime` over a `Date` or an ISO string), Status (`TableCellStatus`: Active, Pending, Suspended), Charges right-aligned in tabular figures with a help tooltip on the header (an empty charge is a muted dash through `data-empty`, never a class ternary), Labels as `TableCellTags` with `+N`, and `TableCellActions` (View details, Move, Edit labels, then Delete on its own). A dash stands in for any empty value. The `TableFooter` counts every resource in the tree, open branches or not (`11 resources`), never the top-level rows alone. Below the card, a `Link` to Resources pending deletion. While the resources fail to load, the danger `Alert` with Retry stands alone: no details panel and no pending-deletion link, since there is nothing to select.

The data stays flat (`parentId`) and the page builds the tree for the table, so a move only changes one field.

### D. Inspector — `Card`, `CopyText`, `KeyValueList`, `StatusIndicator`, `Tag`, `IconButton`, `Button`, `Avatar` (conditional)

An `aside` that opens with the first selection: beside the table from `xl` (sticky at the top of the page body), under it below that. While it is open the table drops ID, Last accessed and Labels, which the inspector shows for the selected resource, so the tree keeps Name, Type, Status and Charges at full width. Close (`Close details`) hides it and keeps the selection; `Show details` brings it back.

- **One resource.** Header: its mark, its name as the heading (a change of selection is announced through the page announcer, `useAnnouncer`; the heading itself is not a live region), `Current` on the current workspace, Close, and its path (`Acme Inc. › Retail and marketplace`). Then its ID as `CopyText` and a split `KeyValueList`: for a workspace Status, Last accessed and Month to date; for an organization or a group the workspaces inside it and their month-to-date charges, summed at any depth; Labels for every level. Then `Who has access`, with `Manage access` to the team permissions page: every role binding set on the resource or on one of its ancestors, with its member count and where it is set (`Inherited from Acme Inc.`, `Set on this workspace`) next to that resource's mark. When the parent is a group that sets bindings, one line says what a move out of it removes (`Moving Checkout out of Retail and marketplace removes Editor access for 5 members.`).
- **Several.** The heading counts them (`2 resources selected`), one sentence says what moves with them, and the list names the first six with their marks, then `and N more`.
- The footer holds Move, Edit labels (`Labels` for several) and Delete, which act on the selection.

### E. Move — `Drawer`, `DrawerContent`, `DrawerTitle`, `DrawerDescription`, `PanelHeader`, `PanelBody`, `PanelFooter`, `Field`, `Select` (required)

A medium end `Drawer`: moving a resource edits it, and an edit always happens in a drawer, never in a dialog. Title `Move <name>` or `Move 3 resources`. The description says that everything inside moves too and that inherited bindings stop applying. One `Select` of organizations and groups, excluding the moving resources and everything inside them. Move without a choice shows `Choose where to move the resources.` under the field. The new parent opens after the move.

### F. Labels — `Drawer`, `Field`, `MultiSelect` (required)

The same drawer frame as Move.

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
| `labels`       | `AccountHierarchyLabels`             | Copy that replaces the English defaults of `hierarchy-copy.ts`, key by key.                                                                                                                                                          |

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
- The drawers and the delete dialog trap focus and return it to the button that opened them.
- `⌘ Enter` (`Ctrl Enter` off Apple) submits the Move and Labels drawers, the same as Move and Save labels; Save labels takes it only once a label is chosen. Both buttons carry `aria-keyshortcuts` and a `Kbd` keycap.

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
- `view/view-file-browser`: moving objects between folders with the same Move pattern.

## Variants

- `Default` — primary (the files below)
- `Selected` — One workspace selected: the inspector beside the table shows its path, ID, facts, labels and the role bindings that reach it, each with where it is set, and Move, Edit labels and Delete.
- `Empty` — No resource yet: a flush EmptyState with Create workspace replaces the table; the toolbar keeps Create group and Refresh.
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
- `blocks/account/account-hierarchy/parts/hierarchy-labels-drawer.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-move-drawer.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resource-mark.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resources-table.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-resources.vue`
- `blocks/account/account-hierarchy/parts/hierarchy-toolbar.vue`
- `blocks/account/account-hierarchy/composables/use-hierarchy-filter.ts`
- `blocks/account/account-hierarchy/composables/use-hierarchy-inspector.ts`
