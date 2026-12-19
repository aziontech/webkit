---
title: "Sidebar Menu"
description: "A vertical, hierarchical navigation menu."
import: "@aziontech/ui/sidebar-menu"
structure: composition
stability: ga
url: https://design.azion.run/components/sidebar-menu
md_url: https://design.azion.run/components/sidebar-menu.md
json_url: https://design.azion.run/components/sidebar-menu.json
---

# Sidebar Menu

> A vertical, hierarchical navigation menu. It owns no shell and no layout of its own: it is **injected into** a host built for it (`Sidebar`, or the rail of `ConsoleLayout` and `DocLayout`) and renders three structures through one compound: **groups** that separate rows under a title, **condensed rows** that own children and expand in place behind an indent rail, and **drill rows** that replace the menu with a second-level menu. Unlike `navigation-menu`, the horizontal megamenu, this menu is vertical, recursive, and owns a view stack. Its box model follows Cloudflare Kumo's `Sidebar` (<https://kumo-ui.com/components/sidebar/>): full-width rows, padding inside the row rather than on the list, and indentation carried by the nested list's `padding-left`. Per `migration.md` only that _structure_ is adopted: every _value_ is expressed in our own tokens. Kumo's raw utilities (`min-h-8.5`, `rounded-lg`, `gap-2.5`, `pl-7`, `my-3`, a `cubic-bezier` literal) are all things the token rules forbid outright; the mapping is in Tokens, and the single value with no token behind it is in Theme gaps.

- Import (dot notation): `import SidebarMenu from '@aziontech/ui/sidebar-menu'`
- Root only (tree-shakeable): `import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [sidebar-menu.json](sidebar-menu.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

`Sidebar` already renders the `<nav>` landmark, so the menu inside it gives up **both** halves of its own: `role="presentation"` suppresses the nested landmark, and the accessible name goes with it (the component drops `aria-label` on its own: a presentational element takes no name). In a host that is _not_ a landmark (a drawer, a plain `<div>`) drop the `role` and keep `aria-label`, which is the shape every story below uses.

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
        <SidebarMenu.Item
          label="End User"
          icon="az az-user"
          href="/end-user"
          active
        />
        <SidebarMenu.Item
          label="Web Browser"
          icon="az az-domains"
          href="/web-browser"
        />
      </SidebarMenu.Group>

      <SidebarMenu.Group label="Azion platform">
        <SidebarMenu.Sub default-open>
          <SidebarMenu.SubTrigger
            label="Getting started"
            icon="az az-book"
            type="inline"
          />
          <SidebarMenu.SubContent>
            <SidebarMenu.Item
              label="Installation"
              href="/docs/install"
            />
          </SidebarMenu.SubContent>
        </SidebarMenu.Sub>

        <SidebarMenu.Sub>
          <SidebarMenu.SubTrigger
            label="Settings"
            icon="az az-settings"
            type="drill"
          />
          <SidebarMenu.SubContent>
            <SidebarMenu.Item
              label="General"
              href="/settings/general"
            />
          </SidebarMenu.SubContent>
        </SidebarMenu.Sub>
      </SidebarMenu.Group>
    </SidebarMenu>
  </Sidebar>
</template>
```

Tree-shaking alternative: the standalone root plus each sub-component from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import SidebarMenu from '@aziontech/ui/sidebar-menu-root'
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
</script>
```

## When to use

- Use SidebarMenu only for the navigation tree inside Sidebar, ConsoleLayout or DocLayout; a nested data hierarchy is a Tree, and row actions are a DropdownMenu.
- Any navigation region grouped by product or concern: placed inside `Sidebar` (a drawer included), or the rail of `ConsoleLayout` or `DocLayout`.
- A documentation tree that nests two or three levels and must show its indentation structurally.
- A settings-style area where activating a row should replace the menu with that row's own menu, then return.
- Navigation whose tree comes from a manifest or route config rather than hand-authored markup (use `groups`).

## When not to use

- Horizontal top-of-page navigation with hover-opened panels: use `navigation-menu` instead.
- A menu that floats over the page from a trigger: use `dropdown-menu` (rows + selection) or `popover` (arbitrary content) instead. `SidebarMenu` is a sidebar navigation tree (a `navigation` landmark of list rows, what shadcn calls `SidebarMenu`), not a `role="menu"` widget such as Radix `SidebarMenu` / `DropdownMenu`.
- A searchable flat command palette: use `command` instead.
- A single collapsible content region that is not navigation: use `accordion` instead.
- Mutually exclusive in-page view switching: use `tabs` (or `toggle-group` for a compact control) instead.
- The surrounding shell itself (brand header, scroll region, user footer): that is `Sidebar`; this menu goes inside it.
- Navigation inside a page body: never a `SidebarMenu`. Page navigation lives in the rail, two levels at most, and a page has only its `page-tabs` (rule `azion-ui-navigation-levels`). A resource's own pages are its tabs, at most 7; more pages become sections of one tab's page.

## Do

- Put every `SidebarMenu.Item` and `SidebarMenu.Sub` inside a `SidebarMenu.Group` or an **inline** `SidebarMenu.SubContent`. Those own the `<ul>`; a row outside one is a `<li>` with no list, which is invalid HTML. A group with no `label` is the correct way to express an unlabeled block: including inside a **drill** `SidebarMenu.SubContent`, which is a level container rather than a list precisely so it can hold groups.
- Treat a drilled level as a whole menu, because it is one: give it groups and labels the way the root has them. A second-level nav that is only flat rows is a missed opportunity, not a constraint of the component.
- Let the host own width, padding and scrolling. The menu fills the width it is given and adds no outer margin, so it drops into `Sidebar`, a drawer or the `ConsoleLayout` / `DocLayout` rail unchanged.
- Do not render a `SidebarMenu` inside a page body. Page navigation lives in the rail, two levels at most, and a page has only its tabs; a route appears once per screen. The lint `azion-ui/no-page-navigation-menu` warns on a `SidebarMenu` in a page body, and `ConsoleLayout` warns in development when one repeats a rail row.
- Keep padding **inside the row**, never on the list. Every list (`Group`'s `<ul>`, `SubContent`'s `<ul>`) is a bare `m-0 list-none p-0 flex flex-col`; the row owns `px-(--spacing-sm)` and `min-h-8`. That is what lets a row's hover surface span the full menu width instead of stopping short of a list inset.
- **The rail means parentage, not membership.** It is drawn only by an inline `SidebarMenu.SubContent`, where it ties children to the row above them. A `SidebarMenu.Group` draws none and indents nothing: its label already marks the section, so a rail there would spend the same ink saying something the label has said and dilute what the rail means everywhere else. A grouped row therefore sits flush with an ungrouped one.
- Indentation is the nested list's `padding-left`, not a margin on each row, so the rail, which is drawn relative to that padding box, stays aligned no matter what a row contains.
- One step of nesting is `--sidebar-menu-indent` = `calc(var(--spacing-sm) + var(--spacing-md))` (28 px), the step the reference sidebar uses. It is deliberately **narrower than the row's own icon column** (40 px), which is a chosen trade: a tighter tree, at the cost of a child's label landing slightly left of its parent's rather than aligned with it. Widening it to 40 px would align the columns and read as more indentation.
- **One content column, `var(--spacing-sm)`.** Every row type starts its content on it, whatever the row is: a group title's text, an icon-bearing row's **glyph** (its box pads by `var(--spacing-2xs)`, and the glyph's centring inside a `size-8` box carries it the rest of the way), and an icon-less row's label (a `SubTrigger` without a glyph included) (`pl-(--spacing-sm)` directly). A `SubTrigger` that does carry one (drill only) switches to the icon-bearing inset, so both cases land on the column. Nesting shifts the whole column by exactly one `--sidebar-menu-indent`, so the alignment cascades at every depth. Measured: level 1 content at 12 px for all four row types, level 2 at 40 px.
- **The rail descends from that column**, so `--sidebar-menu-rail-x` is `var(--spacing-sm)`: one value for every parent, not a per-row calculation. The elbow spans from that line to the child **row's left edge** (`--sidebar-menu-indent - --sidebar-menu-rail-x`) and stops there: it must never reach the child's content, because the row's box begins at the indent and its hover and selected surfaces fill that box, so a wider elbow would be drawn underneath them. **The rail lives in the gutter beside the rows, never on top of one.** Every token involved is fixed at all breakpoints, unlike `--spacing-lg` / `--spacing-xl`, which would drift the elbow.
- **A row renders no icon box when it has no icon.** An empty box misreports where the row's content starts, so the label sits off the column its siblings hold and the rail anchors to blank space. This rule is what makes the column hold.
- Hover and active are `::before` / `::after` **ghost layers** per the interactive-states standard (`component-states.md`): never a `transition-colors` on the row root, and never a `background-color` swap that discards the selected fill.
- Pick one affordance per meaning: `chevron-down` expands children in place, `chevron-right` replaces the menu. A **group title carries no affordance at all**: it separates rows without folding them, so it never competes with the rows it labels. Folding belongs to a row, which has a chevron and a rail to say which rows it owns.
- **The menu is typed in the `label` family, not `body`.** A menu row is compact UI text, which is what `.text-label-*` is for. Rows (`SidebarMenu.Item` and `SidebarMenu.SubTrigger`) are `.text-label-md` (14 px) in `var(--text-default)`, while the trail of `SidebarMenu.Back` is path chrome above the rows and reads at 12 px: its crumbs are `.text-label-sm` in `var(--text-muted)` and its current level `.text-label-sm` in `var(--text-default)` (the theme has no 12 px title role, so the current level stands out by colour, never by a weight utility). **Apart from the trail, only the first-level group title is smaller and muted:** `.text-label-sm` (12 px) in `var(--text-muted)`, which replaced the overline and is the one place the menu changes register. Hierarchy below that is carried by the indent and the rail, not by shrinking each level, and a component with two render branches must give both the same label class, or the same menu renders two sizes.
- **A row's destination is `href`, and only `href`.** A `SidebarMenuNode` (and `SidebarMenu.Item` / `SidebarMenu.SubTrigger`) renders as an anchor when it has an `href`; any other key (`path`, `to`, `url`, `route`) is not read, and the row renders as a button with no destination. `path` on the root is a different thing: `v-model:path`, the drill stack.
- **Vue Router:** put the route's path in `href` (for a named route, `router.resolve(to).href`), then take over the click in `@navigate`: `(event, node) => { event.preventDefault(); router.push(node.href) }`, and derive `active-key` from the current route. The row stays a real link (open in a new tab, copy link address) while the router does the navigation. A modified click (Ctrl, ⌘, Shift, middle button) should be left to the browser: skip `preventDefault` when `event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0`.
- Prefer `groups` when the tree is data. Hand-composing a recursive tree with `v-for` means re-implementing recursion in the consuming app; the data path renders through the same sub-components.
- Draw the elbow with borders, not a glyph: `w-(--spacing-sm) h-4 -left-(--spacing-sm) border-l border-b border-(--border-default) rounded-bl-(--shape-control)` on the row's `::before`, and the continuation on its `::after`, hidden on `:last-child`. All tokens, no SVG, and it scales with the row.
- **A sidebar has two levels at most.** Level 1 is the rows of the root; level 2 is what one of those rows owns, in its drill level (`type: 'drill'`) or expanded in place (`type: 'inline'`). A row's children live in that row's own level, never in a third level and never as a **sibling group** listed after the row's group. A group title separates the siblings of one level; it never stands for the children of a row in another group. The header of the host (the areas of a site, the products switcher of a console) is the level above the sidebar, not a sidebar level. See the Do / Don't below and rule [`azion-ui-navigation-levels`](https://github.com/aziontech/webkit/blob/main/rules/azion-ui-navigation-levels.md).
- **Do:** put a page that has children on level 1 as a drill row with an `href`, and list its children in its level, grouped there: the level opens with the page itself (an `Overview` row), then one group per kind of child.
- **Don't:** list a row on level 1 and then its children as more groups of the same level (the docs site's mistake until 6.0: a `Product UI` group holding `Components`, followed by `Actions`, `Inputs`, … groups of every component). Three levels flattened into one list read as peers, and the reader cannot tell which row owns which group.
- In data-driven mode `SidebarMenu` warns in development when the tree breaks this: a group on level 1 whose every row routes under the `href` of a row in another group of level 1 (`/components/button` under `/components`), or a row that owns children on level 2. The groups of level 2 are not checked for this: moving their rows into a drill would make a third level, so a site header's mega-menu column may list the pages under another column's row. The check is `sidebarMenuShapeProblems` in `lib/menu-shape.ts`; a host that builds its tree from data can run it in its own tests.
- Past two levels the indent also eats the rail's readable width; restructure a deeper tree into drill rows on level 1 instead of nesting.
- A drill row navigates **on its one activation**, not through a second target. Splitting the row into a link plus a drill affordance is what costs a second tab stop and nests interactive elements: that shape stays rejected. Instead the single button both pushes the level and emits `navigate`, so the consumer routes to the level's landing page as it opens: one target, one tab stop, and the user never opens a second-level menu while still looking at the page they came from. The landing page is still the first item inside the level, so the level reads complete on its own.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `selected` is now `active`.
- `expanded` is now `openKeys`.
- `activeId` is now `activeKey`.
- On `SidebarMenu.SubTrigger`: `kind` is now `type`.
- On `SidebarMenu.Item`: `selected` is now `active`.
- On `SidebarMenu.Item`: `primary`, `accent` moved to `tagVariant`.

## Related

- [sidebar](sidebar.md): the most common host. It supplies the landmark, the scroll region, and the header/footer; this menu is placed in its default slot. The two are independent: neither imports the other.
- `sidebar-menu-item`: **is** `SidebarMenu.Item`. The existing standalone component, attached to this compound and reachable both ways, and now documented here rather than in a spec of its own. **Two changes are made to it**: an empty icon box no longer renders, and its two branches share one label class. Its wider visual redesign remains a separate, later `spec_version: 2` revision of this spec.
- [navigation-menu](navigation-menu.md): the horizontal megamenu. Different component, different axis; see the testid note in Sub-components.
- [accordion](accordion.md): a **reference only**, for content disclosure rather than navigation. `SidebarMenu` borrows the _shape_ of its collapse (a `:css="false"` `<Transition>` driving `height` in JS, because CSS cannot animate to `auto`) and nothing else. `SidebarMenu` must **not** import, wrap, extend, or re-export `accordion` or any of its sub-components: a nav group is not an accordion, it has no heading-wrapped trigger, no single/multiple `type` model, no roving arrow-key model across items, and its rows are navigation, not panels. `Group` and `Sub` own their disclosure end to end. The timing itself comes from `menu/presets/transitions.ts`, not from accordion (whose inline `'height 150ms ease-out'` literal predates and violates the token rules § Forbidden in animations).
- [tag](tag.md): renders the optional trailing badge on a row via `sidebar-menu-item`'s `tagValue`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `SidebarMenuGroupNode[]` | `[]` | Data-driven navigation tree; each entry renders through `SidebarMenu.Group` and its items through `SidebarMenu.Item` / `SidebarMenu.Sub`. Composes with the `default` slot rather than replacing it. |
| `activeKey` | `string` | `''` | Id of the node rendered as active (`aria-current`) in data-driven mode. |
| `enterOnMount` | `boolean` | `false` | Plays the level entrance when the stack is already populated at mount, for a restored stack whose arrival is an entrance rather than a move inside a level the user was already in. |
| `ariaLabel` | `string` | `''` | Accessible name for the navigation region. Empty uses the locale catalog (`SidebarMenu`). |

Two-way values (`v-model:path`, `v-model:openKeys`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, node: SidebarMenuNode)` | A leaf row — or the **label** of a row that owns children, of either type, since such a row is a destination as well as a container — was activated in data-driven mode; `node` is the activated tree node. A row's **arrow** does not emit it: revealing children is a move inside the menu, not a navigation. A node with nothing to point at gives the consumer nothing to route to, which is the consumer's own check. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The composed anatomy. Rendered **before** the `groups` tree, not instead of it — so a `SidebarMenu.Back` can accompany a data-driven menu, which is the one row `groups` cannot express (a drilled level would otherwise have no pointer route back). |

### Parts

Props, events and slots of each part: [sidebar-menu/api.md](sidebar-menu/api.md).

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
| `v-model:path` | `string[]` | `[]` | `update:path` | `v-model:path` — the drill stack as ancestor node ids, outermost first. Empty at the root level. **Persist it when the host remounts** (and always when a drill row navigates, which remounts the shell in most routers) or the level closes on the very navigation that opened it. A stack supplied this way is restored **with its label, its trigger, and its entrance**: every drill sub announces the first two to the root when its trigger mounts (not only when pushed), so the restored level still names itself in the a11y tree, `SidebarMenu.Back` can still name it as a destination from a deeper level, and popping still returns focus to the row that owns it; and the level _arrives_ rather than simply being there — see the restored-level row in Motion. |
| `v-model:openKeys` | `string[]` | `[]` | `update:openKeys` | `v-model:openKeys` — ids of the inline subs currently open. Persist it when the host remounts, or expansion resets and one sub appearing to close another. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `current page` (the `active` prop), `disabled`
- `data-state` values: `open` | `closed`, on `Sub`, `SubTrigger` and `SubContent`. A `Group` has none: it never closes.
- `data-type` values: `inline` | `drill`, on `SubTrigger` and `SubContent`. On a trigger they sit on its root, which is always the row **box** holding its label control and its arrow.
- `data-active` mirrors the `active` prop on `SidebarMenu.Item` (on the `li` and on its link or button, which also carries `data-disabled` and, with an `icon`, `data-icon`; the row styles switch on these, not on class bindings)
- `data-disabled` mirrors the `disabled` prop on `SidebarMenu.Item` and `SubTrigger` (on the row box and on its label alike, so a test can read it from either)
- `data-level` on `SubContent`: nesting depth, drives the indent step
- Filtered: while `SidebarMenuFilter` holds a query, the current level renders only the matching rows (of the level, or of the whole tree grouped by path when the scope is `Everywhere`), and its `ListState` announces the count or shows `No matches`
- `data-node-id` on a `Sub` rendered from `groups`: carries the `SidebarMenuNode.id` so `update:path` reports real node ids rather than generated ones
- Empty: `groups` is `[]` and the `default` slot is empty: the root renders nothing; the empty message belongs to the host shell, not the menu.
- Not states of this component: `loading`, `error`, `readonly` and `invalid`. The menu draws a tree it is handed and fetches nothing, so a host that loads its tree draws its own placeholder rows (`Skeleton`) and its own failure; a navigation row is never read-only or invalid, only `disabled`.
- Icon rail: inside a `Sidebar` collapsed with `collapsible="icon"` (read from the sidebar context with `inject(SidebarInjectionKey, null)`; a menu anywhere else is unaffected), `SidebarMenu.Item` carries `data-rail`, centres its icon in a 32 px box, renders its label screen-reader-only and shows it in a `Tooltip`, and drops its tag; a `SidebarMenu.Item` without an icon and an inline `SubTrigger` (which never has an icon) are hidden, an inline `SubContent` is hidden, a `Group` title becomes screen-reader-only (it still names the section), and a drill `SubTrigger` shows its icon in a `Tooltip` with no arrow: activating it expands the sidebar, then pushes its level.

## Accessibility

- Keyboard map: `Tab` / `Shift+Tab` move between rows; `Enter`/`Space` activates a row, toggles an inline `Sub`, or pushes a drill level; `ArrowRight` expands a collapsed inline `Sub` or pushes a drill level; `ArrowLeft` collapses an expanded inline `Sub`, or pops one drill level when the current level is not the root; `Escape` pops one drill level. In the `SidebarMenuFilter` field: `Escape` clears a non-empty query before it pops anything, `ArrowLeft` / `ArrowRight` move the caret, `ArrowDown` moves to the first row shown, `Enter` with a query activates the first matching row; the field is named `Filter <level>`, the picker button `Go to another section`, the scope switch `Search scope`, and the result count is announced through `ListState`.
- ARIA:
  - The root renders a plain container with `role="navigation"` and `aria-label` from `ariaLabel`. It does **not** render `<nav>`: the menu is injected into a host that may already be a `<nav>` landmark (`Sidebar` is), and nesting landmarks duplicates them in the landmark list. When the host provides the landmark, the consumer suppresses the role by passing `role="presentation"`, and **the name goes with the role**: the root renders no `aria-label` under `role="presentation"` / `"none"`, because ARIA prohibits naming a presentational element and the a11y tree drops the name anyway. The consumer therefore suppresses the landmark with one attribute rather than remembering to unset `ariaLabel` as well.
  - `Group` is a `<section>` named by its title through `aria-labelledby` (id from `useId()`), or by `aria-label` when there is no visible title. It exposes **no** `aria-expanded` and contains no control: the title is text.
  - An inline `SubTrigger` puts `aria-expanded` + `aria-controls` on **whichever control expands the children** (its arrow when an `href` makes the label a link, the label itself otherwise) and never on both. When the label owns them the arrow is `aria-hidden` + `tabindex="-1"`: a redundant pointer target, not a second announced control. An announced arrow is named `Expand <label>` / `Collapse <label>`, so the state is given twice over: by the name it moves to and by `aria-expanded`.
  - A drill `SubTrigger` carries **no** `aria-expanded` on any control: it replaces the view rather than expanding one. An announced drill arrow is named `Open <label> menu`. On push, focus moves to the last crumb of the level's `Back` trail and the pushed `<ul>` takes `aria-label` from the trigger's label; on pop, focus returns to whichever control pushed it. A level that is not current carries **both `aria-hidden` and `inert`** while it is still mounted for the slide, so it leaves the accessibility tree and the tab order together (the pattern Kumo's `SlidingViews` uses).
  - `Back` is a `<nav aria-label="Menu path">` with an ordered list: each crumb is a `<button>` named by its visible text (2.5.3 Label in Name), the separators are `aria-hidden`, and the current level carries `aria-current="location"`. In the icon rail it is one `<button>` named `Back to <level>`.
  - With an `href`, `Back` is an `<a href>` instead, named the same way by its visible text: a native link, so `Enter` follows it and `Space` does not (the button's `Enter` / `Space` pop does not apply), and it is in the tab order at the root level as at a drilled one. It carries no `aria-current`, because it never points at the page the reader is on.
  - An active `SidebarMenu.Item` rendered as an anchor carries `aria-current="page"`; a disabled row carries `aria-disabled` and is removed from the tab order.
  - In a sidebar icon rail every visible row keeps its label as its accessible name (visually hidden, not removed); the `Tooltip` repeats it on hover and focus toward the inline end (`left` under `rtl`), and takes the row's `lang`, so the rail tooltip of an English-only row on a translated page is marked too.
  - A row whose label is in another language than the page (an English-only area named in a translated menu) sets `lang` on `SidebarMenu.Item` / `SidebarMenu.SubTrigger`, or on its `SidebarMenuNode` in data-driven mode; the label element carries the `lang` attribute so a screen reader switches voice for that name only (3.1.2 Language of Parts).
  - The connector rail and every chevron are `aria-hidden="true"`: decorative, and the indentation already conveys the hierarchy.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: directional item icons mirror (`directionalIconClass`); the sub-trigger chevron and the `SidebarMenuBack` chevron mirror (`rtl:-scale-x-100`); the trail separators are directional glyphs the stylesheet mirrors, so the trail reads right to left.
- Keyboard: `ArrowRight` opens a submenu and `ArrowLeft` closes it (and goes back from a drilled-in panel), swapped under `dir="rtl"` (`logicalArrowKey`).
- Motion: drill-in panels and pop-out submenus slide toward the end (`rtl:` variants flip every `translate-x`).
- User data: row labels are the consumer's text and inherit the page direction; a label in another script than the page sets `lang` on its row (see Accessibility). The level label inside the scope switch's `In {label} · {count}` is wrapped in Unicode isolates (U+2068 … U+2069), so a label in the other direction cannot reorder the count. The path titles of the Everywhere results join labels with ` / `, which points neither way.

## Responsive

- Container queries: none. The menu has no breakpoints of its own: it fills the width its host gives it, and every row is full width.
- Narrow host: labels truncate on one line with an ellipsis; inside a `Sidebar` collapsed to its icon rail (`collapsible="icon"`) the rows draw their icon alone, with the label in a `Tooltip` (see States).
- Touch: rows are 32 px tall on a fine pointer and 44 px (`pointer-coarse:min-h-11`) on a coarse one, full-row width; the hover ghost layer has no touch-only meaning, and the rail tooltip also opens on focus.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the indent is two fixed steps at most (two levels), so a nested label keeps its width.
- Scope switch: a `fluid` `ToggleGroup` that shares the filter's width between its two options; a long `In <level> · <n>` wraps inside its option (`ToggleGroup` labels break anywhere) and never scrolls sideways. Its options take `ToggleGroup`'s own touch target, 44 px on a coarse pointer.

## Internationalization

Built-in strings live in the `sidebarMenu` namespace; each is a fallback, never a literal in the markup.

| Key | English | Used for | Override |
| --- | --- | --- | --- |
| `sidebarMenu.label` | `Menu` | accessible name of the root when `ariaLabel` is empty | `ariaLabel` |
| `sidebarMenu.back` | `Back` | the rail or link `SidebarMenu.Back` with no destination name | the `Back` default slot |
| `sidebarMenu.path` | `Menu path` | accessible name of the `SidebarMenu.Back` trail | — |
| `sidebarMenu.backTo` | `Back to {label}` | the rail or link `SidebarMenu.Back` naming its destination | the `Back` default slot |
| `sidebarMenu.open` | `Open submenu` | announced drill arrow of a row with no label text | the row `label` |
| `sidebarMenu.openNamed` | `Open {label} menu` | announced drill arrow | the row `label` |
| `sidebarMenu.expand` | `Expand` | announced inline arrow, collapsed, of a row with no label text | the row `label` |
| `sidebarMenu.expandNamed` | `Expand {label}` | announced inline arrow, collapsed | the row `label` |
| `sidebarMenu.collapse` | `Collapse` | announced inline arrow, expanded, of a row with no label text | the row `label` |
| `sidebarMenu.collapseNamed` | `Collapse {label}` | announced inline arrow, expanded | the row `label` |
| `sidebarMenu.filterPlaceholder` | `Filter…` | placeholder of the `SidebarMenuFilter` field | `placeholder` |
| `sidebarMenu.filterNamed` | `Filter {label}` | accessible name of the `SidebarMenuFilter` field | — |
| `sidebarMenu.switchLevel` | `Go to another section` | accessible name of the `SidebarMenuFilter` level picker | — |
| `sidebarMenu.filterScope` | `Search scope` | accessible name of the `SidebarMenuFilter` scope switch | — |
| `sidebarMenu.filterScopeLevel` | `In {label} · {count}` | scope option for the current level | — |
| `sidebarMenu.filterScopeAll` | `Everywhere · {count}` | scope option for the whole tree | — |

- Formatting: the counts in the scope switch are formatted with `Intl.NumberFormat` in the provider's locale (`formatNumber` of `useLocale`). A row's `tagValue` is shown as given; a count in it is formatted by the consumer with `Intl.NumberFormat`.
- Language of parts: a row's `lang` (or `SidebarMenuNode.lang`) marks a label in another language than the page.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the side navigation of a console: two titled groups and an active row carrying `aria-current="page"`. A group title is static text: it separates rows without folding them, so it never competes with the rows it labels; folding belongs to a condensed row, which has a chevron and a rail to say which rows it owns. The host supplies the width, the surface and the scrolling; the menu adds no outer margin. Pass a tree to `groups` to switch the same root into data-driven mode: `groups` then renders through these very sub-components, with `navigate` firing per activated leaf.

File: `examples/sidebar-menu/default.vue`

### Types

#### Condensed

Use `SubTrigger` `type="inline"` for documentation navigation, where a row's children open in place under it with a rotating `chevron-down`: rows on level 1, and the rows a condensed row owns expanded on level 2. Expand "Functions" to see a level open in place. Indentation is the nested list's `padding-left`, and each nested list draws the connector rail on its rows: an elbow into the row it points at, plus a continuation line that stops at the last child. A sidebar has two levels at most: a row's children live in its own inline or drill level, never in a third level and never as a sibling group after the row's group. An inline trigger renders no icon, even when handed one. With either type, every row that owns children is a box holding a label control and a transparent `IconButton` arrow; the arrow is always there, because it is the affordance that says the row owns children. What `href` decides is what the label does. Without one (the common case, and these rows) the label reveals the children too, so the whole row does, and the arrow stays as a redundant pointer target (`tabindex="-1"`, `aria-hidden`): left as the only live target it would be 28px, 7% of the row's area, which on a phone reads as a broken menu. With an `href` the label becomes a real link and the arrow alone reveals, so reaching the children does not cost the reader the destination. `aria-expanded` and `aria-controls` always sit on whichever control expands them, never on both, and `ArrowRight` / `ArrowLeft` work from the row with either type.

File: `examples/sidebar-menu/condensed.vue`

#### Drill

Use `SubTrigger` `type="drill"` when a level should replace the menu, such as console settings: a static `chevron-right` that pushes the level and carries no `aria-expanded`, since nothing expands. `icon` is honoured on a drill trigger only. Activate the row to push its level: the whole row, because this row carries no `href` of its own; give it one and the row splits into a link plus an arrow, and only the arrow pushes. The root slides out, the level slides in, focus moves to the Back button, and the level that is not current leaves both the accessibility tree and the tab order. Back is a compact button rather than another full-width row, so the one control that leaves the level does not read as one of the rows inside it, and its text names where it lands: a bare `Back` when that is the unnamed root, `Back to Settings` from a deeper level, or whatever `label` supplies. It is declared once at the root and renders nothing there, so it needs no `v-if`. Popping (Back, `ArrowLeft` or `Escape`) restores focus to the trigger that pushed. The stack is readable as node ids through `v-model:path`.

File: `examples/sidebar-menu/drill.vue`

### States

#### Disabled

Use `disabled` on a row or a trigger the person cannot open yet, beside enabled ones. Both carry `aria-disabled`, drop their hover and active ghost layers, and are out of the tab order; a disabled trigger suppresses every control of the row (it neither reveals nor announces), so its children stay collapsed. Its arrow paints no fill either: `IconButton`'s filled disabled box would make the arrow the brightest thing on a row whose label had dimmed away. A disabled row that would otherwise be a link drops its `href` outright, since an anchor with no destination is not a link.

File: `examples/sidebar-menu/disabled.vue`

### Content

#### With back link

Use `SidebarMenu.Back` with an `href` when a server-rendered menu draws the open level flat at the root and heads it with a way back to the area home. Back is then an anchor to a page instead of a button that leaves a level: it follows the link and does not pop, so it also renders at the root level, where the button renders nothing. A page can swap the live drill menu in after hydration and nothing moves, because the link has the button's look, chevron and label. With no level below it to name, `label` names the destination: `Back to Documentation`.

File: `examples/sidebar-menu/with-back-link.vue`

### Behavior

#### Client routing

Use it to wire Vue Router: every node carries its route path in `href` (the only destination field SidebarMenu reads; `path`, `to` or `url` are not read and lint as `azion-ui/prefer-href-in-menu-node`), so each row stays a real link. `@navigate` calls `event.preventDefault()` and hands `node.href` to the router (here a stand-in for `router.push`), and `active-key` follows the current route. A modified click (Ctrl, ⌘, Shift, middle button) is left to the browser so open-in-new-tab keeps working.

File: `examples/sidebar-menu/client-routing.vue`

#### With filter

Use `SidebarMenuFilter` when a drill level can hold a long list, such as every component of a design system. It shows on a level with more than 20 rows (`threshold`): the field narrows the level's rows as you type under the Back trail, which stays so every level above is one tap away. While you type, the scope switch picks `In Components` or `Everywhere`, with the match count of each: `Everywhere` searches the whole tree and groups the results by their path. `Escape` clears the field, `ArrowDown` moves to the first row and `Enter` opens the first match. When nothing matches, the list says so. The grid button lists the other levels of the parent, so the reader can jump from Components to Blocks without the trail. It is a companion part: import it on its own, beside `SidebarMenu.Back`, and it renders nothing on a short level or in the icon rail.

File: `examples/sidebar-menu/with-filter.vue`
