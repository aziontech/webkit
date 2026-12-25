---
name: tree
category: data
structure: monolithic
status: implemented
checksum: 23308d7c9b782feab1e5cfc194eafbac4079e7a2dae8ae7766b6c0ee7291c769
spec_version: 18
template: 2
created: 2026-11-10
last_updated: 2026-12-22
---

# Tree — Component Spec

## Purpose

A hierarchical list of nodes, each row a name with an optional glyph and one line of detail, where a parent row folds its children open and closed under a chevron. It renders a nested `items` data structure on its own (recursively, through one internal row template) and follows the WAI-ARIA tree pattern, so it fits file and object browsers: the objects of a bucket, the source files of a deployment, the routes of an application. Unlike `sidebar-menu` it navigates data, not the app, and unlike `accordion` its nodes are rows of the same kind at any depth, not panels of free content.

## When to use

- Use Tree for a nested data hierarchy (files, resources) the person expands and selects in, not for app navigation; for the navigation tree of the app use SidebarMenu inside Sidebar.
- Browsing a hierarchy whose depth is not fixed: bucket objects under folders, the source tree of a deployment, functions grouped by application.
- Picking one node out of a hierarchy (`selectable`) to show its detail beside the tree, or several (`selectable="multiple"`) to act on them together (move, delete, download).
- A hierarchy too large to send at once: mark unloaded parents `lazy` and fetch their children when they open.
- A file browser where people rename nodes where they are (`editable`) and open a node with a double-click (`item-double-click`).
- A hierarchy the user expands piece by piece, where showing every level at once would bury the node they are after.

## When NOT to use

- Navigation between views of the app: use `sidebar-menu` inside `sidebar`.
- Flat records with several attributes each: use `table`.
- A few sections of free content that open and close: use `accordion`.
- A two- or three-level directory of destinations on a marketing page: use `link-directory`.

## Related

- `table`: the flat, multi-column view of the same records; switch to it when columns matter more than nesting.
- `sidebar-menu`: the hierarchical list for app navigation, with routes and active state instead of selection.
- `accordion`: disclosure of free content panels rather than rows of one kind.
- `list-state`: renders the tree's loading, failed, empty, no-match and load-more states (`size="medium"`), after the tree element.
- `empty-state`: what `list-state` renders when `items` is empty.
- `skeleton`: the rows the tree renders while `loading` (in the `list-state` `loading` slot).

## Best practices

- Give every node an `id` that is unique across the whole tree, not only among its siblings; `v-model:open-keys`, `v-model:selected-key` and focus are keyed by it.
- Seed `v-model:open-keys` with the path to the node the user is most likely after (the open folder, the selected file), not with every parent.
- Keep labels short and put secondary detail (size, count, modified date) in `description` so rows scan as names first.
- Use `selectable` only when the selection drives something on the screen (a detail pane, a preview); for a tree whose rows only lead somewhere, listen to `item-click` instead.
- Put per-row controls in the `actions` slot (an `IconButton` that opens a `dropdown`), never inside the `item` slot, so they do not take over the row's activation.
- For children loaded on demand, mark the node `lazy`, listen to `update:openKeys`, set `loading` on the node while the request runs, then patch `children` in (an empty array when it has none) and clear `loading`.
- With `editable`, apply the new label from the `rename` event yourself (the tree does not mutate `items`); offer a `Rename` entry in the row actions that calls the exposed `startRename(id)` so the feature is discoverable beyond F2.
- Use `item-double-click` for a secondary "open" action only; single click and Enter stay `item-click`, so nothing requires a double-click.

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

## Props

| Prop               | Type                        | Default    | Required | JSDoc                                                                                                                                                                                           |
| ------------------ | --------------------------- | ---------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`            | `TreeItem[]`                | `[]`       | false    | Nodes to render; each is `{ id: string; label: string; icon?: string; description?: string; disabled?: boolean; children?: TreeItem[] }`. A node with a non-empty `children` array is a parent. |
| `selectable`       | `boolean \| TreeSelectable` | `false`    | false    | Enables selection: `true` or `'single'` writes one id to `v-model:selected-key`; `'multiple'` writes ids to `v-model:selected-keys`. Every treeitem then carries `aria-selected`.               |
| `editable`         | `boolean`                   | `false`    | false    | Lets the user rename a node in place with F2, or through the exposed `startRename(id)`; the result arrives as the `rename` event.                                                               |
| `loading`          | `boolean`                   | `false`    | false    | Renders Skeleton rows in place of the tree and sets `aria-busy`.                                                                                                                                |
| `error`            | `string`                    | `''`       | false    | Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`; below the nodes when the tree has nodes, in place of the tree when it has none.          |
| `moreRows`         | `boolean`                   | `false`    | false    | More top-level nodes exist after the last one: a Load more button after the tree emits `load-more`. Lazy children of a node stay on `TreeItem.lazy`.                                            |
| `loadingMore`      | `boolean`                   | `false`    | false    | The next top-level nodes are loading: a loading-more row replaces the Load more button, and the tree carries `aria-busy`.                                                                       |
| `size`             | `TreeSize`                  | `'medium'` | false    | Row density: `small` is 24px rows, `medium` 32px, `large` 40px. Height, padding, type, glyph size and indentation step together (see Tokens).                                                   |
| `emptyTitle`       | `string`                    | `''`       | false    | Title of the default empty state shown when `items` is empty. Empty uses the locale catalog (`No items`).                                                                                       |
| `emptyDescription` | `string`                    | `''`       | false    | Supporting line under the empty title.                                                                                                                                                          |
| `noMatch`          | `string`                    | `''`       | false    | Text shown when the app's filter leaves no nodes. Non-empty while `items` is empty shows the no-match state instead of the empty state, so set it only while a filter is applied.               |
| `ariaLabel`        | `string`                    | `''`       | false    | Accessible name of the tree. Empty uses the locale catalog (`tree.label`, `Tree`), so the `tree` role always has a name.                                                                        |

Exported types (declared in `tree.vue` with `export type`): `TreeItem` = `{ id: string; label: string; icon?: string; description?: string; disabled?: boolean; children?: TreeItem[]; lazy?: boolean; loading?: boolean }`, `lazy` makes a node a parent before its `children` exist, `loading` renders a loading row in place of the children while the node is expanded; `TreeSelectable` = `'single' | 'multiple'`; `TreeSize` = `'small' | 'medium' | 'large'`; `TreeRenamePayload` = `{ item: TreeItem; label: string }`. `icon` is an icon class string (`az az-folder`, `az az-…`), the same convention `empty-state` uses.

## v-model

| Model                   | Type       | Default | Emits                 | Notes                                                                                                                                                                                                                                                                                                                                  |
| ----------------------- | ---------- | ------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open-keys`     | `string[]` | `[]`    | `update:openKeys`     | Ids of the open parents, via `defineModel<string[]>('openKeys', { default: () => [] })`. Uncontrolled when unbound. Ids of leaves or of unknown nodes are ignored. Collapsing a parent removes only its own id: descendants keep theirs, so re-expanding restores the subtree as it was. Always emits a new array.                     |
| `v-model:selected-keys` | `string[]` | `[]`    | `update:selectedKeys` | Ids of the selected nodes while `selectable="multiple"`, via `defineModel<string[]>('selectedKeys', { default: () => [] })`. Ordered by selection (range and select-all in visible order), without duplicates; emits only when the set changes. Disabled nodes are never added.                                                        |
| `v-model:selectedKey`   | `string`   | `''`    | `update:selectedKey`  | Id of the selected node, via `defineModel<string>('selectedKey', { default: '' })`. Written only while `selectable`; read only while `selectable` (otherwise no node is marked selected). `''` means nothing is selected. Emits only when the id changes. Single selection only; activating the selected node again does not clear it. |

## Events

| Event               | Payload                                                            | Notes                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item-click`        | `(event: MouseEvent \| KeyboardEvent, item: TreeItem)`             | A node activated: click on its row, or Enter / Space on the focused node. `item` is the consumer's own node object. Fires after `update:selectedKey` when `selectable`. Not fired for a `disabled` node, nor for a click on the chevron, inside the `actions` region or in the rename field. With `selectable="multiple"`, Space toggles selection without firing it. |
| `item-double-click` | `(event: MouseEvent, item: TreeItem)`                              | A row was double-clicked, to open or preview the node. Not fired for a `disabled` node, the chevron, the `actions` region or the rename field. The two clicks before it still fire `item-click`.                                                                                                                                                                      |
| `retry`             | `(event: MouseEvent)`                                              | Try again was pressed in the failed state (`error`); the app repeats the request that failed.                                                                                                                                                                                                                                                                         |
| `load-more`         | `(event: MouseEvent)`                                              | Load more was pressed after the tree (`moreRows`); the app fetches the next top-level nodes and appends them to `items`. Not fired while `loadingMore`.                                                                                                                                                                                                               |
| `rename`            | `(event: KeyboardEvent \| FocusEvent, payload: TreeRenamePayload)` | An in-place rename was submitted (Enter, or the field losing focus) with a trimmed label that is non-empty and differs from `item.label`. `payload.item` is the consumer's node. Escape, an empty label or an unchanged one closes the field without emitting.                                                                                                        |

## Slots

| Slot      | Scope                                                  | Notes                                                                                                                                                                                                                                                                                                                |
| --------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item`    | `{ item: TreeItem; level: number; expanded: boolean }` | Replaces the label region of every row (glyph + label + description). The fallback inside the slot renders `item.icon`, `item.label` and `item.description`. `level` is 1 for top-level nodes; `expanded` is false for leaves. The chevron, indentation, row states and the `actions` region stay owned by the tree. |
| `actions` | `{ item: TreeItem; level: number }`                    | Trailing per-row controls, end-aligned in the row (e.g. an `IconButton` that opens a `dropdown`). Clicks and keys inside it do not activate the row nor move tree focus. No fallback; when unused, the region is not rendered.                                                                                       |
| `empty`   | —                                                      | Replaces the default empty state (not the no-match state). The fallback is `list-state`'s `EmptyState` titled by `emptyTitle` with `emptyDescription`.                                                                                                                                                               |

## Exposed

| Method            | Notes                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `startRename(id)` | Opens the rename field on the node with this id when `editable` and the node is not disabled; for a `Rename` entry in the row actions. Needs no visible node. |

## States

- Visual states: `default`; row `hover`, `focus-visible`, `selected`, `disabled`; parent `expanded` / `collapsed`; `loading` (Skeleton rows); `error` (failed, Try again); `empty` (`EmptyState`); `no-match`; load more.
- List state contract (CODE_QUALITY § 3.7): the list states render through `ListState` (`size="medium"`, `data-testid="<testId>__state"`), placed after the `role="tree"` element, never inside it. It gets `count` = the visible nodes and `filtered` = `noMatch` is non-empty, and announces each state through the page's one live region (the tree has no `aria-live` of its own).
- Precedence: `loading` > Skeleton rows (the `list-state` `loading` slot) and no tree; else `error` > the failed state, below the nodes when there are nodes, alone when there are none; else `items` empty: the no-match state when `noMatch` is set, otherwise the `empty` slot; else the tree, followed by the Load more button while `moreRows` or the loading-more row while `loadingMore`.
- No match: the tree has no search of its own, so the app that filters `items` says so by setting `noMatch`; an empty `items` with `noMatch` empty is no data.
- Load states (decisions R1-L7-3 and R1-PICKERS, roadmap 1.11): `loading` draws Skeleton rows of the row height through `ListState`. Empty (no data) draws the neutral empty state (`emptyTitle` / `emptyDescription`), or the `empty` slot. A failed load (`error` set) is never shown as empty: `ListState` shows the failed state with the `error` message and a Try again button that emits `retry`, below the nodes when there are nodes and alone when there are none. No match: `noMatch` set while `items` is empty shows the no-match state. With no nodes, loading, empty, failed and no match keep one box: the `ListState` is at least 15rem tall (`min-h-60`), the Skeleton rows sit at its top and the other states centre in it (R2-E3-1). Not enough data: one node is still data, so there is no separate not-enough-data state.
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

## Motion & Animations

| Trigger                            | Animation / Transition                                                                                                       | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------- |
| parent expand / collapse (chevron) | `transition-transform duration-fast-02 ease-productive-entrance` + `data-[state=open]:rotate-90` on the chevron glyph        | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none`        |
| row hover                          | ghost layer `before:transition-opacity before:duration-fast-02 before:ease-productive-entrance` + `hover:before:opacity-100` | `fast-02` · `productive-entrance`                      | `motion-reduce:before:transition-none` |
| row selected change                | `transition-colors duration-fast-02 ease-productive-entrance`                                                                | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none`        |

The chevron transition names `rotate`, not `transform`: Tailwind v4 compiles `rotate-90` to the standalone `rotate` property (see `contributing/rules/styling.md` § Transitioning a transform). The children group appears and disappears instantly; no height reveal in v1 (see Open questions). The loading shimmer belongs to the composed `Skeleton`, which already suppresses it under reduced motion; Tree adds no animation for it.

## Tokens

| Region                                            | Token (TOKENS.md)                                                                                                                                   |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| label                                             | `.text-label-md` (`large`: `.text-label-lg`), `var(--text-default)`                                                                                 |
| description                                       | `.text-label-sm` (`large`: `.text-label-md`), `var(--text-muted)`                                                                                   |
| glyph (item icon) and chevron                     | `var(--text-muted)`; sized by the row's type class (`small`: `.text-label-md`, 14px; `medium` and `large`: `.text-label-lg`, 16px)                  |
| disabled label, description, glyph                | `var(--text-disabled)`                                                                                                                              |
| row hover (ghost layer)                           | `var(--bg-hover)`                                                                                                                                   |
| row active (ghost layer)                          | `var(--bg-active)`                                                                                                                                  |
| row selected                                      | `var(--bg-selected)`                                                                                                                                |
| row shape                                         | `var(--shape-control)`                                                                                                                              |
| row padding-x                                     | `small` `var(--spacing-2xs)`, `medium` `var(--spacing-xs)`, `large` `var(--spacing-sm)`                                                             |
| gap between chevron / glyph / label               | `small` `var(--spacing-2xs)`, `medium` and `large` `var(--spacing-xs)`                                                                              |
| gap between label and description                 | `var(--spacing-2xs)`                                                                                                                                |
| indentation per level (nested group margin-start) | row padding-x plus half the 1rem chevron box: `small` `var(--spacing-sm)`, `medium` `var(--spacing-md)`, `large` `calc(var(--spacing-sm) + 0.5rem)` |
| indent guide line (nested group border-start)     | `var(--border-muted)`                                                                                                                               |
| focus indicator                                   | 1px `var(--ring-color)` border drawn inside the row (`after:` layer), no offset                                                                     |

Sizes:

| `size`   | Row height | Label            | Description      | Glyph and chevron | Padding-x / gap         | Indent step                    |
| -------- | ---------- | ---------------- | ---------------- | ----------------- | ----------------------- | ------------------------------ |
| `small`  | 24px       | `.text-label-md` | `.text-label-sm` | 14px              | `--spacing-2xs` / `2xs` | `--spacing-sm` (12px)          |
| `medium` | 32px       | `.text-label-md` | `.text-label-sm` | 16px              | `--spacing-xs` / `xs`   | `--spacing-md` (16px)          |
| `large`  | 40px       | `.text-label-lg` | `.text-label-md` | 16px              | `--spacing-sm` / `xs`   | `--spacing-sm` + 0.5rem (20px) |

`medium` is the default (the house default for everything that is not an action). The three steps follow the market: Carbon's tree view (`xs` 24px / `sm` 32px), Fluent UI's tree (`small` / `medium`), the 22–24px rows of the VS Code and JetBrains explorers for `small`, and Primer's 32px rows (44px on coarse pointers) for `medium` / `large`.

Layout: each row is the height of its `size` (24 / 32 / 40px), full width of its group, with a 1px transparent top and bottom border and `bg-clip-padding`, so the selected and hover surfaces of two adjacent rows are separated by a 2px gap (the Fluent, Linear and Primer pattern: each row is its own rounded surface; a run of selected rows reads as a stack, never as two surfaces touching or one merged block with a seam). Under forced colors the border is dropped (`forced-colors:border-y-0`), since the system paints a transparent border as a solid line. The focus indicator is a 1px `var(--ring-color)` border on an `after:` layer inset in that surface, never a ring outside the row, so it cannot cover a neighbour or double a line. The chevron and the glyph each sit in a 1rem box; a leaf reserves the chevron box empty so labels align across siblings. Each nested `role="group"` is indented by the row's padding-x plus half the chevron box (see Sizes), which puts its hairline guide (`border-s`, `var(--border-muted)`) under the center of the parent's chevron; the guide sits in the gutter before the nested rows' box edge, never under their hover or selected surface; indentation accumulates through nesting, so no per-level arithmetic or inline style is needed. Label and description truncate with an ellipsis on one line. The rename field is 20 / 24 / 32px tall by size.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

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
  - Type-ahead: a printable character focuses the next visible node whose label starts with it; characters typed within 500 ms add up to a prefix. Tests: `tree.test.ts` › moves focus to the next visible node whose label starts with the typed text.
  - `*` (expand siblings) is not part of v1.
  - A disabled parent does not expand or collapse from the keyboard (`ArrowLeft` still moves to its parent), and any key pressed with `Alt`, or an arrow pressed with `Ctrl` or `Meta`, is left to the browser on a row and in its cells (`Alt+ArrowLeft` and `Cmd+ArrowLeft` are Back). Tests: `tree.test.ts` › does not expand a disabled branch from the keyboard, leaves Alt with an arrow to the browser.
- Row actions (WAI-ARIA treegrid pattern): when the `actions` slot is used, the tree renders as a `<div role="treegrid">` so screen readers reach each row's controls. Each node's row is the focusable `role="row"` (carrying `aria-level`, `aria-setsize`, `aria-posinset`, `aria-expanded`, `aria-selected`, `aria-disabled`, `aria-labelledby` and the roving `tabindex`); it holds two `role="gridcell"`s: the label cell (chevron, glyph and label, `tabindex="-1"`) and the actions cell. The nesting wrappers (`li`, the children `ul`) are `role="none"`, so rows stay owned by the treegrid while the indent guide and the nested layout stay the same; the lazy loading row is a `role="row"` with `aria-busy`. Every `actions` control is parked at `tabindex="-1"` so the treegrid stays one tab stop, a control that appears after mount included. Keyboard map on top of the tree map:
  - On a row, `ArrowRight` expands a collapsed parent; on an expanded parent or a leaf it moves focus into the row's first cell (the label cell). `ArrowLeft` on a row behaves as in the tree.
  - In a row, `ArrowRight` / `ArrowLeft` move between the label cell and each `actions` control; `ArrowLeft` on the label cell, or `Escape` anywhere in the row, returns focus to the row. `ArrowDown` / `ArrowUp` move to the same cell of the next / previous visible row. `Enter` on the label cell activates the row; `Enter` / `Space` on a control are the control's own, and so is any key the control handles itself (`preventDefault`), such as `ArrowDown` on a menu trigger, which opens the menu.
  - Without the `actions` slot the tree keeps the `tree` / `treeitem` / `group` structure above.
- Chevron: a `<button type="button" tabindex="-1" aria-hidden="true">` that toggles the parent on click (pointer affordance; keyboard expansion is ArrowRight / ArrowLeft on the treeitem). It never receives focus and is not announced.
- Visible focus: the indicator is drawn on the focused node's own row (in the treegrid, on the focused row or cell), not around its whole subtree, `focus-visible:outline-none` on the treeitem row and a 1px `var(--ring-color)` border on its `after:` layer, inset in the row; the label cell of a treegrid row takes `ring-1 ring-inset`. `var(--ring-color)` against the canvas and `var(--bg-selected)` is at least 3:1 in both themes (dark gray-500 on black 5.3:1, on gray-750 3.4:1; light gray-600 on gray-100 5.3:1, on gray-200 4.6:1), so the 1px indicator meets WCAG 2.1 1.4.11.
- Loading: the root carries `aria-busy="true"`; the Skeleton rows are `aria-hidden`, and no `role="tree"` is rendered without treeitems. While `loadingMore` the tree element carries `aria-busy="true"`.
- List states: `ListState` sits after the tree element (its Try again and Load more buttons are not treeitems) and speaks loading, failed, empty, no-match and result counts through `useAnnouncer`; the tree renders no `aria-live` region.
- Glyphs (`item.icon`), the chevron and the indent guide are decorative (`aria-hidden="true"`).
- The rename field is named `Rename <label>` (`tree.renameLabel`); the loading row announces `Loading` once through the page's one live region.
- Double-click is never the only way: `item-double-click` duplicates an action the app also offers through `item-click`, `Enter` or the row actions.
- Contrast ≥4.5:1 for label and description on the canvas, the hover fill and `var(--bg-selected)` in both themes; disabled text follows the disabled-token exemption.
- `motion-reduce:transition-none` on the chevron and selection transitions; `motion-reduce:before:transition-none` on the hover layer.
- Touch target: rows are 24 / 32 / 40px tall by `size` and full width on a fine pointer, justified by row density in file trees; on a coarse pointer (`pointer-coarse:`) every row grows to 44px, and the chevron carries an invisible, `aria-hidden` hit area 44px wide (`data-slot="touch-target"`), so a folder opens from a 44 x 44 target. The whole row is the activation target, and in a tree without selection a row tap on a parent also toggles it.
- WAI-ARIA patterns: `tree`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the expand caret mirrors (`rtl:-scale-x-100`) and rotates the other way when open (`rtl:data-[state=open]:-rotate-90`).
- Keyboard: `ArrowRight` expands a node or moves to its first child and `ArrowLeft` collapses it or moves to the parent, swapped under `dir="rtl"` (`logicalArrowKey`).
- User data: node labels are text; file names and IDs in another script keep their own direction.

## Examples

- Default: a bucket-like file tree (folders with nested files three levels deep, glyphs and size descriptions) with one folder seeded in `v-model:open-keys`.
- Sizes: the same small tree at `small`, `medium` and `large`, each with one node selected, side by side.
- Selectable: `selectable` with `v-model:selected-key` bound and the selected id shown beside the tree; justified because selection changes the row state, the ARIA (`aria-selected`) and the activation behavior.
- Custom Item: the `item` slot rendering the label with a `Tag` (status) and the `actions` slot rendering an `IconButton` per row; justified because the two scoped slots are the component's only customization surface and need a worked, copy-paste example.
- Loading: `loading`.
- Error: `error` with Try again; justified because the failed state replaces the nodes with an alert, never the empty state.
- Empty: `items` empty, showing the default `EmptyState` with `emptyTitle` / `emptyDescription`; justified because the empty state is a distinct presentation owned by the component.
- Lazy Children: `lazy` folders whose listings load on expand behind the loading row; justified because the loading row and the `update:openKeys` > patch flow are a distinct state and a copy-paste pattern.
- Rename: `editable` with F2, a per-row `Rename` `IconButton` calling `startRename`, and `item-double-click` opening a file; justified because the field, its keys and the exposed method need a worked example.
- No Match: an app filter that leaves no folders, with `noMatch`; justified because the list state contract adds a no-match state the other examples do not show.
- Load More: top-level Load more (`moreRows` / `loadingMore`) with a failed page and Try again; justified because the list state contract adds the load-more state and the `load-more` and `retry` events.
- Multi Select: `selectable="multiple"` with `v-model:selected-keys` and the count beside the tree; justified because multi-selection changes the ARIA, the keyboard map and the model.

## Open questions

Decisions taken in this draft that a reviewer should confirm before approval:

1. **Row click on a parent**: resolved 2026-11-22 (A5-F04-3): in a tree without selection a click or tap on a parent row also opens or closes it (the file-explorer behavior, VS Code), and `item-click` still fires; in a `selectable` tree a row click selects and only the chevron and ArrowRight / ArrowLeft expand. Enter and Space never toggle.
2. **No children reveal animation in v1.** The group appears instantly; a height reveal would need the JS-driven `<Transition>` pattern `accordion` uses. Confirm instant is acceptable.
3. **Indent guide lines are on**, as a `var(--border-muted)` hairline per nested group. Drop them if the design wants a cleaner Vercel-style tree.
4. **Row actions use the `treegrid` pattern** (resolved in 6.0): with the `actions` slot the tree is a treegrid, the controls are reached with the arrow keys inside the row, and they stay always visible (no hover reveal, so touch users see them).
5. **Disabled parents still expand and collapse**, so enabled descendants stay reachable. Confirm, or make `disabled` freeze expansion too.
6. **Lazy children (load on expand)**: resolved in spec v2: `TreeItem.lazy` + `TreeItem.loading`; the app still owns the fetch (no data loading in the DS) and patches `items` from `update:openKeys`.
7. **Multi-select range anchor** is the last node clicked, toggled or Enter-activated; `Shift+Arrow` extends without moving it. Confirm against the console's file browser.
8. **Rename commits on blur** (the VS Code behavior). Confirm, or make blur cancel.
9. **`emptyTitle` default** is `'No items'` (bar-list and donut-chart use `'No data available'`); align with the console microcopy standard if it differs.
10. **`item` slot scope** carries `{ item, level, expanded }` per the brief; a `selected` key may be wanted for custom selected styling.

## Internationalization

- Strings come from the locale catalog: `tree.emptyTitle` (`No items`), `tree.loadingChildren` (`Loading`), `tree.renameLabel` (`Rename {label}`), in `en`, `pt-BR` and `es`; the failed, no-match and load-more texts are `list-state`'s (`listState.*`). Node labels and descriptions are the consumer's data.
- Labels and descriptions truncate on one line; the rename field takes the full label width.

## Responsive

- The tree fills its container's width; rows keep the height of their `size` (24 / 32 / 40 px) at every width and long labels truncate.
- Row actions stay visible on touch (no hover reveal); on narrow containers prefer a single `IconButton` that opens a `dropdown`.
- Touch: on coarse pointers (`pointer-coarse:`) the rename field's text steps up to 16 px (`text-body-md`), so iOS Safari does not zoom the page while renaming.

## Performance

- Collapsed children are not rendered, so the cost is the visible rows: the `tree-5k-collapsed` budget (5k nodes, two folders expanded) and `tree-5k-multi-select` (1k visible rows, select all 5k ids) in `perf-budgets.json`.
- A tree of more than 300 nodes renders its visible rows flat, in chunks of 100 (`useLazyChunks`, as `card-list` and `conversation-history` do): the first chunk mounts, each later chunk is an `aria-hidden` placeholder of its estimated height (the row height of `size`) that mounts as it nears the viewport and then stays. The chunk holding the tab stop is always mounted, and a key that moves focus past the rendered rows (`ArrowDown`, `End`, type-ahead) mounts the target's chunk first. 1,000 expanded nodes mount about 100 rows (`tree-1k-expanded`); 5k expanded nodes, `tree-5k-expanded`. A tree of 300 nodes or fewer renders every visible row, nested.
- Multi-selection is a `Set` lookup per row; range selection walks the visible list once. A Shift+click across 1.2k visible nodes is covered by the component test.
- The loading row and the rename field render only for the node that needs them.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
