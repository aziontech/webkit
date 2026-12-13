# Slot forwarding and active state in list components (2026-12-10)

Run phase 1-2, lane perf-slots. ROADMAP "Plan to launch" 2.1 and M2.10 row 87; decisions F12-PF-1 to
F12-PF-3 in `contributing/docs/DECISIONS.md`.

The final audit of 2026-11-14 fixed two Vue render patterns only where it measured them:

1. **Unstable slots.** A slot forwarded behind `v-if="$slots.x"` makes the child's slots dynamic, so
   every child re-renders on any parent update (Tree expand 433 → 15 ms, `2f664f38c`).
2. **Active state beside heavy data.** A hover or active index read in the same render as the
   scales or rows rebuilds them and re-renders every item (Chart hover 1,367 → 16 ms, `24a6e53bb`;
   Cards select-all 87 → 26 ms; Command active row, `d9ac2fdf4`).

This review covers every recursive, list, hover or selection component the row names.

## How it is measured

Each component has a `renderUpdates` scenario in `perf-budgets.json`, run by
`src/test/render-updates.test.ts`: mount about 1,000 items from a template fixture, change one
item's active, selected, hovered or open state, and count the components that re-render
(`beforeUpdate`). The count does not depend on the machine, so the budget is the measured count
plus 2. The new scenarios live in `src/test/render-updates-lists.fixture.vue` and
`src/test/render-updates-lists-cases.ts`; the 19 older ones stay in the first fixture. Timings for
the fixed component are in `src/test/performance*.test.ts`.

## Pattern 1: slot forwarding

No component forwards a slot behind a slots check inside a list or a recursive part. The search
covered every `.vue` under `src/components` for `<template #x v-if="$slots…">`, slot spreads in
render functions (`...(slots.x ? { x: slots.x } : {})`) and `v-for` over `$slots`. The only
template-level `v-if` on a slot is `FieldSeparator`'s own default slot, which is not rendered in a
list. `azion-ui/require-stable-slot-forwarding` runs at `error` in the `recommended`, `strict` and
`performance` presets and in the repository's own lint, with no baseline, and `pnpm lint:ui` passes.

## Pattern 2: active state

| Component                              | Scenario                                               | Updates before | Updates after | Finding                                                                                              |
| -------------------------------------- | ------------------------------------------------------ | -------------- | ------------- | ---------------------------------------------------------------------------------------------------- |
| NavigationMenu                         | `navigation-menu-200-hover`                            | 601            | 0             | Fixed (F12-PF-1): the list read its highlight style in its render, beside the items' slot            |
| NavigationMenu                         | `navigation-menu-200-active`                           | 600            | 4             | Fixed (F12-NV-1): the current page now comes from the root `activeKey`, not from each item's slot    |
| Table (composed)                       | `table-1k-select-one`                                  | 3              | 3             | Clean; rows memoized by the app (2,001 without `v-memo`, F12-PF-2)                                   |
| Item.List                              | `item-list-1k-update-one`                              | 2              | 2             | Clean; rows memoized by the app (1,000 without `v-memo`, F12-PF-2)                                   |
| Timeline                               | `timeline-1k-update-one`                               | 11             | 11            | Clean: one item and the 10 groups whose slot reads the loop variable                                 |
| DropdownMenu                           | `dropdown-menu-1k-move`, `dropdown-menu-1k-items-move` | 0, 0           | 0, 0          | Clean: the highlight is DOM focus                                                                    |
| ContextMenu (Menu)                     | `context-menu-1k-move`                                 | 0              | 0             | Clean: the same items as DropdownMenu                                                                |
| LogViewer                              | `log-viewer-1k-update-one`                             | 5              | 5             | Clean: the content view and its copy button                                                          |
| TransferList (PickList)                | `transfer-list-1k-select-one`                          | 3              | 3             | Clean                                                                                                |
| BarList                                | `bar-list-1k-update-one`                               | 2              | 2             | Clean: one SVG                                                                                       |
| SparkChart (Sparkline)                 | `spark-chart-100-update-one`                           | 2              | 2             | Clean: only the changed chart                                                                        |
| Chart                                  | `chart-1k-active`                                      | 9              | 9             | Clean: only the hover parts (frame, series dots, crosshair, tooltip); grid, axes, area and line stay |
| MapChart                               | `map-chart-1k-active`                                  | 4              | 4             | Clean                                                                                                |
| DocTableOfContents (DocLayout outline) | `doc-table-of-contents-1k-active`                      | 2              | 2             | Clean                                                                                                |

Already measured before this run, and still passing: Tree (`tree-1k-select`, 4), Tracker
(`tracker-1k-active`, 2), CardList (`card-list-1k-select-one`, 2), Trace (`trace-1k-select`, 5),
SidebarMenu (`sidebar-menu-1k-active`, 24 then 6 after F12-NV-2), Accordion
(`accordion-200-open`, 10), Tabs (`tabs-200-switch`, 5), Command (`command-1k-move`,
`command-1k-items-move`, 4 each), Select (`select-1k-move`, 0), Combobox (`combobox-1k-move`, 4),
MultiSelect (`multi-select-1k-toggle-one`, 4), ConversationHistory (`conversation-history-1k-select`,
3), DataTable (`data-table-500-select-one` 10, `data-table-500-update-one` 7), FlowDiagram
(`flow-diagram-200-open` 5, `flow-diagram-200-update-one` 8). The R1 scenarios the brief excluded
(`select-1k-reveal`, `listing-table-1k-reveal`, `data-table-500-*`, `flow-diagram-200-*`,
`command-1k`) were not changed.

HeroSection's topology scene (the "Topology" of row 87) has no state: hover is CSS only, so it has
no scenario.

## The fix: NavigationMenu

`NavigationMenu.List` bound `:style="selectorStyle"` on its sliding highlight in the same template
as `<slot />`. Hovering a link or moving the active link changes the highlight's position, so the
list re-rendered, ran its slot again, and every `NavigationMenu.Item`, `Link` and `Trigger` under it
re-rendered (the items' slots read the loop variable, so Vue forces them). The list now writes the
highlight's style from a `watchEffect` on the element, outside its render.

| Measure                              | Before   | After  |
| ------------------------------------ | -------- | ------ |
| Hover another of 200 links (updates) | 601      | 0      |
| Hover 20 of 200 links (median of 5)  | 477.5 ms | 1.9 ms |
| Mount 200 links                      | 104 ms   | 94 ms  |

The compound grows 40 bytes gzip (`navigation-menu` 27.6 → 27.65 KB); a separate part component
for the highlight cost more.

## What the parts cannot fix

A row the app writes in a `v-for` (`Table.Row`, `Item`, `NavigationMenu.Item`) re-renders each time
the list's slot renders again, because Vue marks a slot that reads the loop variable as dynamic and
forces the child to update. A state read anywhere in that slot (a `selected` flag, an `active` link)
re-runs it. Measured: one selection in a 1,000-row composed Table re-renders 2,001 components,
and one changed item in Item.List 1,000; with `v-memo` on each row the same changes re-render 3
and 2. Where the state is read inside the row's own slot, `v-memo` cannot help: moving the active
link of a 200-link NavigationMenu (`:active` on the `Link` inside each `Item`) re-renders 601
components after the fix (904 before), because each `Item` runs that slot itself. The root's `activeKey` (F12-NV-1, below) moves the current page without any slot reading it: 4 updates. `rules/azion-ui-performance.md` now
tells apps to give large lists to the data-driven component or to memoize each row (F12-PF-2).

## Lane nav-perf: the current page by key (2026-12-10)

Run phase 1-2, lane nav-perf; decisions F12-NV-1 to F12-NV-3.

### NavigationMenu: `activeKey`

`v-memo` cannot save a row whose own slot reads the app's state: each `NavigationMenu.Item` runs
its slot itself, so the slot's read of `state.value` subscribes the item's render, and every item
re-renders, with its `Link` and `Trigger` (their slots read the loop variable, so Vue forces
them). Measured: 600 updates with or without `v-memo` on the item.

The fix is a way to say the current page that no slot reads. The root takes `activeKey`, and each
`Item` compares it with its own `value` in a computed it provides to its parts. A link trigger
(`NavigationMenu.Link` or `NavigationMenu.Trigger` with an `href`) reads that computed beside its
own `active`, and an entry item (`layout="entry"`) reads it for its anchor. Changing `activeKey`
re-renders the app's component (it binds the prop), the root (its prop changed), and the trigger
that loses the page and the one that gets it. The root's slot is stable, so the list and the items
never run again. A `Content` provides its item's context with the key hidden, so the links of a
panel never take the current page from the item that opens the panel. `active` keeps working;
`activeKey` is a new optional prop, so the change is a minor one (spec version 16).

| Measure (200 links)                       | Slot reads the state | `activeKey` |
| ----------------------------------------- | -------------------- | ----------- |
| Move the current page (updates)           | 600                  | 4           |
| Move it 20 times (median of 5, this host) | 390.7 ms             | 22.3 ms     |
| Mount                                     | 72.5 ms              | 84.3 ms     |

### SidebarMenu: a computed per row and stable section slots

The data mode built each section's rows in the section's slot, and each row read
`props.activeId`, so every section subscribed to the current page and the ten sections re-rendered
(with their transitions) on each move. Two changes, both inside `sidebar-menu.vue`:

1. Each row reads its flag through its own cached computed (`activeId === row id`), so a section
   subscribes to its rows' flags only, and a move dirties the two sections that hold the old and
   new row.
2. The top-level sections take `$stable` slots (Vue's `RawSlots` flag for render functions), so a
   re-render of the root (its `activeId` prop changed) no longer forces every section. The slot
   reads `props.groups[index]` itself, so a new `groups` array with the same labels still reaches
   the section through its own effect (`sidebar-menu.test.ts` pins it). Drilled levels keep plain
   slots: their rows come from the node data, which only reaches them through a re-render.

| Measure (1k rows, 10 sections)            | Before   | After    |
| ----------------------------------------- | -------- | -------- |
| Move the current page (updates)           | 24       | 6        |
| Move it 20 times (median of 5, this host) | 677.3 ms | 174.6 ms |

The remaining time is the two sections' slots building their 100 row vnodes again; only the two
changed rows patch.

### Timings for the count scenarios

Every count scenario the perf-slots lane added without a timing now has one in
`performance-menus.test.ts` (cases in `src/test/performance-lists-cases.ts`, mounted from the same
fixtures). Medians of three runs on the shared host while it was loaded (calibration 114 to 117 ms
against `hostMs` 65, so ×1.78); budgets are three times the median scaled back to the host, with
the 25 ms floor.

| Scenario                          | Mount (median) | Update (median) | Budget (host ms) |
| --------------------------------- | -------------- | --------------- | ---------------- |
| `navigation-menu-200-active`      | 84.3 ms        | 22.3 ms         | 145 / 40         |
| `sidebar-menu-1k-active`          | 505.5 ms       | 174.6 ms        | 855 / 295        |
| `timeline-1k-update`              | 139.5 ms       | 326.3 ms        | 240 / 550        |
| `spark-chart-100-update`          | 37.3 ms        | 30.9 ms         | 65 / 55          |
| `doc-table-of-contents-1k-active` | 99.6 ms        | 116.3 ms        | 170 / 200        |
| `table-1k-select` (memoized rows) | 178.7 ms       | 30.0 ms         | 305 / 55         |
| `dropdown-menu-1k-move`           | 554.2 ms       | 27.3 ms         | 935 / 50         |
| `context-menu-1k-move`            | 414.6 ms       | 27.7 ms         | 700 / 50         |

Each update is 20 changes. Two stand out and are left for a later lane (F12-NV-3): Timeline
spends 16 ms a change for 11 component updates, because the 10 groups whose slot reads the loop
variable run again and rebuild their 100 items' vnodes; DocTableOfContents spends 6 ms a change
for 2 updates, because one component draws all 1k entries.

## Lane list-perf: state written outside the render (2026-12-10)

Run phase 1-2, lane list-perf; decisions F12-LP-1 to F12-LP-4. This lane picks up the two
components F12-NV-3 left open, then scans the kit for the same pattern: a component whose render
reads a value that changes often (a highlight's place, a panel's position) beside the slot that
holds every item, so each change runs that slot again.

### DocTableOfContents

One component draws every entry. Two things re-ran all 1k of them: the hover highlight's style was
bound in the render, and each active move rebuilt and compared every entry's vnode. The highlight's
style is now written from a watcher on its element (the NavigationMenu fix of F12-PF-1), and each
entry is memoized on its record, its text, its depth, its index and whether it is active, so an
active move builds only the two entries that change.

| Measure (1k headings, this host) | Before    | After   |
| -------------------------------- | --------- | ------- |
| Hover another heading (updates)  | 1         | 0       |
| Move the active heading 20 times | 116.3 ms  | 27.1 ms |
| Hover 20 headings                | not timed | 5.2 ms  |

An active move still counts 2 updates (the app and the component, whose `activeId` prop changed);
the gain is the work inside that one update.

### Timeline: nothing to fix in the component

The 10 groups of `timeline-1k-update-one` run again because the fixture's slot compares every
item's key with one shared value, so every group's render subscribes to that value. Timeline has
no key prop to move, the way NavigationMenu's `activeKey` moved the current page, and its groups
render nothing but the slot. When each event is its own reactive record, the usual shape of an
app's data, changing one event re-renders its group and its item only:

| Measure (1k events, 10 groups)        | Shared value in the slot | One record per event |
| ------------------------------------- | ------------------------ | -------------------- |
| Change one event (updates)            | 11                       | 2                    |
| Change one event 20 times (this host) | 377.5 ms                 | 91.8 ms              |

The new scenario `timeline-1k-update-event` pins the record shape; the old one stays as the cost of
the shared value. A data-driven `items` mode would let the component own the groups, but nothing
asks for one, so the lane adds no API.

### Tabs.List

`Tabs.List` bound its sliding indicator's style in its render beside `<slot />`, so switching tabs
re-rendered the list and ran its slot again. When the app writes each trigger's label in the
trigger's slot inside a `v-for`, Vue marks those slots dynamic and every trigger re-rendered. The
indicator's style is now written from a watcher.

| Measure (200 tabs)                                 | Before | After |
| -------------------------------------------------- | ------ | ----- |
| Switch tab, labels as props (updates)              | 5      | 4     |
| Switch tab, labels in the trigger's slot (updates) | 205    | 4     |

### Overlay panels: the position outside the render

`usePlacement` returns the panel's position as a style the panel binds in its render. Every
re-anchor (a resize, a page scroll for a panel that follows the page, the panel growing as its
rows reveal) gave a new style object, so the panel re-rendered and ran its slot: for a composed
list, every item whose slot reads the loop variable. A new composable in the same folder,
`usePanelStyleWriter`, writes that style onto the panel element instead (setting each property,
removing the ones the next style drops), and Select, MultiSelect, DropdownMenu and ContextMenu
use it. Their other inline styles (Select's width) stay bound.

| Re-anchor an open panel after a resize (updates) | Before | After |
| ------------------------------------------------ | ------ | ----- |
| Select, 1k composed options                      | 67     | 0     |
| DropdownMenu, 1k composed items in 20 groups     | 23     | 0     |
| ContextMenu, 1k composed items in 20 groups      | 23     | 0     |

Popover, HoverCard, Tooltip, DatePicker and Combobox keep the bound style: their content is small,
and Popover's spec describes the content binding it.

### The rest of the scan

The data modes of Select, MultiSelect, Command and DropdownMenu build their groups from item data
only; the selection and highlight are read inside each item, so a state change never runs a
group's slot (their scenarios stay at 0 to 4 updates). ToggleGroup also binds its indicator in its
render, but it draws its few options itself, with no slot. TransferList's panel draws its rows
itself (3 updates on a selection) and is left as it is.

### Budgets

Count scenarios, all failing on the code before this lane: `doc-table-of-contents-1k-hover` 0,
`tabs-200-slots-switch` 4, `tabs-200-switch` 4 (was 7), `select-1k-reposition`,
`dropdown-menu-1k-reposition` and `context-menu-1k-reposition` 0, and `timeline-1k-update-event` 2.
Timings, medians of three runs on the loaded host (calibration about ×1.85), budgets three times
the median scaled to the host with the 25 ms floor: `doc-table-of-contents-1k-active` update 200 →
45, `doc-table-of-contents-1k-hover` 160 / 25, `timeline-1k-update-event` 260 / 150.
