---
title: "Sidebar Menu"
description: "A vertical, hierarchical navigation menu with no shell or layout of its own, **injected into** a host (`Sidebar`, or the `ConsoleLayout` / `DocLayout` rail)."
import: "@aziontech/ui/sidebar-menu"
structure: composition
stability: ga
url: https://design.azion.run/components/sidebar-menu
md_url: https://design.azion.run/components/sidebar-menu.md
json_url: https://design.azion.run/components/sidebar-menu.json
---

# Sidebar Menu

> A vertical, hierarchical navigation menu with no shell or layout of its own, **injected into** a host (`Sidebar`, or the `ConsoleLayout` / `DocLayout` rail). One compound renders **groups** of rows under a title, **condensed rows** whose children expand in place behind an indent rail, and **drill rows** that replace the menu with a second-level menu.

- Import (dot notation): `import SidebarMenu from '@aziontech/ui/sidebar-menu'`
- Root only (tree-shakeable): `import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [sidebar-menu.json](sidebar-menu.json)

How it works, in full: [sidebar-menu/api.md](sidebar-menu/api.md#overview).

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

In `Sidebar` (the `<nav>` landmark) the menu takes `role="presentation"`, so no `aria-label`; in a non-landmark host (a drawer, a `<div>`) keep `aria-label`, no `role` (every example does).

```vue
<script setup>
  import SidebarMenu from '@aziontech/ui/sidebar-menu'
  import Sidebar from '@aziontech/ui/sidebar'
</script>

<template>
  <Sidebar aria-label="Console">
    <SidebarMenu role="presentation">
      <SidebarMenu.Back />
      <SidebarMenu.Group label="User agents">
        <SidebarMenu.Item label="End User" icon="az az-user" href="/end-user" active />
        <SidebarMenu.Item label="Web Browser" icon="az az-domains" href="/web-browser" />
      </SidebarMenu.Group>
      <SidebarMenu.Group label="Azion platform">
        <SidebarMenu.Sub default-open>
          <SidebarMenu.SubTrigger label="Getting started" type="inline" />
          <SidebarMenu.SubContent>
            <SidebarMenu.Item label="Installation" href="/docs/install" />
          </SidebarMenu.SubContent>
        </SidebarMenu.Sub>
        <SidebarMenu.Sub>
          <SidebarMenu.SubTrigger label="Settings" icon="az az-settings" type="drill" />
          <SidebarMenu.SubContent>
            <SidebarMenu.Group>
              <SidebarMenu.Item label="General" href="/settings/general" />
            </SidebarMenu.Group>
          </SidebarMenu.SubContent>
        </SidebarMenu.Sub>
      </SidebarMenu.Group>
    </SidebarMenu>
  </Sidebar>
</template>
```

Tree-shaking: `@aziontech/ui/sidebar-menu-root` and each part's own entry (`@aziontech/ui/sidebar-menu-group`, …).

## When to use

- Only the navigation tree in `Sidebar` (a drawer included) or the `ConsoleLayout` / `DocLayout` rail, grouped by product or concern (a data hierarchy is a Tree; row actions a DropdownMenu).
- A documentation tree that nests two or three levels and must show its indentation structurally.
- A settings-style area where activating a row replaces the menu with its own, then returns.
- A tree from a manifest or route config: prefer `groups` (same sub-components, no `v-for` recursion in the app).

## When not to use

- Horizontal top-of-page navigation with hover-opened panels: `navigation-menu`.
- A menu floating from a trigger: `dropdown-menu` (rows + selection) or `popover` (any content); this is a tree of list rows (shadcn's `SidebarMenu`), not a Radix-style `role="menu"` widget.
- A searchable flat command palette: `command`.
- One collapsible content region that is not navigation: `accordion`.
- Exclusive in-page view switching: `tabs` (or `toggle-group`).
- The shell (brand header, scroll region, user footer): `Sidebar`.
- Navigation inside a page body: never; a route appears once per screen. Page navigation lives in the rail; a resource's pages are its `page-tabs`, its only in-page navigation, at most 7, more becoming sections of one tab's page (rule `azion-ui-navigation-levels`).

## Do

- Every `Item` and `Sub` sits in a `Group` or an **inline** `SubContent`, which own the `<ul>` (else an invalid list-less `<li>`). An unlabeled block is a label-less `Group`, in a **drill** `SubContent` too: each drilled level takes groups and labels like the root.
- The host owns width, padding and scrolling (no outer margin). In a page body `azion-ui/no-page-navigation-menu` warns, as does `ConsoleLayout` in development on a repeated rail row.
- Padding lives **inside the row** (`px-(--spacing-sm)`, `min-h-8`); every `<ul>` is a bare `m-0 list-none p-0 flex flex-col`, so hover spans the width.
- **The rail means parentage, not membership**: only an inline `SubContent` draws it; a `Group` neither draws nor indents.
- Indentation is the nested list's `padding-left`, never a row margin. One step is `--sidebar-menu-indent` = `calc(var(--spacing-sm) + var(--spacing-xs))` (20 px); the 40 px icon column would align a child's label but read as more indentation.
- **One content column, `var(--spacing-sm)`:** group titles, icon **glyphs** (box padded `var(--spacing-2xs)`, centred in `size-8`; a glyph `SubTrigger` is drill only) and icon-less labels (`pl-(--spacing-sm)`) start on it; each nesting shifts it by exactly one `--sidebar-menu-indent`: 12 px on level 1 for all four row types, 32 px on level 2.
- **The rail descends from that column** (`--sidebar-menu-rail-x` = `var(--spacing-sm)`): the elbow is borders, never a glyph or SVG, on the row's `::before` (`w-(--spacing-sm) h-4 -left-(--spacing-sm) border-l border-b border-(--border-default) rounded-bl-(--shape-control)`), the continuation on `::after`, hidden on `:last-child`. It spans `--sidebar-menu-indent - --sidebar-menu-rail-x` to the child **row's left edge**: **the rail lives in the gutter, never under a row.** Its tokens never vary by breakpoint (no `--spacing-lg` / `--spacing-xl`).
- **No icon, no icon box** (else the label leaves the column).
- Hover and active are `::before` / `::after` **ghost layers** (`component-states.md`): no `transition-colors` on the row root, no `background-color` swap dropping the selected fill.
- `chevron-down` expands in place, `chevron-right` replaces the menu; a **group title has no affordance** and never folds.
- **Type is the `label` family:** rows `.text-label-md` (14 px) `var(--text-default)`; `Back` crumbs `.text-label-sm` `var(--text-muted)`, the current level `.text-label-sm` `var(--text-default)`, by colour, never a weight utility (no 12 px title role). Apart from the trail, the first-level group title is the **only** smaller, muted text (`.text-label-sm` `var(--text-muted)`, no overline); depth below shows through indent and rail, never a smaller level, one label class in both render branches.
- **A row's destination is `href` only**; `path`, `to`, `url`, `route` are ignored (the row renders a button). Root `path` is the drill stack (`v-model:path`).
- **Vue Router:** path in `href` (`router.resolve(to).href` if named), `@navigate` as `(event, node) => { event.preventDefault(); router.push(node.href) }`, `active-key` from the route, so the row stays a real link. Skip `preventDefault` when `event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0`.
- **Two levels at most:** level 1 is the root's rows, level 2 what one row owns (`type: 'drill'` or `'inline'`), never a third level or a **sibling group** after the row's group. A group title separates one level's siblings, never the children of a row in another group. The host header (site areas, console products switcher) is the level above. Deeper trees (the indent eats the rail) become level 1 drill rows (rule [`azion-ui-navigation-levels`](https://github.com/aziontech/webkit/blob/main/rules/azion-ui-navigation-levels.md)).
- **Do:** a page with children is a level 1 drill row; its level opens with `Overview`, the row's own page, then one group per kind of child.
- **Don't:** list its children as more level 1 groups (the docs site until 6.0: `Product UI` holding `Components`, then `Actions`, `Inputs`, … groups): no one can tell the owner.
- Data-driven mode warns in development on a level 1 group whose rows all route under another level 1 group's row (`/components/button` under `/components`), and on a level 2 row that owns children (a third level); level 2 groups are unchecked (a move would make a third level, so a site header's mega-menu column may list pages under another column's row). Hosts can test with `sidebarMenuShapeProblems` (`lib/menu-shape.ts`).
- **A click anywhere on a row that owns children reveals them**. Prefer no `href`: the row's page is its level's first item. With one, the label also follows its link.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `selected` is now `active`.
- `expanded` is now `openKeys`.
- `activeId` is now `activeKey`.
- On `SidebarMenu.SubTrigger`: `kind` is now `type`.
- On `SidebarMenu.Item`: `selected` is now `active`.
- On `SidebarMenu.Item`: `primary`, `accent` moved to `tagVariant`.

## Related

- [sidebar](sidebar.md): the usual host (landmark, scroll region, header/footer); the menu fills its default slot; neither imports the other.
- `sidebar-menu-item`: **is** `SidebarMenu.Item`, reachable both ways and documented here. Its redesign is a later `spec_version: 2` revision.
- [navigation-menu](navigation-menu.md): the horizontal megamenu; see the testid note in Sub-components.
- [accordion](accordion.md): a **reference only** for the collapse _shape_ (a `:css="false"` `<Transition>` driving `height` in JS; CSS cannot animate to `auto`). A nav group is not an accordion (no heading trigger, single/multiple `type` or roving arrows; its rows are navigation, not panels): `SidebarMenu` must **not** import, wrap, extend or re-export it or its parts. `Group` and `Sub` own their disclosure, timed by `menu/presets/transitions.ts`, not accordion's inline `'height 150ms ease-out'`, a token-rule violation (§ Forbidden in animations).
- [tag](tag.md): the optional trailing badge, via `sidebar-menu-item`'s `tagValue`.

## API

Props, events and slots, with their types and defaults: [sidebar-menu/api.md](sidebar-menu/api.md).

- Props: `groups`, `activeKey`, `enterOnMount`, `ariaLabel`, `path`, `openKeys`
- Events: `navigate`
- Slots: `default`

### Parts

- `SidebarMenu.Group`: `@aziontech/ui/sidebar-menu-group`
- `SidebarMenu.Sub`: `@aziontech/ui/sidebar-menu-sub`
- `SidebarMenu.SubTrigger`: `@aziontech/ui/sidebar-menu-sub-trigger`
- `SidebarMenu.SubContent`: `@aziontech/ui/sidebar-menu-sub-content`
- `SidebarMenu.Back`: `@aziontech/ui/sidebar-menu-back`
- `SidebarMenuFilter`: `@aziontech/ui/sidebar-menu-filter`
- `SidebarMenu.Item`: `@aziontech/ui/sidebar-menu-item`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:path` | `string[]` | `[]` | `update:path` | Drill stack as ancestor node ids, outermost first; empty at the root. **Persist it across host remounts, and always when a drill row navigates** (most routers remount the shell then), or the level closes on the navigation that opened it. A supplied stack is restored **with label, trigger and entrance**: each drill sub registers both on trigger mount, so the level names itself, `Back` names it, pop refocuses its row, and it _arrives_ (restored-level row in Motion). |
| `v-model:openKeys` | `string[]` | `[]` | `update:openKeys` | Ids of the open inline subs. Persist it across remounts, or expansion resets and one sub appears to close another. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `current page` (the `active` prop), `disabled`
- `data-state`: `open` | `closed` on `Sub`, `SubTrigger`, `SubContent` (never on `Group`).
- `data-type`: `inline` | `drill` on `SubContent` and the `SubTrigger` row box.
- `data-active` / `data-disabled` mirror `active` / `disabled` on `SidebarMenu.Item` (on the `li` and its link or button, plus `data-icon` with an `icon`; the row styles switch on these, not on class bindings), and `data-disabled` on the `SubTrigger` row box and label.
- `data-level` on `SubContent`: nesting depth for the indent step.
- Filtered: with a `SidebarMenuFilter` query the level shows only matches (or the whole tree's, grouped by path, with scope `Everywhere`); `ListState` announces the count or shows `No matches`.
- `data-node-id` on a `Sub` from `groups`: its `SidebarMenuNode.id`, reported by `update:path`.
- Empty (`groups` `[]`, empty slot): renders nothing; the message belongs to the host.
- Not states: `loading`, `error`, `readonly`, `invalid`. The menu fetches nothing: a loading host draws its own `Skeleton` rows and failure; a row is only ever `disabled`.
- Icon rail (only in a `Sidebar` with `collapsible="icon"`, via `inject(SidebarInjectionKey, null)`; no effect elsewhere): `SidebarMenu.Item` carries `data-rail`, its icon centred in a 32 px box, no tag, its label a visually hidden name repeated by a `Tooltip` (hover and focus, toward the inline end, `left` under `rtl`, with the row's `lang`). Icon-less `Item`s and inline `SubTrigger`s and `SubContent`s hide; a `Group` title goes screen-reader-only; a drill `SubTrigger` shows its icon in a `Tooltip`, no arrow, and expands the sidebar, then pushes its level (and follows its `href`).

## Accessibility

- Keyboard map: `Tab` / `Shift+Tab` move between rows; `Enter`/`Space` activates a row, toggles an inline `Sub` or pushes a drill level (a linked label: `Enter` only, which also follows the link); `ArrowRight` expands a collapsed inline `Sub` or pushes a drill level; `ArrowLeft` collapses an expanded inline `Sub`, or pops one drill level below the root; `Escape` pops one drill level. In the `SidebarMenuFilter` field: `Escape` clears a non-empty query before popping, `ArrowLeft` / `ArrowRight` move the caret, `ArrowDown` goes to the first row shown, `Enter` with a query activates the first match.
- ARIA:
  - The root is a container with `role="navigation"` and `aria-label` from `ariaLabel`, never `<nav>` (its host may be a landmark). Under `role="presentation"` / `"none"` it renders no `aria-label`: **the name goes with the role**.
  - `Group` is a `<section>` named by its title through `aria-labelledby` (`useId()`), or `aria-label` without a visible title. Its title is text: **no** `aria-expanded`, no control.
  - An inline `SubTrigger` puts `aria-expanded` + `aria-controls` on **the control that toggles the children** (the arrow when an `href` makes the label a link, else the label), never both. When the label owns them, the arrow is `aria-hidden` + `tabindex="-1"` (a redundant pointer target); an announced one is `Expand <label>` / `Collapse <label>`.
  - A drill `SubTrigger` has **no** `aria-expanded`: it replaces the view. Its announced arrow is `Open <label> menu`. Push focuses the last crumb of the `Back` trail and labels the pushed `<ul>` with the trigger's label; pop refocuses the row (the arrow of a linked row, else the label). A non-current level still mounted for the slide carries **`aria-hidden` and `inert`** together, leaving the accessibility tree and tab order.
  - `Back` is a `<nav aria-label="Menu path">` with an ordered list: each crumb a `<button>` named by its visible text (2.5.3 Label in Name), separators `aria-hidden`, the current level `aria-current="location"`. In the icon rail it is one `<button>` (`Back to <level>`). With an `href` it is an `<a href>` named by its text, tabbable at every level, no `aria-current`: `Enter` follows it, `Space` does not. An unsafe `href` (`javascript:`, `data:`, `//host`) counts as none.
  - An active `SidebarMenu.Item` anchor carries `aria-current="page"`; a disabled row carries `aria-disabled` and leaves the tab order.
  - A label in another language sets `lang` on `SidebarMenu.Item` / `SidebarMenu.SubTrigger` (or its `SidebarMenuNode`), carried by the label element (3.1.2 Language of Parts).
  - The connector rail and chevrons are `aria-hidden="true"`.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: directional item icons (`directionalIconClass`), the sub-trigger and `SidebarMenuBack` chevrons (`rtl:-scale-x-100`) and the trail separators (directional glyphs, by the stylesheet) mirror.
- Keyboard: the `ArrowRight` / `ArrowLeft` roles in Accessibility swap under `dir="rtl"` (`logicalArrowKey`).
- Motion: drill panels and submenus slide toward the end (`rtl:` variants flip every `translate-x`).
- User data: labels inherit the page direction. `In {label} · {count}` wraps the label in Unicode isolates (U+2068 … U+2069) so it cannot reorder the count; Everywhere path titles join labels with ` / `, which points neither way.

## Responsive

- Container queries: none; the menu and every row fill the host's width.
- Narrow host: labels truncate on one line with an ellipsis (icon rail: States).
- Touch: rows are 32 px on a fine pointer, 44 px (`pointer-coarse:min-h-11`) on a coarse one, full width; the hover ghost layer has no touch meaning.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; at most two fixed indent steps, so a nested label keeps its width.
- Scope switch: a `fluid` `ToggleGroup` splitting the filter's width; a long `In <level> · <n>` wraps in its option, never scrolling sideways; options keep its 44 px coarse-pointer target.

## Internationalization

Built-in strings live in the `sidebarMenu` namespace; each is a fallback, never a literal in the markup. "Unlabeled" means a row with no label text.

| Key | English | Used for | Override |
| --- | --- | --- | --- |
| `sidebarMenu.label` | `Menu` | root name when `ariaLabel` is empty | `ariaLabel` |
| `sidebarMenu.back` | `Back` | rail or link `Back`, no destination name | `Back` default slot |
| `sidebarMenu.path` | `Menu path` | name of the `Back` trail | — |
| `sidebarMenu.backTo` | `Back to {label}` | rail or link `Back` naming its destination | `Back` default slot |
| `sidebarMenu.open` | `Open submenu` | drill arrow, unlabeled | row `label` |
| `sidebarMenu.openNamed` | `Open {label} menu` | drill arrow | row `label` |
| `sidebarMenu.expand` | `Expand` | collapsed inline arrow, unlabeled | row `label` |
| `sidebarMenu.expandNamed` | `Expand {label}` | collapsed inline arrow | row `label` |
| `sidebarMenu.collapse` | `Collapse` | expanded inline arrow, unlabeled | row `label` |
| `sidebarMenu.collapseNamed` | `Collapse {label}` | expanded inline arrow | row `label` |
| `sidebarMenu.filterPlaceholder` | `Filter…` | filter placeholder | `placeholder` |
| `sidebarMenu.filterNamed` | `Filter {label}` | filter field name | — |
| `sidebarMenu.switchLevel` | `Go to another section` | filter level picker name | — |
| `sidebarMenu.filterScope` | `Search scope` | filter scope switch name | — |
| `sidebarMenu.filterScopeLevel` | `In {label} · {count}` | scope option, current level | — |
| `sidebarMenu.filterScopeAll` | `Everywhere · {count}` | scope option, whole tree | — |

- Formatting: scope counts use `formatNumber` of `useLocale` (provider locale); `tagValue` shows as given, so the consumer formats its counts; both with `Intl.NumberFormat`.

## Examples

7 examples: Default, Condensed, Drill, Disabled, With back link, Client routing, With filter. Each one with its summary and code: [sidebar-menu/examples.md](sidebar-menu/examples.md).
