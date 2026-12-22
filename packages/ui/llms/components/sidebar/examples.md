# Sidebar examples

> Every example of [Sidebar](../sidebar.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Content](#content) · [Behavior](#behavior)

## Default

Use for the navigation rail of a console: a header whose `SearchTrigger` opens a ⌘K palette, grouped navigation composed with `SidebarMenu`, and a footer carrying the account identity and its menu. The navigation scrolls inside the built-in `ScrollArea` while the header and footer stay put. `SidebarMenu` takes `role="presentation"` because the sidebar is already the `<nav>` landmark; it drops its accessible name with the role, so the region has exactly one name. Expand "Functions" for a level that opens in place behind the indent rail; activate "Settings" for a drill level that replaces the menu.

File: `examples/sidebar/default.vue`

## Content

### With secondary

Use the `secondary` slot for content that must stay in view however long the menu is, such as a usage card with a progress bar and an upgrade action: it is pinned between the navigation and the footer band and does not scroll with the navigation. The slot receives `{ rail }`: in the icon rail the card gives way to one button whose tooltip carries the same figure. Collapse the sidebar (Ctrl+B or Cmd+B) to see the column narrow while the full layout fades out and the rail fades in.

File: `examples/sidebar/with-secondary.vue`

## Behavior

### Resizable

Use `resizable` with `collapsible` when the reader should size the rail or hide it. Drag the trailing edge to size it between `--container-3xs` and `--container-sm`; keep pulling past the minimum and it drops out of the layout, keeping the width it had for when it comes back. The handle is a focusable separator that reports its position, so arrows nudge it and `ArrowLeft` at the minimum width collapses; double-click does too. The collapse trigger sits at the bottom, trailing the account row so the two read as one footer. While collapsed the rail is `inert` and `aria-hidden` (it stays mounted so its width can animate), which is exactly why the way back is a sibling. Collapse it, then rest the pointer on the left edge: the rail previews itself back in to `--size-10` and the page morphs with it, with the grab bar and the expand button on top of the sliver. The zone grows to the sliver so it never slips out from under the pointer, and the sliver stays `inert`: it shows you the way back, the button takes it. The rail sits in `AppLayout`: when the layout is narrower than 768px it moves into a navigation drawer that the header's menu button opens, with the gesture off.

File: `examples/sidebar/resizable.vue`

### Icon rail

Use `collapsible="icon"` when a collapsed sidebar should stay in the layout as a `--size-14` icon rail instead of leaving it. Each row keeps its icon, its label moves into a `Tooltip` on hover and focus (and stays the accessible name), group labels and rows without an icon step aside, and the footer trigger turns into the expand button. `shortcut` lets Ctrl+B or Cmd+B toggle the rail; the slots receive `{ rail }` so the footer drops the account name while collapsed. The rail sits in `AppLayout`: when the layout is narrower than 768px it moves into a navigation drawer that the header's menu button opens, with the gesture off.

File: `examples/sidebar/icon-rail.vue`

### Column

Use `collapsible="column"` when the sidebar is the second level beside a bar its host keeps: collapsed, its column narrows to nothing while the content fades, and it renders no trigger and no edge preview of its own, so the host toggles `v-model:open` (here a button in the bar). With `resizable`, dragging the edge below the minimum keeps following the pointer while the content fades, past the threshold a release collapses it, and a separator stays on the collapsed edge: drag it to pull the sidebar back out, or press it, or `ArrowRight` on it, to expand. Give the sidebar a positioned wrapper (`relative`), which is where that separator sits.

File: `examples/sidebar/column.vue`
