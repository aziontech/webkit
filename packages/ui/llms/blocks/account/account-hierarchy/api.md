# AccountHierarchy API (`account/account-hierarchy`)

> The sections of [AccountHierarchy](../account-hierarchy.md) this page holds in full: Building blocks.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

Title `Manage resources` and one sentence on what the hierarchy decides. The page's primary, `Create workspace` at `size="medium"`, sits in the heading's actions as on every sibling list page. Refresh and the details toggle stay at the end of the toolbar, so the heading holds one action that stretches cleanly on phones.

### B. Toolbar — `Button`, `Tooltip`, `IconButton` (required)

A `role="group"` row named `Resource actions`: Create group (outlined). At the end, Refresh (spins while the table reloads) and, while something is selected, a ghost `Hide details` / `Show details` that toggles the inspector (`aria-expanded`, `aria-controls`). Move, Labels and Delete live in the inspector, so the row never shows actions disabled for want of a selection. The row wraps on narrow screens.

### C. Resource tree — `PropertyFilter`, `Card`, `DataTable`, `TableCellActions`, `TableCellId`, `TableCellStatus`, `TableCellTags`, `TableCellTime`, `Avatar`, `Tag`, `DropdownMenu`, `Link` (required)

A `PropertyFilter` named `Filter resources` sits above the tree: free text over name, ID, type and labels, and the Name, ID, Type and Label properties, as on every list. A match keeps its ancestors (so a workspace shows under its group and organization) and opens every branch while a filter is on; clearing it restores the branches the person had open. No match shows the no-match state of a medium `ListState` (`No matching resources`) with a secondary Clear filters in the card. Then a flush `Card` holding `DataTable` (tree rows, not paginated: a page of top-level rows would count organizations while every open row shows), with `:get-sub-rows="(row) => row.children"`, `v-model:open-keys` (the first organization and its first group open) and `v-model:selected-keys`. The table turns into a treegrid: chevrons in the Name column, one indent step per level, and `aria-level` and `aria-expanded` on rows. Name: each level has its own mark (`parts/hierarchy-resource-mark.vue`): an organization draws `Avatar pattern="marble"` seeded by its name in the `colors` picked at onboarding, the mark it has everywhere else in the console; a group a square `Avatar` with its initials; a workspace the folder glyph. The current workspace carries a neutral `Current` tag. A row click (or Enter on a row that does not expand) selects that row alone and opens the inspector. ID as `TableCellId` with copy for workspaces. Type as a `TableCellCategory` with the type glyph: a level is a category, so all three read in one neutral colour. Last accessed (`TableCellTime` over a `Date` or an ISO string), Status (`TableCellStatus`: Active, Pending, Suspended), Charges right-aligned in tabular figures with a help tooltip on the header (an empty charge is a muted dash through `data-empty`, never a class ternary), Labels as `TableCellTags` with `+N`, and `TableCellActions` (View details, Move, Edit labels, then Delete on its own). A dash stands in for any empty value. The `TableFooter` counts every resource in the tree, open branches or not (`11 resources`), never the top-level rows alone. Below the card, a `Link` to Resources pending deletion. While the resources fail to load, the danger `Alert` with Try again stands alone: no details panel and no pending-deletion link, since there is nothing to select.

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

Title `Delete <name>` or `Delete 3 resources`. The description counts what is inside the selection and says it stays recoverable for 30 days. Confirming emits `delete` with everything removed. The rows stay until your page takes them out of `resources`: the dialog stays open while `deleting` is set, closes and clears the selection when `deleting` ends with no `deleteError` or the resources leave the data, and shows `deleteError` in a danger `Alert` so the person can try again.

### H. Empty and failure — `EmptyState`, `Alert` (conditional)

No resource: a flush `EmptyState` with Create workspace replaces the table. Load failure: a danger `Alert` with Try again takes the table's place; the heading and toolbar stay.

### Outcomes — through `toast`

A move and a label change show at once; a delete waits for your page. The block only emits: your page toasts once each request resolves, so nothing claims success before the server does. Give Move and Delete an Undo that passes the earlier `resources` back. Hierarchy changes are not deploys, so no toast offers Edit or Redeploy. This page body only calls `toast` from `@aziontech/ui/toast`; the app mounts the one toast region (`ToastPlugin`, or one `Toaster` at its root, as `shell/shell-console` does), so the page never renders a `Toaster`.
