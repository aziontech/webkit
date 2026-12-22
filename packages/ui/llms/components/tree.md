---
title: Tree
description: "A hierarchical list of nodes, each row a name with an optional glyph and one line of detail, where a parent row folds its children open and closed under a chevron."
import: "@aziontech/ui/tree"
structure: monolithic
stability: ga
url: https://design.azion.run/components/tree
md_url: https://design.azion.run/components/tree.md
json_url: https://design.azion.run/components/tree.json
---

# Tree

> A hierarchical list of nodes, each row a name with an optional glyph and one line of detail, where a parent row folds its children open and closed under a chevron. It renders a nested `items` data structure on its own (recursively, through one internal row template) and follows the WAI-ARIA tree pattern, so it fits file and object browsers: the objects of a bucket, the source files of a deployment, the routes of an application. Unlike `sidebar-menu` it navigates data, not the app, and unlike `accordion` its nodes are rows of the same kind at any depth, not panels of free content.

- Import: `import Tree from '@aziontech/ui/tree'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [tree.json](tree.json)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Tree from '@aziontech/ui/tree'

  const expanded = ref(['assets'])
  const items = [
    {
      id: 'assets',
      label: 'assets',
      icon: 'az az-folder',
      children: [
        { id: 'assets/logo.svg', label: 'logo.svg', icon: 'az az-image', description: '4.2 KB' },
        { id: 'assets/hero.webp', label: 'hero.webp', icon: 'az az-image', description: '182 KB' }
      ]
    },
    {
      id: 'src',
      label: 'src',
      icon: 'az az-folder',
      children: [
        { id: 'src/index.js', label: 'index.js', icon: 'az az-file', description: '1.1 KB' }
      ]
    },
    { id: 'azion.config.js', label: 'azion.config.js', icon: 'az az-file', description: '612 B' }
  ]
</script>

<template>
  <Tree
    v-model:open-keys="expanded"
    aria-label="Bucket objects"
    :items="items"
  />
</template>
```

## When to use

- Use Tree for a nested data hierarchy (files, resources) the person expands and selects in, not for app navigation; for the navigation tree of the app use SidebarMenu inside Sidebar.
- Browsing a hierarchy whose depth is not fixed: bucket objects under folders, the source tree of a deployment, functions grouped by application.
- Picking one node out of a hierarchy (`selectable`) to show its detail beside the tree, or several (`selectable="multiple"`) to act on them together (move, delete, download).
- A hierarchy too large to send at once: mark unloaded parents `lazy` and fetch their children when they open.
- A file browser where people rename nodes where they are (`editable`) and open a node with a double-click (`item-double-click`).
- A hierarchy the user expands piece by piece, where showing every level at once would bury the node they are after.

## When not to use

- Navigation between views of the app: use `sidebar-menu` inside `sidebar`.
- Flat records with several attributes each: use `table`.
- A few sections of free content that open and close: use `accordion`.
- A two- or three-level directory of destinations on a marketing page: use `link-directory`.

## Do

- Give every node an `id` that is unique across the whole tree, not only among its siblings; `v-model:open-keys`, `v-model:selected-key` and focus are keyed by it.
- Seed `v-model:open-keys` with the path to the node the user is most likely after (the open folder, the selected file), not with every parent.
- Keep labels short and put secondary detail (size, count, modified date) in `description` so rows scan as names first.
- Use `selectable` only when the selection drives something on the screen (a detail pane, a preview); for a tree whose rows only lead somewhere, listen to `item-click` instead.
- Put per-row controls in the `actions` slot (an `IconButton` that opens a `dropdown`), never inside the `item` slot, so they do not take over the row's activation.
- For children loaded on demand, mark the node `lazy`, listen to `update:openKeys`, set `loading` on the node while the request runs, then patch `children` in (an empty array when it has none) and clear `loading`.
- With `editable`, apply the new label from the `rename` event yourself (the tree does not mutate `items`); offer a `Rename` entry in the row actions that calls the exposed `startRename(id)` so the feature is discoverable beyond F2.
- Use `item-double-click` for a secondary "open" action only; single click and Enter stay `item-click`, so nothing requires a double-click.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `selectedIds` is now `selectedKeys`.
- Event `@item-dblclick` is now `@item-double-click`.
- `expanded` is now `openKeys`.
- `selected` is now `selectedKey`.

## Related

- [table](table.md): the flat, multi-column view of the same records; switch to it when columns matter more than nesting.
- [sidebar-menu](sidebar-menu.md): the hierarchical list for app navigation, with routes and active state instead of selection.
- [accordion](accordion.md): disclosure of free content panels rather than rows of one kind.
- [list-state](list-state.md): renders the tree's loading, failed, empty, no-match and load-more states (`size="medium"`), after the tree element.
- [empty-state](empty-state.md): what `list-state` renders when `items` is empty.
- [skeleton](skeleton.md): the rows the tree renders while `loading` (in the `list-state` `loading` slot).

## API

Props, events and slots, with their types and defaults: [tree/api.md](tree/api.md).

- Props: `items`, `selectable`, `editable`, `loading`, `error`, `moreRows`, `loadingMore`, `size`, `emptyTitle`, `emptyDescription`, `noMatch`, `ariaLabel`, `openKeys`, `selectedKey`, `selectedKeys`
- Events: `item-click`, `item-double-click`, `retry`, `load-more`, `rename`
- Slots: `item`, `actions`, `empty`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open-keys` | `string[]` | `[]` | `update:openKeys` | Ids of the open parents, via `defineModel<string[]>('openKeys', { default: () => [] })`. Uncontrolled when unbound. Ids of leaves or of unknown nodes are ignored. Collapsing a parent removes only its own id: descendants keep theirs, so re-expanding restores the subtree as it was. Always emits a new array. |
| `v-model:selected-keys` | `string[]` | `[]` | `update:selectedKeys` | Ids of the selected nodes while `selectable="multiple"`, via `defineModel<string[]>('selectedKeys', { default: () => [] })`. Ordered by selection (range and select-all in visible order), without duplicates; emits only when the set changes. Disabled nodes are never added. |
| `v-model:selectedKey` | `string` | `''` | `update:selectedKey` | Id of the selected node, via `defineModel<string>('selectedKey', { default: '' })`. Written only while `selectable`; read only while `selectable` (otherwise no node is marked selected). `''` means nothing is selected. Emits only when the id changes. Single selection only; activating the selected node again does not clear it. |

## States

- Visual states: `default`; row `hover`, `focus-visible`, `selected`, `disabled`; parent `expanded` / `collapsed`; `loading` (Skeleton rows); `error` (failed, Try again); `empty` (`EmptyState`); `no-match`; load more.
- List state contract: the list states render through `ListState` (`size="medium"`, `data-testid="<testId>__state"`), placed after the `role="tree"` element, never inside it. It gets `count` = the visible nodes and `filtered` = `noMatch` is non-empty, and announces each state through the page's one live region (the tree has no `aria-live` of its own).
- Precedence: `loading` > Skeleton rows (the `list-state` `loading` slot) and no tree; else `error` > the failed state, below the nodes when there are nodes, alone when there are none; else `items` empty: the no-match state when `noMatch` is set, otherwise the `empty` slot; else the tree, followed by the Load more button while `moreRows` or the loading-more row while `loadingMore`.
- No match: the tree has no search of its own, so the app that filters `items` says so by setting `noMatch`; an empty `items` with `noMatch` empty is no data.
- Load states: `loading` draws Skeleton rows of the row height through `ListState`. Empty (no data) draws the neutral empty state (`emptyTitle` / `emptyDescription`), or the `empty` slot. A failed load (`error` set) is never shown as empty: `ListState` shows the failed state with the `error` message and a Try again button that emits `retry`, below the nodes when there are nodes and alone when there are none. No match: `noMatch` set while `items` is empty shows the no-match state. With no nodes, loading, empty, failed and no match keep one box: the `ListState` is at least 15rem tall (`min-h-60`), the Skeleton rows sit at its top and the other states centre in it. Not enough data: one node is still data, so there is no separate not-enough-data state.
- `data-slot="tree"` on the root.
- `data-loading` on the root mirrors `loading`; `data-empty` on the root when `items` is empty and not loading.
- `data-selectable` on the root while selection is on; `data-multiple` while `selectable="multiple"`; `data-size` on the root mirrors `size` and drives every density utility through the `group/tree` variant.
- A click on a row while Shift, Ctrl or Cmd is held does not start a native text selection (the tree prevents the default of that `mousedown`), so a range or toggle selection never highlights the labels; a plain drag still selects label text for copying, and the rename field and the `actions` region are left alone.
- Lazy loading: a `lazy` node is a parent (chevron, `aria-expanded`) even with no `children`; while it is expanded and `loading`, its group renders one loading row, a Skeleton bar plus visually hidden text reading the locale's `tree.loadingChildren` (`Loading`), spoken once through the page's one live region (`useAnnouncer`) when the row appears, instead of the children, and carries `aria-busy="true"`. The loading row is not a treeitem and is not part of keyboard navigation (`<testId>__loading`).
- Renaming: the label region of the node being renamed is a text field (`<testId>__rename`, `data-slot="tree-rename"`), focused with its text selected; the chevron, glyph slot and `actions` stay. One field at a time.
- `data-state="open|closed"` on each parent row and its chevron (drives the rotation); absent on leaves. The tree is not an overlay, so this is disclosure state only.
- `data-selected` on the selected row (only while `selectable`); `data-disabled` on a disabled row.
- Collapsed children are not rendered (`v-if`), so they cost nothing and are out of the accessibility tree.
- A disabled node can still be focused (arrow keys) and, if it is a parent, expanded and collapsed; it cannot be selected, renamed, or emit `item-click` / `item-double-click`.
- `data-testid`: the root falls back to `tree` (a consumer `data-testid` wins); parts derive from the resolved root id: `<testId>__item` on every treeitem, `<testId>__toggle` on every chevron. Each treeitem also carries `data-item-id="<item.id>"` so a test reaches one node without depending on DOM order.
- Loading renders five Skeleton rows (`variant="rectangle"`, the row height of `size`, descending widths) at top level.

## Accessibility

- Structure (WAI-ARIA tree pattern): the tree is a `<ul role="tree">` named by `ariaLabel` (or `tree.label` when it is empty), inside the root wrapper that carries `data-testid` and `$attrs`. Each node is an `<li role="none">` whose row is the `role="treeitem"`, with `aria-level` (1-based), `aria-setsize` and `aria-posinset` (among its siblings), and `aria-labelledby` pointing at its label region (ids from `useId()`), so the name excludes the children and the actions. A parent carries `aria-expanded="true|false"` and, when expanded, renders its children in a `<ul role="group">` after its row inside its `<li>`, which the treeitem owns through `aria-owns` (the APG navigation treeview structure), so the treeitem's visible text is its own label (WCAG 2.5.3). Leaves carry no `aria-expanded`. A tree of more than 300 nodes renders its visible nodes as one flat list of treeitems instead (no `role="group"`; the indent guides are `role="none"` wrappers inside each row), mounted in chunks as they near the viewport: every rendered treeitem keeps `aria-level`, `aria-setsize` and `aria-posinset`, so a screen reader still hears the full tree, as the WAI-ARIA tree pattern requires when not every node is in the DOM.
- Selection: while `selectable`, every treeitem carries `aria-selected="true|false"`; otherwise none does. With `selectable="multiple"` the tree carries `aria-multiselectable="true"`.
- Disabled: a disabled node carries `aria-disabled="true"`.
- Roving tabindex: exactly one treeitem has `tabindex="0"`, every other `-1`. The tab stop is the selected node when it is visible, else the last focused node when visible, else the first node. When the tab-stop node is hidden by a collapse (from the keyboard or from a `v-model:open-keys` change), the tab stop moves to its nearest visible ancestor. Clicking a row moves the tab stop and focus to it.
- Keyboard map (required, on the focused treeitem):
  - `ArrowDown` / `ArrowUp`: focus the next / previous visible node, without wrapping.
  - `ArrowRight`: on a collapsed parent, expand it (focus stays); on an expanded parent, focus its first child; on a leaf, nothing.
  - `ArrowLeft`: on an expanded parent, collapse it (focus stays); otherwise focus the parent node; on a top-level collapsed parent or leaf, nothing.
  - `Home` / `End`: focus the first / last visible node.
  - `Enter` / `Space`: activate the node: select it when `selectable`, then emit `item-click`; nothing on a disabled node. `Space` does not scroll the page. With `selectable="multiple"`, `Enter` selects only the node and `Space` toggles it in the selection (no `item-click`).
  - `Shift+ArrowDown` / `Shift+ArrowUp` (multiple only): move focus and add the node reached to the selection.
  - `Ctrl+A` / `Cmd+A` (multiple only): select every visible, enabled node.
  - `F2` (`editable` only): open the rename field on the focused node. In the field `Enter` submits, `Escape` cancels and both return focus to the node; IME-safe: `Enter` and `Escape` are ignored while an input method is composing (they pick or dismiss its candidate); leaving the field submits. Tree keys are not handled inside the field.
  - Pointer, multiple only: click selects only the node, `Ctrl`/`Cmd`+click toggles it, `Shift`+click selects the visible range from the last clicked node (adding to the selection with `Ctrl`/`Cmd`).
  - `Tab` / `Shift+Tab`: leave the tree from the tab stop; the tree is one tab stop.
  - Type-ahead: a printable character focuses the next visible node whose label starts with it; characters typed within 500 ms add up to a prefix.
  - `*` (expand siblings) is not part of v1.
  - A disabled parent does not expand or collapse from the keyboard (`ArrowLeft` still moves to its parent), and any key pressed with `Alt`, or an arrow pressed with `Ctrl` or `Meta`, is left to the browser on a row and in its cells (`Alt+ArrowLeft` and `Cmd+ArrowLeft` are Back).
- Row actions (WAI-ARIA treegrid pattern): when the `actions` slot is used, the tree renders as a `<div role="treegrid">` so screen readers reach each row's controls. Each node's row is the focusable `role="row"` (carrying `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded`, `aria-selected`, `aria-disabled`, `aria-labelledby` and the roving `tabindex`); it holds two `role="gridcell"`s: the label cell (chevron, glyph and label, `tabindex="-1"`) and the actions cell. The nesting wrappers (`li`, the children `ul`) are `role="none"`, so rows stay owned by the treegrid while the indent guide and the nested layout stay the same; the lazy loading row is a `role="row"` with `aria-busy`. Every `actions` control is parked at `tabindex="-1"` so the treegrid stays one tab stop, a control that appears after mount included. Keyboard map on top of the tree map:
  - On a row, `ArrowRight` expands a collapsed parent; on an expanded parent or a leaf it moves focus into the row's first cell (the label cell). `ArrowLeft` on a row behaves as in the tree.
  - In a row, `ArrowRight` / `ArrowLeft` move between the label cell and each `actions` control; `ArrowLeft` on the label cell, or `Escape` anywhere in the row, returns focus to the row. `ArrowDown` / `ArrowUp` move to the same cell of the next / previous visible row. `Enter` on the label cell activates the row; `Enter` / `Space` on a control are the control's own, and so is any key the control handles itself (`preventDefault`), such as `ArrowDown` on a menu trigger, which opens the menu.
  - Without the `actions` slot the tree keeps the `tree` / `treeitem` / `group` structure above.
- Chevron: a `<button type="button" tabindex="-1" aria-hidden="true">` that toggles the parent on click (pointer affordance; keyboard expansion is ArrowRight / ArrowLeft on the treeitem). It never receives focus and is not announced.
- Loading: the root carries `aria-busy="true"`; the Skeleton rows are `aria-hidden`, and no `role="tree"` is rendered without treeitems. While `loadingMore` the tree element carries `aria-busy="true"`.
- List states: `ListState` sits after the tree element (its Try again and Load more buttons are not treeitems) and speaks loading, failed, empty, no-match and result counts through `useAnnouncer`; the tree renders no `aria-live` region.
- Glyphs (`item.icon`), the chevron and the indent guide are decorative (`aria-hidden="true"`).
- The rename field is named `Rename <label>` (`tree.renameLabel`); the loading row announces `Loading` once through the page's one live region.
- Double-click is never the only way: `item-double-click` duplicates an action the app also offers through `item-click`, `Enter` or the row actions.
- WAI-ARIA patterns: `tree`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the expand caret mirrors (`rtl:-scale-x-100`) and rotates the other way when open (`rtl:data-[state=open]:-rotate-90`).
- Keyboard: `ArrowRight` expands a node or moves to its first child and `ArrowLeft` collapses it or moves to the parent, swapped under `dir="rtl"` (`logicalArrowKey`).
- User data: node labels are text; file names and IDs in another script keep their own direction.

## Responsive

- The tree fills its container's width; rows keep the height of their `size` (24 / 32 / 40 px) at every width and long labels truncate.
- Row actions stay visible on touch (no hover reveal); on narrow containers prefer a single `IconButton` that opens a `dropdown`.
- Touch: on coarse pointers (`pointer-coarse:`) the rename field's text steps up to 16 px (`text-body-md`), so iOS Safari does not zoom the page while renaming.

## Examples

12 examples: Default, Sizes, Loading, Empty, Error, No match, Load more, Custom item, Selectable, Multi select, Lazy children, Rename. Each one with its summary and code: [tree/examples.md](tree/examples.md).
