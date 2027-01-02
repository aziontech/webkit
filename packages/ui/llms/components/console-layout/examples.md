# Console Layout examples

> Every example of [Console Layout](../console-layout.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Content](#content) · [Layout](#layout) · [Behavior](#behavior) · [Compositions](#compositions)

## Default

Start every console screen from this: the chrome around a list page. Navigation comes as data with a drill level and a Preview badge, the breadcrumb sits in the header, Create and Agent go in the actions slot (icon-only while compact), recent resources show in the ⌘K palette and the account menu, whose choice (pointer or keyboard) arrives through `@account-select`. The page body is only the slot content.

File: `examples/console-layout/default.vue`

## Content

### Page breadcrumbs

Use when a detail page needs its own trail. The page body sets it with `ConsoleLayout.Breadcrumb`: Applications and the application as crumbs, then the environment as a control crumb, a `Select` with `variant="ghost"` and `size="small"`. While the page is mounted its trail replaces the layout's `breadcrumbs`; it is cleared when the page unmounts.

File: `examples/console-layout/page-breadcrumbs.vue`

### Sidebar header

Use for an account or organization switcher at the top of the rail. In the `sidebar-header` slot it is full width under the wordmark, with the organization's generated mark and name; while the layout is compact the slot renders nothing and the same switcher, mark and chevron only, moves to `header-leading`.

File: `examples/console-layout/sidebar-header.vue`

## Layout

### Fill page

Use for a workspace page whose panes scroll on their own, such as an editor. The page body's root carries `data-layout-fill`: the layout's main becomes a fixed-height region under the header that does not scroll, the body fills it, and its own panes scroll. Below 768px the panes stack (`orientation="vertical"`), because two side-by-side panes on a phone leave neither readable.

File: `examples/console-layout/fill-page.vue`

### Sidebar secondary

Use to keep an icon rail when the navigation collapses and to pin a card, such as usage, in the rail. `navigation-collapsible="icon"` turns a collapsed rail into an icon rail (the wordmark becomes the symbol, the account row becomes the avatar that opens the account menu), and the `sidebar-secondary` slot pins the card between the navigation and the account row. The slot receives `{ rail, compact }`: in the icon rail the card gives way to one button with the same figure in its tooltip, and in the compact drawer it renders nothing.

File: `examples/console-layout/sidebar-secondary.vue`

### Activity bar

Use when the navigation has several large groups, such as a console with an AI area. `activity-bar` splits it into two bars: an icon bar that never collapses, with the symbol, one button per group (`id`, `label`, `icon`) and the account, and, beside it at the layout's full height, the sidebar with the open group's rows under the group's name, bound with `v-model:activity-key` and opened on the group of the current row. Only the sidebar collapses, from the button at the start of the header, the open group's button or a drag of its edge; any button opens it again. A group with no rows (AI) gets its body from the `activity-panel` slot.

File: `examples/console-layout/activity-bar.vue`

## Behavior

### Page opens search

Use when a page needs its own search button. It opens the shared ⌘K palette with `useConsoleLayout().openSearch()` and never mounts a second palette.

File: `examples/console-layout/page-opens-search.vue`

### Navigation open

Use when the app saves whether the rail is folded. `v-model:navigation-open` binds the rail, and a `Collapse sidebar` / `Expand sidebar` command in the palette's `search` slot folds and restores it. Press ⌘K (Ctrl K off Apple) and choose Collapse sidebar to fold the rail.

File: `examples/console-layout/navigation-open.vue`

## Compositions

### Help info

Use to offer page help beside the title. `ConsoleLayout.ToolsTrigger` first in `PageHeader`'s `meta` slot puts the `Info` link right after the title, and opens and closes the layout's tools region (`v-model:tools-open`), whose `tools` slot holds the page's `HelpPanel` topic. The trigger carries `aria-expanded` and `aria-controls`; the region's close button and the link both close it.

File: `examples/console-layout/help-info.vue`
