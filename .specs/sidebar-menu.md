---
name: sidebar-menu
category: navigation
structure: composition
status: implemented
spec_version: 31
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=5993-33335
  node_id: '5993:33335'
checksum: f3556101c93aba9da989043e35b934b2b96ddcc115bd459633bf9c27bd5ed50d
created: 2026-08-03
last_updated: 2026-12-24
---

# SidebarMenu — Component Spec

## Purpose

A vertical, hierarchical navigation menu with no shell or layout of its own, **injected into** a
host (`Sidebar`, or the `ConsoleLayout` / `DocLayout` rail). One compound renders **groups**
of rows under a title, **condensed rows** whose children expand in place behind an indent rail, and
**drill rows** that replace the menu with a second-level menu. Unlike `navigation-menu`, the horizontal
megamenu, this menu is vertical, recursive, and owns a view stack.

Its box model follows Cloudflare Kumo's `Sidebar` (<https://kumo-ui.com/components/sidebar/>):
full-width rows, padding inside the row, indentation as the nested list's `padding-left`. Per
[`migration.md`](../contributing/rules/migration.md) only that _structure_ is adopted; every _value_
is our tokens ([`styling.md`](../contributing/rules/styling.md)). Kumo's raw utilities (`min-h-8.5`,
`rounded-lg`, `gap-2.5`, `pl-7`, `my-3`, a `cubic-bezier` literal) are forbidden by the token rules;
the mapping is in Tokens, the one value with no token in Theme gaps.

## When to use

- Only the navigation tree in `Sidebar` (a drawer included) or the `ConsoleLayout` / `DocLayout` rail, grouped by product or concern (a data hierarchy is a Tree; row actions a DropdownMenu).
- A documentation tree that nests two or three levels and must show its indentation structurally.
- A settings-style area where activating a row replaces the menu with its own, then returns.
- A tree from a manifest or route config: prefer `groups` (same sub-components, no `v-for` recursion in the app).

## When NOT to use

- Horizontal top-of-page navigation with hover-opened panels: `navigation-menu`.
- A menu floating from a trigger: `dropdown-menu` (rows + selection) or `popover` (any content); this is a tree of list rows (shadcn's `SidebarMenu`), not a Radix-style `role="menu"` widget.
- A searchable flat command palette: `command`.
- One collapsible content region that is not navigation: `accordion`.
- Exclusive in-page view switching: `tabs` (or `toggle-group`).
- The shell (brand header, scroll region, user footer): `Sidebar`.
- Navigation inside a page body: never; a route appears once per screen. Page navigation lives in the rail; a resource's pages are its `page-tabs`, its only in-page navigation, at most 7, more becoming sections of one tab's page (rule `azion-ui-navigation-levels`).

## Related

- `sidebar`: the usual host (landmark, scroll region, header/footer); the menu fills its default slot; neither imports the other.
- `sidebar-menu-item`: **is** `SidebarMenu.Item`, reachable both ways and documented here (see Sub-components).
- `navigation-menu`: the horizontal megamenu; see the testid note in Sub-components.
- `accordion`: a **reference only** for the collapse _shape_ (a `:css="false"` `<Transition>` driving `height` in JS; CSS cannot animate to `auto`). A nav group is not an accordion (no heading trigger, single/multiple `type` or roving arrows; its rows are navigation, not panels): `SidebarMenu` must **not** import, wrap, extend or re-export it or its parts. `Group` and `Sub` own their disclosure, timed by `menu/presets/transitions.ts`, not accordion's inline `'height 150ms ease-out'`, a token-rule violation (§ Forbidden in animations).
- `tag`: the optional trailing badge, via `sidebar-menu-item`'s `tagValue`.

## Best practices

- Every `Item` and `Sub` sits in a `Group` or an **inline** `SubContent`, which own the `<ul>` (else an invalid list-less `<li>`). An unlabeled block is a label-less `Group`, in a **drill** `SubContent` too: each drilled level takes groups and labels like the root.
- The host owns width, padding and scrolling (no outer margin). In a page body `azion-ui/no-page-navigation-menu` warns, as does `ConsoleLayout` in development on a repeated rail row.
- Padding lives **inside the row** (`px-(--spacing-sm)`, `--height-row-md`); every `<ul>` is a bare `m-0 list-none p-0 flex flex-col`, so hover spans the width.
- **The rail means parentage, not membership**: only an inline `SubContent` draws it; a `Group` neither draws nor indents.
- Indentation is the nested list's `padding-left`, never a row margin. One step is `--sidebar-menu-indent` = `calc(var(--spacing-sm) + var(--spacing-xs))` (20 px); the 40 px icon column would align a child's label but read as more indentation.
- **One content column, `var(--spacing-sm)`:** group titles, icon **glyphs** (box padded `var(--spacing-2xs)`, centred in `size-8`; a glyph `SubTrigger` is drill only) and icon-less labels (`pl-(--spacing-sm)`) start on it; each nesting shifts it by exactly one `--sidebar-menu-indent`: 12 px on level 1 for all four row types, 32 px on level 2.
- **The rail descends from that column** (`--sidebar-menu-rail-x` = `var(--spacing-sm)`): the elbow is borders, never a glyph or SVG, on the row's `::before` (`w-(--spacing-sm) h-4 -left-(--spacing-sm) border-l border-b border-(--border-default) rounded-bl-(--shape-control)`), the continuation on `::after`, hidden on `:last-child`. It spans `--sidebar-menu-indent - --sidebar-menu-rail-x` to the child **row's left edge**: **the rail lives in the gutter, never under a row.** Its tokens never vary by breakpoint (no `--spacing-lg` / `--spacing-xl`).
- **No icon, no icon box** (else the label leaves the column).
- Hover and active are `::before` / `::after` **ghost layers** ([`component-states.md`](../contributing/rules/component-states.md)): no `transition-colors` on the row root, no `background-color` swap dropping the selected fill.
- `chevron-down` expands in place, `chevron-right` replaces the menu; a **group title has no affordance** and never folds.
- **Type is the `label` family:** rows `.text-label-md` (14 px) `var(--text-default)`; `Back` crumbs `.text-label-sm` `var(--text-muted)`, the current level `.text-label-sm` `var(--text-default)`, by colour, never a weight utility (no 12 px title role; OD-1217-3). Apart from the trail, the first-level group title is the **only** smaller, muted text (`.text-label-sm` `var(--text-muted)`, no overline); depth below shows through indent and rail, never a smaller level, one label class in both render branches.
- **A row's destination is `href` only**; `path`, `to`, `url`, `route` are ignored (the row renders a button). Root `path` is the drill stack (`v-model:path`).
- **Vue Router:** path in `href` (`router.resolve(to).href` if named), `@navigate` as `(event, node) => { event.preventDefault(); router.push(node.href) }`, `active-key` from the route, so the row stays a real link. Skip `preventDefault` when `event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0`.
- **Two levels at most:** level 1 is the root's rows, level 2 what one row owns (`type: 'drill'` or `'inline'`), never a third level or a **sibling group** after the row's group. A group title separates one level's siblings, never the children of a row in another group. The host header (site areas, console products switcher) is the level above. Deeper trees (the indent eats the rail) become level 1 drill rows (rule [`azion-ui-navigation-levels`](../rules/azion-ui-navigation-levels.md)).
  - **Do:** a page with children is a level 1 drill row; its level opens with `Overview`, the row's own page, then one group per kind of child.
  - **Don't:** list its children as more level 1 groups (the docs site until 6.0: `Product UI` holding `Components`, then `Actions`, `Inputs`, … groups): no one can tell the owner.
  - Data-driven mode warns in development on a level 1 group whose rows all route under another level 1 group's row (`/components/button` under `/components`), and on a level 2 row that owns children (a third level); level 2 groups are unchecked (a move would make a third level, so a site header's mega-menu column may list pages under another column's row). Hosts can test with `sidebarMenuShapeProblems` (`lib/menu-shape.ts`).

  ```ts
  // Do: children in the drill level of the row owning them
  const groups = [{ label: 'Product UI', items: [
    { id: '/product-ui', label: 'Get started', href: '/product-ui' },
    { id: 'level:/components', label: 'Components', type: 'drill', groups: [
      { items: [{ id: '/components', label: 'Overview', href: '/components' }] },
      { label: 'Actions', items: [{ id: '/components/button', label: 'Button', href: '/components/button' }] },
      { label: 'Inputs', items: [{ id: '/components/input', label: 'Input', href: '/components/input' }] }
    ] }
  ] }]

  // Don't: "Components" children as sibling groups after its group
  const flattened = [
    { label: 'Product UI', items: [{ id: '/components', label: 'Components', href: '/components' }] },
    { label: 'Actions', items: [{ id: '/components/button', label: 'Button', href: '/components/button' }] }
  ]
  ```

- **A click anywhere on a row that owns children reveals them** (owner, 2026-12-21, OD-1221-1). Prefer no `href`: the row's page is its level's first item. With one, the label also follows its link.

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

## Sub-components

The root ships a **compound API**: an `index.ts` beside `sidebar-menu.vue` attaches every sub-component so
`<SidebarMenu.Group>` / `<SidebarMenu.Sub>` resolve from one import; the standalone imports above remain the
tree-shaking path. Two contexts flow through `provide`/`inject` (`injection-key.ts`): the **root
context** (drill stack, active id, testid) and the **sub context** (open state, ids, nesting
level), so the consumer wires nothing.

`Sub` and `SubTrigger` carry `data-state="open|closed"`, and an inline `SubTrigger`'s arrow carries
`aria-expanded`, which is what makes `SubTrigger` / `SubContent` the correct anatomy names. `Group` is deliberately **not** split
into a Trigger + Content pair: its header is a label and a toggle glyph, nothing arbitrary, so a
`label` prop with a `default` slot fallback is the honest surface and keeps the common case one
element instead of three.

- `sidebar-menu-item/sidebar-menu-item.vue`: `SidebarMenu.Item`, the leaf navigation row. **Moved into this component's folder** (from `navigation/menu-item/`) so it is a real sub-component rather than a sibling reached across folders: it is a part of `SidebarMenu`'s anatomy, and keeping it outside meant its typography and its icon box could drift from the rows it sits beside, which is exactly what happened. Its `./menu-item` export path is unchanged for consumers (the key now points at the new location), as are its props, events, slots and **every default**.
  - **Two changes made to it**, both fixing drift against the rows around it:
    1. The leading icon box renders **only when `icon` is set**. An empty `size-8` box reserved a column the row did not use, pushing an icon-less row's label off the column its siblings hold and leaving the rail anchored to blank space.
    2. Its **two branches now share one label class**. The anchor branch was `.text-label-sm` (12 px) and the button branch `.text-body-sm` (14 px), so the same menu rendered two sizes depending on whether a row happened to carry an `href`: children came out _smaller than their parents_. Both are now `.text-label-md`.
  - Props: `label?: string` (default `''`: visible text of the row), `active?: boolean` (default `false`, marks the page you are on: applies the selected surface and `aria-current="page"`), `disabled?: boolean` (default `false`, blocks interaction), `icon?: string` (default `''`, Azion icon class for the leading glyph; empty renders **no icon box at all**), `href?: string` (default `''`: renders an anchor instead of a button when set on an enabled row), `target?: '_self' | '_blank'` (default `'_self'`, link target when `href` is set), `tagValue?: string` (default `''`, short text rendered in a trailing `Tag`; empty renders none), `tagVariant?: SidebarMenuItemTagVariant` (default unset, brand look of that trailing `Tag`, `primary | accent`), `tagSeverity?: SidebarMenuItemTagSeverity` (default unset, status colour of that `Tag`, `neutral | success | info | warning | danger`, wins over `tagVariant`; with neither set the `Tag` is `info`), `lang?: string` (default `''`, BCP 47 language tag of the label when it differs from the page, such as an English-only name on a translated page; rendered as the `lang` attribute of the label element only, so the row's controls and the locale-catalog strings around it keep the page language; empty renders no attribute).
  - Events: `click`: `(event: MouseEvent, item: { label: string; href: string })`. `item` carries the row's `label` and `href`, identifying which row was activated (event-first per `event-payloads.md`).
  - Slots: `default`: replaces the label text; `tag`: replaces the trailing `Tag` (its presence alone renders the tag region, with or without `tagValue`).
  - **This spec is menu-item's only spec.** It previously carried its own `.specs/menu-item.md`, which is removed with this change: a sub-component of a compound is documented in the compound's spec, the way `sidebar-menu-sub` and `sidebar-menu-group` already are. The `./menu-item` export path stays public, so its API lives here (that is what `build-catalog.mjs` reads to give the path an entry in `catalog.json`).
  - **Deliberately deferred: this release is additive only.** The redesigned row (a `size-3` icon, `var(--primary)` on the selected icon, `var(--border-default)` on the selected surface, the box model below, and `::before` / `::after` ghost layers replacing its root `transition-colors`) is a **visual breaking change** and is therefore **out of scope here**. It lands later as a `spec_version: 2` revision of _this_ spec, on a major. Until then `SidebarMenu` renders today's row: correct behaviour, old visuals.
- `sidebar-menu-group/sidebar-menu-group.vue`: A section that separates rows under a title. Renders a `<section>` (`flex flex-col`) holding a **static** title row (no toggle, no hover surface, not a control) plus the bare `<ul>` that holds the rows. The label is `.text-label-sm` in `var(--text-muted)`: **not** an overline: no uppercasing and no baked-in tracking, so `.text-overline-xs` is deliberately not used. It takes `my-(--spacing-sm)`, dropped to `0` on the first group so the menu does not start with a gap. **It draws no connector rail and applies no indent**: its rows sit flush with an ungrouped row's, because the label already separates the section and the rail means something else (see Best practices).
  - Props: `label?: string` (default `''`: the title text; omit for an unlabeled block), `ariaLabel?: string` (default `''`: accessible name when there is no visible `label`).
  - No `open` model and no `collapsible`: a section is not a disclosure.
  - **A root group plays the rail's own entrance** when the menu mounts with an empty stack and the root's `enterOnMount` is set: the case where the reader travelled _back out_ of a level and the host remounted, leaving the group no rendered off-canvas position to slide from. A group behind a _pushed_ level does not (it should stay put, not animate in behind the level), and a **nested** group never travels on its own: the level carries it.
  - Slots: `default`: the group's rows; `label`: replaces the header text.
- `sidebar-menu-sub/sidebar-menu-sub.vue`: The `<li>` that owns a row plus that row's children. Provides the sub context (open state, generated trigger/content ids, nesting level derived from any ancestor sub) so its trigger and content need no wiring.
  - Props: `defaultOpen?: boolean` (default `false`: initial state when uncontrolled; ignored for `type="drill"`, whose visibility is the root's stack).
  - Model: `open`: `boolean`, default `undefined` (unbound: uncontrolled, starts at `defaultOpen`). Controlled via `v-model:open`; `@update:open` is typed `(value: boolean) => void`.
  - Slots: `default`: exactly one `SubTrigger` and one `SubContent`.
- `sidebar-menu-sub-trigger/sidebar-menu-sub-trigger.vue`: The row that owns children, and a **heading for them**.
  - **Geometry matches `SidebarMenu.Item` exactly**: height, padding (including `py`), gap, 32 px icon box, glyph size, and the unset root font-size that sizes that glyph, so its icon and label columns line up with the leaves around it.
  - **Typography is a row's, not a title's.** Its label is `.text-label-md` in `var(--text-default)`: the same treatment `SidebarMenu.Item` uses. Only a **first-level group title** is allowed to be smaller and muted (`.text-label-sm` in `var(--text-muted)`, the thing that replaced the overline); from there every row is 14 px, a trigger included, however deep it sits. A row that owns children is still a row.
  - **One anatomy, always: a row box holding a LABEL control and an ARROW.** The root is a plain flex **box** (`relative flex h-8 w-full items-center gap-(--spacing-2xs) pr-(--spacing-2xs)`, not interactive), nesting is not an option, since neither an anchor nor a button may contain a button, so the row itself is never the control. **The arrow is always a real `IconButton`**: it is the affordance that says the row owns children, and it must not change shape according to whether the row also has a destination.
  - **The whole row reveals the children, with or without an `href`** (OD-1221-1); `href` decides only whether the label is also a link:
    - **With an `href`** a plain click on the label follows the link **and** reveals the children: a drill row pushes its level, an inline row opens and never closes. The **arrow** reveals them without navigating, and closes an inline row. When only the arrow revealed them, a click on the row of the page the reader was on did nothing. A click that opens a new tab (`metaKey`, `ctrlKey`, `shiftKey`, `altKey`) leaves the menu as it is.
    - **Without one** the label is a `<button>` that **reveals the children too**, so the whole row does. There is no destination to protect, and leaving the arrow as the only live target is a 24 px box (**7 % of the row's area**, with the other 93 % doing nothing) which on a phone reads as a broken menu. This is the shape most containers have (a console module's settings drill, every one of the 28 container rows in the sample's docs tree), so it is the one that must be right by default.
    - `href` is the signal rather than a boolean because it is the same data every other row in this menu uses to say where it goes, and because it makes the behaviour fall out of the tree in data-driven mode: `SidebarMenuNode.href` already exists. It also follows [`root-element.md`](../contributing/rules/root-element.md): the root switches element on a **data** prop, never an `as`/`is` string.
    - The **link** is an `<a href>` carrying `sub.triggerId`, the icon column and the row's typography (`min-w-0 flex-1`, so it fills what the arrow leaves). A real anchor, so middle-click and open-in-new-tab work; the consumer intercepts a plain left click for SPA routing. It announces its activation through `click`, then reveals the children. **A disabled row drops its `href` outright** (an anchor with no destination is not a link) and takes `tabindex="-1"` + `aria-disabled`.
    - The **arrow** is an `IconButton variant="ghost" size="small"` resized to a 24 px box (`size-6!`, 12 px glyph) with an even 4 px inset on the top, bottom and end edges of the 32 px row, on every row. With `type="inline"` it is a rotating `az az-chevron-down` that toggles the sub; with `type="drill"` a static `az az-chevron-right` that pushes the sub onto the root's stack and carries **no** `aria-expanded`: nothing expands, so the attribute would be a lie. Its accessible name is derived, since the glyph alone says nothing: `Expand <label>` / `Collapse <label>` for an inline arrow (it names the state it moves to, which `aria-expanded` then confirms) and `Open <label> menu` for a drill one. It overrides `IconButton`'s ring offset with the menu's own (`ring-offset-1` against `--sidebar-menu-ring-offset`): both with `!`, because they conflict with utilities `IconButton` puts in the same class list, where stylesheet order rather than source order would otherwise decide. Its glyph colour goes through `iconClass` (onto the `i`) for the same reason, and a **disabled** arrow paints no fill (`bg-transparent!`) with `--text-disabled` ink, because `IconButton`'s filled disabled box made the arrow the brightest thing on a row whose label had dimmed away.
    - **`aria-expanded` / `aria-controls` sit on the control that toggles the children, and on exactly one.** With a link that is the arrow, since the link only opens. Without one it is the **label**, so it carries them and the arrow becomes a **redundant pointer affordance** for the same action: `tabindex="-1"` + `aria-hidden="true"`, so it leaves the tab order and the accessibility tree rather than announcing a second control for one thing. A row without an `href` is one tab stop; a linked row is two.
    - **The arrow keys work from the row's own control**: `ArrowRight` expands / pushes without navigating and `ArrowLeft` collapses, so a keyboard reader reaches the children without first tabbing to an arrow.
    - Focus returns, on pop, to the row: its arrow when the label is a link, its label otherwise, also when the level was opened from the icon rail.
  - **An inline trigger carries no icon; a drill trigger may.** An inline row is a separator for the rows it expands _beneath itself_, in their own column: a glyph there competes with the rows it owns, so the column belongs to them and only the arrow sits on the trailing edge. A drill row has nothing beneath it (it **replaces** the menu), so it is read as one of the destinations it is listed among and takes an icon for the same reason they do. The component **enforces** this rather than trusting the caller: `showIcon` is `icon && type === 'drill'`, so an inline trigger handed an `icon` still renders none. When shown, the glyph uses `SidebarMenu.Item`'s own box (32 px, `pl-(--spacing-2xs)`, `size-4` glyph, muted: default on hover) so it lands on the same content column as the leaves around it.
  - **A trigger announces a navigation only when it has one to announce.** In data-driven mode a node with children emits `navigate` `(event, node)` from its **link**, which exists only when the node carries an `href`, so a container that is not a destination emits nothing at all, of either type. Revealing the children from the arrow or the keyboard never emits: that is a move inside the menu, not a navigation.
  - Props: `label?: string` (default `''`: visible row text), `type?: 'inline' | 'drill'` (default `'inline'`, whether children expand in place or replace the menu), `icon?: string` (default `''`, leading glyph; honoured for `type="drill"` only, see above), `href?: string` (default `''`, the row's own destination; the label becomes a link that opens it and reveals the children), `disabled?: boolean` (default `false`, blocks revealing and navigating; suppresses **every** control of the row), `lang?: string` (default `''`, BCP 47 language tag of the label when it differs from the page; rendered as the `lang` attribute of the label element only, never on the arrow, whose accessible name comes from the locale catalog; empty renders no attribute).
  - Events: `click` `(event: MouseEvent, item: { label: string; href: string })`: `item` carries the row's `label` and `href`, as on `SidebarMenu.Item`; the **link** was activated, so it cannot fire on a row with nowhere to go. Declared rather than left to `$attrs` fallthrough: in the split shape the root is a box holding two controls, so a fallthrough listener would sit on that box and fire for the arrow too, making "reveal the children" also trigger the consumer's navigation.
  - Slots: `default`: replaces the label text.
- `sidebar-menu-sub-content/sidebar-menu-sub-content.vue`: The children of a sub, in one of two shapes depending on its trigger's `type`.
  - `type="inline"`: a nested bare `<ul>` (`relative m-0 list-none p-0 flex flex-col`) whose `padding-left` is `--sidebar-menu-indent`, `calc(var(--spacing-sm) + var(--spacing-xs))`, with the connector rail drawn on its `li` children. **Kumo indents with padding alone and draws no rail; we keep the rail**: the one place this component deliberately adds to the reference, because the Figma frame specifies it and it is what makes a three-level docs tree readable.
  - It renders the anchor `SidebarMenu.Back` teleports into, at the top of its own box (see `sidebar-menu-back`).
  - `type="drill"`: **a second-level menu with the same anatomy as the root**, not a flat row list: a `<div role="group">` labelled by its trigger, so it holds `SidebarMenu.Group`s exactly like the root does. It therefore follows the root's composition rule: rows live inside a `SidebarMenu.Group` (an unlabeled one for a flat level), because a `<ul>` here could never contain a group's `<section>`. It mounts only while its sub is on the stack, draws no rail (a pushed level is not indented), and its own mount is the one phase CSS cannot tween, so a `<Transition>` supplies the from-frame. **That Transition must always exist before its child does**, so the level is withheld for one tick after its Teleport becomes renderable and every arrival (a live push and a restored stack alike) takes the same `enter` path. `appear` is deliberately **not** used: the Teleport's target is the root's level host, a ref the root sets in _its_ `onMounted`, which runs after this component's (children mount first), so on a restored stack the Transition and its child would first render together and the appear hooks would not play, making the entrance depend on where the reader happened to come from.
  - A `SidebarMenu.Group` nested inside a drilled level is part of that level and never steps aside on its own: the level slides as one piece. Only a **root-level** group translates out on a push.
  - Slots: `default`: the nested rows.
- `sidebar-menu-back/sidebar-menu-back.vue`: The way out of a drill level, drawn as **one line of the levels above it ending on the current level** (decisions OD-1217-1 and OD-1217-2, the owner's option 21 with `›` separators, without the title under it): `Menu › Product UI › Components`. **It renders inside the current level, not where it is declared:** the level exposes an anchor through the root context and Back teleports into it. That placement is load-bearing on two counts: the level's own slide animates Back for free (no second transition to keep in sync), and Back never occupies the root's flow, so popping cannot shift the menu it returns to. A level claims the anchor when it becomes current and releases it only when it **unmounts**, so a level still sliding out keeps its Back; a pop between levels hands it to the level it landed on. Context-aware: it reads the root's stack and **renders nothing at the root level**, so it can be declared unconditionally, and every host that declares it (`ConsoleLayout`, `DocLayout`, `SiteHeaderSection`, a hand-composed menu) draws the same trail with no work of its own.
  - **The trail.** A `<nav>` named `Menu path` holding an `<ol>`: first the root crumb, named by `label` (the root has no trigger to name itself; falls back to `Menu`), then one crumb per level above the current one, then the current level in `.text-label-sm` and `var(--text-default)` with `aria-current="location"`. Crumbs are `<button type="button">`s in `.text-label-sm` and `var(--text-muted)`, so the whole trail is 12 px (decision OD-1217-3); underlined in `var(--text-default)` on hover; each is 32 px tall (44 px on a coarse pointer) and activating it returns to its level in one step, however deep the reader is. Separators are the `az-chevron-right` glyph, `aria-hidden`, mirrored by the stylesheet under `dir="rtl"`. The trail starts on the rows' text column (its inline-start padding is `--spacing-sm` less the crumb's own `--spacing-2xs`) and spans the level's width, like a row.
  - **One line that scrolls.** The trail never wraps. When it is wider than the level, the `<ol>` scrolls sideways with its scrollbar hidden, and it opens scrolled to its end, so the current level and the level above it show; it scrolls to its end again whenever the stack changes. The hidden part fades out over at most 24 px at the edge it runs past (measured on scroll and resize and written to `--sidebar-menu-back-fade-left` and `--sidebar-menu-back-fade-right` on the list outside the render, swapped under `dir="rtl"`, for one `mask-image` gradient). Every crumb stays reachable: by a sideways scroll or swipe, and by `Tab`, which scrolls the focused crumb into view. A crumb draws its focus ring inside its box (`focus-ring-inset`), so the scroller never clips it. The wrapper carries `mb-(--spacing-sm)` so the trail heads the level rather than reads as its first row.
  - **Focus.** On push, focus moves to the last crumb (the level the reader came from), so `Enter` goes straight back. A crumb returns focus to the row that opened the outermost level it removed.
  - **Icon rail.** In the icon rail Back stays one 32 px chevron that leaves the current level, its text (`Back to <previous level>`, or `Back to <label>` from the first level) kept for screen readers and shown in the sidebar's tooltip, like every other row.
  - **Link mode (`href`).** Per [`root-element.md`](../contributing/rules/root-element.md) the root switches element on a **data** prop: with an `href` Back renders an `<a href>`, without one a `<button type="button">`. A link is a way back to a **page**, not a move inside the menu, so it does not pop: activating it follows the link like any anchor (middle-click and open-in-new-tab work; a host that routes on the client intercepts the plain left click from `click`, which falls through to the anchor), and whatever the route change does to `v-model:path` decides the next level. Because its destination is a page rather than the level below on the stack, a link Back also **renders at the root level**, in its declared place (the `default` slot, ahead of the `groups` tree), where no level exists to host it; when a level is current it teleports into that level exactly like the button. This is the shape of a server-rendered menu that draws one level flat at the root, because a drill level renders through a Teleport only the client has, and still needs its way back to the area above it in the served markup: the docs sidebar is the case (R1-HDOCS-4). A link Back is a single menu row (the chevron in the 32 px icon box, the label after it, the rows' hover and pressed layers, `mb-(--spacing-sm)`), never the trail: it leaves the menu for a page. Its `default` slot is its text; set `label` to name the link's destination.
  - Props: `label?: string` (default `''`: names the menu root, the first crumb of the trail and the rail chevron's destination from the first level, or a link's page), `href?: string` (default `''`: the page Back links to; set, Back renders a single anchor row that follows it instead of the trail, and renders at the root level too).
  - Slots: `default`: replaces the label text.
- `sidebar-menu-filter/sidebar-menu-filter.vue`: **Companion part** (decision OD-1217-5), exported as `./sidebar-menu-filter` and **not attached** to the compound, because it composes `Input`, `IconButton`, `DropdownMenu`, `ToggleGroup` and `ListState` (see [`compound-api.md`](../contributing/rules/compound-api.md) § Companion parts): a menu that never needs it pays nothing. A host turns it on by declaring `<SidebarMenuFilter />` beside `SidebarMenu.Back`. It narrows the rows of a long drill level, searches the whole tree on request, and lets the reader jump to another level of the same parent.
  - **Where it renders.** Like Back it teleports into the current drill level, into a second anchor the level renders under Back's, so it slides with its level and takes no space in the root's flow. It renders only in **data mode** (`groups`), on a drill level that holds **more rows than `threshold`** (top-level rows across the level's groups, default 20), and never in the icon rail. On the root level, a short level or a hand-composed menu it renders nothing, so it can be declared unconditionally.
  - **The row.** A `role="search"` box holding one row: a `medium` `Input` (32 px) with the `az-filter` glyph at its start, the placeholder `Filter…` and the accessible name `Filter <level>`, then, when the parent level holds two or more drill rows, a ghost `medium` `IconButton` (`az-layout-grid`, named `Go to another section`) that opens a `DropdownMenu`. The menu is titled by the parent level's label and lists the parent's drill rows as radio items, the current level checked. Picking another one replaces the current level with it (the stack keeps its depth: `Product UI › Components` becomes `Product UI › Blocks`) with the push slide and focus on the picker; it does not navigate. Under the row, while the query is not empty, the **scope switch**: a `small` `fluid` `ToggleGroup` named `Search scope` with two options, `In <level> · <n>` (the current level, selected by default) and `Everywhere · <n>` (the whole tree), each with its match count, so the reader sees how many matches lie outside the level before switching. Under it a `small` `ListState` (`filtered`, `count` = the rows the chosen scope shows) announces the result count and says `No matches` when nothing matches. The box takes `mb-(--spacing-sm)` like Back. Only the field carries an outline: the picker is ghost, so the row keeps one border colour.
  - **It sits under the Back trail** (decision OD-1218-1, which replaces OD-1217-8). The trail stays above the filter while it shows and while it holds a query, so every level above the current one stays one tap away during a search. The context's `filterShown` flag, which the filter sets when it shows and clears when it unmounts, only decides focus: after a push or a swap, focus goes to the picker button (to the field when there is no picker) instead of the last crumb.
  - **Filtering.** The query lives in the root and applies to the current level only while the scope is `In <level>`: a row stays when its label contains the query, compared without case and without accents; an inline row whose own label misses stays with only its children that match; a group with no row left is dropped, title included. The root clears the query whenever the stack changes (a push, a pop, a swap), so a level never opens pre-filtered; the filter sets the scope back to `In <level>` on the same changes.
  - **Searching everywhere.** With the scope `Everywhere`, the current level shows every leaf row of the whole tree whose label contains the query (same folding), at any depth and under any drill level, in tree order. The rows are grouped by where they live: each group is titled with the path to the row, the labels of the drill levels above it and of its own group joined by `/` (`Product UI / Components / Actions`); the slash points neither way, so the title reads the same in both directions. Drill rows and inline rows that own children are not results: the trail and the picker reach levels, the results reach pages. A result is an ordinary row: it keeps its `href`, `active` state and `navigate` event, so a host that routes on `navigate` needs no change.
  - **Keys.** In the field, `Escape` clears a non-empty query and stops there (an empty field lets `Escape` leave the level as usual); `ArrowLeft` / `ArrowRight` move the caret and never leave the level; `ArrowDown` moves focus to the first row the level shows; `Enter` with a query activates the first matching row. The scope switch is a `ToggleGroup` with its own keys (`Tab` reaches it after the field).
  - Props: `threshold?: number` (default `20`: the filter shows on a drill level holding more rows than this), `placeholder?: string` (default `''`: the field's placeholder; empty uses the locale catalog).
  - Test ids: `sidebar-menu-filter` on the box, `${testId}__input` on the field, `${testId}__picker` on the picker button and `${testId}__scope` on the scope switch.

**Test ids.** The root derives `data-testid="sidebar-menu"` (its own name) and each part its own name (`sidebar-menu-item`, …). The 6.0 rename from `menu` to `sidebar-menu` also ended the old clash with the horizontal `navigation-menu`, whose root used the same `navigation-menu` string.

Resulting layout (no per-component `package.json`: the root `packages/ui/package.json#exports`
resolves every path; `.d.ts` is generated at publish time, never committed):

```
packages/ui/src/components/navigation/
└── sidebar-menu/
    ├── sidebar-menu.vue                    (root; owns the drill stack + data mode, provides root context)
    ├── sidebar-menu-item/                  (a real sub-component)
    │   ├── sidebar-menu-item.vue
    │   └── sidebar-menu-item.test.ts
    ├── index.ts                    (compound: Group / Item / Sub / SubTrigger / SubContent / Back)
    ├── injection-key.ts            (SidebarMenuContext + SidebarMenuSubContext)
    ├── composables/
    │   ├── use-sidebar-menu-context.ts     (throws outside <SidebarMenu>)
    │   └── use-sidebar-menu-sub-context.ts (throws outside <SidebarMenu.Sub>)
    ├── presets/
    │   └── transitions.ts          (height collapse timing; imports duration/curve from animate.js)
    ├── sidebar-menu-group/
    │   └── sidebar-menu-group.vue
    ├── sidebar-menu-sub/
    │   └── sidebar-menu-sub.vue
    ├── sidebar-menu-sub-trigger/
    │   └── sidebar-menu-sub-trigger.vue
    ├── sidebar-menu-sub-content/
    │   └── sidebar-menu-sub-content.vue
    ├── sidebar-menu-back/
    │   └── sidebar-menu-back.vue
    ├── sidebar-menu-filter/
    │   └── sidebar-menu-filter.vue (companion part, not attached to the compound)
    └── lib/
        ├── menu-shape.ts
        └── menu-filter.ts          (level lookup, row count and the row filter)
```

**Scope: additive only.** Every file in the `sidebar-menu/` tree above is **new**. Two existing files are
touched, neither in a way a consumer can observe as a break: `packages/ui/package.json#exports`
by **adding** keys (no existing key changes target), and `sidebar.vue` by **adding one CSS variable**
to its `<nav>` (`--sidebar-menu-ring-offset`, beside the `--sidebar-menu-item-ring-offset` it already sets) so a menu
hosted there rings against the sidebar's surface. No existing prop, default, event, slot or
`data-testid` anywhere in the package is altered, and nothing is deprecated or removed. The release
is a `feat` (minor), never a `feat!`.

Exports to add to `packages/ui/package.json#exports` (flat public names; category lives in the
folder only). 6.0 renamed every key from `./menu*` to `./sidebar-menu*`, with no alias:

```jsonc
"./sidebar-menu": "./src/components/navigation/sidebar-menu/index.ts",
"./sidebar-menu-item": "./src/components/navigation/sidebar-menu/sidebar-menu-item/sidebar-menu-item.vue",
"./sidebar-menu-root": "./src/components/navigation/sidebar-menu/sidebar-menu.vue",
"./sidebar-menu-group": "./src/components/navigation/sidebar-menu/sidebar-menu-group/sidebar-menu-group.vue",
"./sidebar-menu-sub": "./src/components/navigation/sidebar-menu/sidebar-menu-sub/sidebar-menu-sub.vue",
"./sidebar-menu-sub-trigger": "./src/components/navigation/sidebar-menu/sidebar-menu-sub-trigger/sidebar-menu-sub-trigger.vue",
"./sidebar-menu-sub-content": "./src/components/navigation/sidebar-menu/sidebar-menu-sub-content/sidebar-menu-sub-content.vue",
"./sidebar-menu-back": "./src/components/navigation/sidebar-menu/sidebar-menu-back/sidebar-menu-back.vue",
"./sidebar-menu-filter": "./src/components/navigation/sidebar-menu/sidebar-menu-filter/sidebar-menu-filter.vue"
```

The compound `./sidebar-menu` also exports `useSidebarMenuContext` and the `SidebarMenuContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware part; the composable throws outside `<SidebarMenu>`.

## Props

Props below belong to the root `SidebarMenu`. Sub-component props are documented in the
**Sub-components** section above.

Two exported node types describe the data mode:

```ts
export type SidebarMenuNode = {
  id: string
  label: string
  icon?: string
  href?: string
  target?: '_self' | '_blank'
  tagValue?: string
  disabled?: boolean
  type?: 'inline' | 'drill'
  // Marks a row that owns a level as the one holding the current page.
  active?: boolean
  defaultOpen?: boolean
  children?: SidebarMenuNode[]
  // BCP 47 tag of the label when it differs from the page language; passed to the row's `lang` prop.
  lang?: string
  // A drill level is a menu, so it is described by the SAME shape the root takes.
  // `type: 'drill'` only; ignored on an inline row, which is a list and not a level.
  // Takes precedence over `children` when both are set.
  groups?: SidebarMenuGroupNode[]
}

export type SidebarMenuGroupNode = {
  label?: string
  items: SidebarMenuNode[]
}
```

| Prop           | Type                     | Default | Required | JSDoc                                                                                                                                                                                                |
| -------------- | ------------------------ | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `groups`       | `SidebarMenuGroupNode[]` | `[]`    | false    | Data-driven navigation tree; each entry renders through `SidebarMenu.Group` and its items through `SidebarMenu.Item` / `SidebarMenu.Sub`. Composes with the `default` slot rather than replacing it. |
| `activeKey`    | `string`                 | `''`    | false    | Id of the node rendered as active (`aria-current`) in data-driven mode.                                                                                                                              |
| `enterOnMount` | `boolean`                | `false` | false    | Plays the level entrance when the stack is already populated at mount, for a restored stack whose arrival is an entrance rather than a move inside a level the user was already in.                  |
| `ariaLabel`    | `string`                 | `''`    | false    | Accessible name for the navigation region. Empty uses the locale catalog (`SidebarMenu`).                                                                                                            |

The root also owns **`v-model:openKeys`** (`string[]`, default `[]`) the ids of the inline subs
currently open. Expansion belongs to the root, not to each sub, for two reasons: one sub opening
must not disturb another, and a consumer whose shell remounts on navigation (a per-page layout,
say) can persist the list and hand it back, which per-sub local state cannot survive. A sub's
`defaultOpen` seeds the set once per id, so it never fights state the consumer supplied.

## v-model

| Model              | Type       | Default | Emits             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------ | ---------- | ------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:path`     | `string[]` | `[]`    | `update:path`     | Drill stack as ancestor node ids, outermost first; empty at the root. **Persist it across host remounts, and always when a drill row navigates** (most routers remount the shell then), or the level closes on the navigation that opened it. A supplied stack is restored **with label, trigger and entrance**: each drill sub registers both on trigger mount, so the level names itself, `Back` names it, pop refocuses its row, and it _arrives_ (restored-level row in Motion). |
| `v-model:openKeys` | `string[]` | `[]`    | `update:openKeys` | Ids of the open inline subs. Persist it across remounts, or expansion resets and one sub appears to close another.                                                                                                                                                                                                                                                                                                                                                                   |

## Events

| Event      | Payload                                      | Notes                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `navigate` | `(event: MouseEvent, node: SidebarMenuNode)` | A leaf row — or the **label** of a row that owns children, of either type, since such a row is a destination as well as a container — was activated in data-driven mode; `node` is the activated tree node. A row's **arrow** does not emit it: revealing children is a move inside the menu, not a navigation. A node with nothing to point at gives the consumer nothing to route to, which is the consumer's own check. |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                                                                                                 |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The composed anatomy. Rendered **before** the `groups` tree, not instead of it — so a `SidebarMenu.Back` can accompany a data-driven menu, which is the one row `groups` cannot express (a drilled level would otherwise have no pointer route back). |

## Exposed

| Method  | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pop()` | Leaves the current level exactly as `SidebarMenu.Back` does — the leave motion, the stack update through `update:path`, and focus returned to the trigger that owns the level. For a host that renders its own way back outside a level: a server-rendered page that draws its tree at the root (a drill level renders through a Teleport only the client has) and mounts the stack it sits on only when the reader leaves, then pops it. No-op at the root level. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `current page` (the `active` prop), `disabled`
- `data-state`: `open` | `closed` on `Sub`, `SubTrigger`, `SubContent` (never on `Group`).
- `data-type`: `inline` | `drill` on `SubContent` and the `SubTrigger` row box.
- `active` on a `SubTrigger` (or on its node) marks the row whose level holds the current page: its control takes `data-active`, the `--bg-selected` fill and `aria-current="true"` (never `page`: the page is a row inside).
- `data-active` / `data-disabled` mirror `active` / `disabled` on `SidebarMenu.Item` (on the `li` and its link or button, plus `data-icon` with an `icon`; the row styles switch on these, not on class bindings), and `data-disabled` on the `SubTrigger` row box and label.
- `data-level` on `SubContent`: nesting depth for the indent step.
- `data-motion`: `push` | `pop` | `none` on a drill level, so the slide direction is a `data-[motion=…]` variant, not a `:class` ternary (see Motion).
- Filtered: with a `SidebarMenuFilter` query the level shows only matches (or the whole tree's, grouped by path, with scope `Everywhere`); `ListState` announces the count or shows `No matches` (see Sub-components, Filter).
- `data-node-id` on a `Sub` from `groups`: its `SidebarMenuNode.id`, reported by `update:path`.
- Empty (`groups` `[]`, empty slot): renders nothing; the message belongs to the host.
- Not states: `loading`, `error`, `readonly`, `invalid`. The menu fetches nothing: a loading host draws its own `Skeleton` rows and failure; a row is only ever `disabled`.
- Icon rail (only in a `Sidebar` with `collapsible="icon"`, via `inject(SidebarInjectionKey, null)`): `SidebarMenu.Item` carries `data-rail`, its icon centred in a 32 px box, no tag, its label a visually hidden name repeated by a `Tooltip` (hover and focus, toward the inline end, `left` under `rtl`, with the row's `lang`; R4-BA-4). Icon-less `Item`s and inline `SubTrigger`s and `SubContent`s hide; a `Group` title goes screen-reader-only; a drill `SubTrigger` shows its icon in a `Tooltip`, no arrow, and expands the sidebar, then pushes its level (and follows its `href`).

## Motion & Animations

Every piece of this component's motion is **per-phase, open-vs-close, driven by `data-state`**,
which the motion standard ("When to use which pattern") routes through a **`presets/transitions.ts`**
module, _not_ through the catalogued `animate-*` utilities. So `menu/presets/transitions.ts` imports
`duration` / `curve` from the theme and returns the inline `transition`; the transform / height /
opacity themselves stay in Tailwind classes on `data-[…]` variants.

**No catalogued keyframe utility is used by this component.** That is deliberate on two counts: the
catalogued keyframes are fixed-direction entrances with baked-in timing and cannot express a
push-vs-pop pair off one `data-state`; and the catalogued height keyframe (height 0 > auto) would
fight the JS height transition on the very same element. No raw `ms`, no `cubic-bezier` literal, and
no Tailwind default duration or easing utility appears anywhere.

(This section deliberately names no keyframe utility, not even to rule one out: the compliance
check scrapes the whole section for those class names and treats every hit as required.)

The height collapse lives **inside `SubContent`**: the element that mounts and unmounts is the
nested `<ul>`: as a local `:css="false"` `<Transition>` whose `enter` / `leave` hooks drive `height`
and short-circuit on `prefers-reduced-motion`. A `Group` has no collapse at all. Do not import `accordion` (or any of its
sub-components) to get this: see Related.

| Trigger                                                                                                | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Token (from `presets/transitions.ts`)                      | Reduced-motion fallback                                                                        |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| inline sub expands                                                                                     | `height` 0 > content **and `opacity` 0 > 1**, local `:css="false"` `<Transition>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `duration['moderate-01']` · `curve['productive-entrance']` | `prefers-reduced-motion` short-circuit: `done()` immediately, no transition set                |
| inline sub collapses                                                                                   | `height` content > 0 **and `opacity` 1 > 0**, same `<Transition>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `duration['fast-02']` · `curve['productive-exit']`         | same short-circuit in the `leave` hook                                                         |
| drill push: level enters                                                                               | `translate-x` `--spacing-md` > 0 **and `opacity` 0 > 1**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| drill push: level leaves                                                                               | `translate-x` 0 > `-(--spacing-md)` **and `opacity` 1 > 0** on `data-motion="push"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `duration['fast-02']` · `curve['productive-exit']`         | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| drill pop: level enters                                                                                | `translate-x` `-(--spacing-md)` > 0 **and `opacity` 0 > 1** on `data-motion="pop"`, crossfading with the level that leaves                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| drill pop: level leaves                                                                                | `translate-x` 0 > `--spacing-md` **and `opacity` 1 > 0** on `data-motion="pop"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `duration['fast-02']` · `curve['productive-exit']`         | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| **level** restored from `v-model:path`, **with `enterOnMount`** (a level on the stack at first render) | same as _drill push: level enters_: `SubContent` withholds the level for one tick after its Teleport becomes renderable, so it arrives through the ordinary **enter** transition rather than `appear`; the root sets `data-motion="push"` on mount so the surfaces and timing match a real push                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-safe:` on the from-class, so the reduced-motion render never gets the off-canvas frame |
| **root** restored with `enterOnMount` (an _empty_ stack at first render)                               | `translate-x` `-(--spacing-md)` > 0 and `opacity` 0 > 1, played by `appear` on the `<Transition>` in `Group`; the root sets `data-motion="pop"` on mount. The rail arriving is an entrance too: coming back out of a level, the groups have no rendered off-canvas position to tween from, because the host remounted. `Group` **can** use `appear` (unlike `SubContent`) because it is not teleported: it renders in the component's own first render, which is exactly what `appear` covers. It is bound through `v-bind` of an object that carries `appear` only while it applies, **never as a declared `:appear`**: the SSR compiler wraps any Transition that declares `appear` (whatever its runtime value) in a `<template>`, so the served markup of every group would be inert and a server-rendered menu would paint empty until hydration | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-safe:` on the from-class                                                               |
| either, restored **without** `enterOnMount` (the default)                                              | none — the menu renders in place                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | —                                                          | —                                                                                              |

**The direction is derived, not passed.** A menu that mounts inside a level was travelled _into_
(`push`); one that mounts at the root was travelled _back to_ (`pop`). So `enterOnMount` stays a
single boolean: the consumer says only _whether_ this arrival was a journey, never which way.

**A restored entrance is opt-in, and that is not a default chosen for caution.** Only the owner of
the persisted stack can tell the arrivals apart: travelling between levels and moving _within_ the
level the reader is already in both remount the host and both hand back the same `path`, so from
inside this component they are identical. Animating on mount unconditionally replays the entrance
on every navigation inside the level, which reads as the menu re-opening under a reader who never
left it. The consumer therefore sets `enterOnMount` only for an arrival that was travelled to.

**Derive it from the page, not from the control.** A consumer that keys `enterOnMount` to its own
nav row's activation animates only that one route in; the same destination reached from a header
menu, a command palette or a pasted link then arrives unanimated. Comparing the level the page
belongs to against the level of the page before it covers every entry point with one rule, and a
first render is never an entrance, since a cold load arrives already inside rather than travelling
there. A **pop by `SidebarMenu.Back`** needs none of this: it changes no route, so the same instance
handles it and the pop motion plays as usual.

**Every phase moves a short step and fades.** A level travels `--spacing-md` (16 px) while it
fades, not its own width: the full-width slide covered 256 px in 240 ms and read as slow, and the
outgoing level still had to be faded out to hide the residual sliver a padded host leaves on screen.
A short step with the crossfade reaches 0 % opacity before it ends, needs no knowledge of the host's
padding and keeps both layers on screen for 150 ms at most (enter `duration['moderate-01']`, leave
`duration['fast-02']`; the inline collapse is the same pair).

Two structural details are what make the cross-fade read as a push instead of as ghosting, and
both are load-bearing:

1. **The level host is not positioned.** It sits after the groups, so an out-of-flow level would
   resolve its `top` against the host and trail _below_ the menu that replaced it: the outgoing
   level showing under the incoming one was this, not the fade.
2. **The current level carries `z-10` against the leaving level's `z-0`.** An out-of-flow element
   paints above an in-flow sibling by default, which would otherwise put the level being replaced
   on top of the one replacing it.
   | row hover | `::before` ghost layer, `before:transition-opacity` | `duration-fast-02` · `ease-productive-entrance` | `motion-reduce:before:transition-none` |
   | row active | `::after` ghost layer, `after:transition-opacity` | `duration-fast-02` · `ease-productive-entrance` | `motion-reduce:after:transition-none` |
   | inline chevron rotates on open | `transition-transform` | `duration-fast-02` · `ease-productive-entrance` | `motion-reduce:transition-none motion-reduce:transform-none` |

## Tokens

| Region                                                                          | Token                                                  |
| ------------------------------------------------------------------------------- | ------------------------------------------------------ |
| typography (first-level group title, the Back trail's crumbs and current level) | `.text-label-sm`                                       |
| typography (every row: Item, SubTrigger, the Back link and rail row)            | `.text-label-md`                                       |
| surface (row hover)                                                             | `var(--bg-hover)`                                      |
| surface (row selected)                                                          | `var(--bg-selected)`                                   |
| row fill inset (2px gap)                                                        | `border-y border-transparent bg-clip-padding`          |
| border (selected row, connector rail)                                           | `var(--border-default)`                                |
| text (row label)                                                                | `var(--text-default)`                                  |
| text (group label, idle icon)                                                   | `var(--text-muted)`                                    |
| text (disabled row)                                                             | `var(--text-disabled)`                                 |
| icon (selected row)                                                             | `var(--primary)`                                       |
| shape (row, rail elbow)                                                         | `var(--shape-control)`                                 |
| spacing (row padding-x, icon-to-label gap, group-label margin-y, rail column)   | `var(--spacing-sm)`                                    |
| surface (row pressed, `::after` ghost)                                          | `var(--bg-active)`                                     |
| ring                                                                            | `var(--ring-color)`                                    |
| ring offset                                                                     | `var(--bg-canvas)` (host-overridable, see below)       |
| surface while sliding                                                           | `var(--sidebar-menu-slide-surface, var(--bg-surface))` |

Geometry: the Kumo box model re-expressed in our tokens. Every Kumo value in the middle column is
something the token rules forbid in an Azion UI component (arbitrary `p-*`/`gap-*` where a
`spacing.js` token applies, `rounded-lg`, Tailwind default durations, `cubic-bezier`
literals), so the right column is the contract:

| Region                | Kumo                                    | Ours (tokens)                                                                                                                                                                                                                                      |
| --------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| list reset            | `m-0 list-none p-0 flex flex-col`       | adopted as-is — structure, no values                                                                                                                                                                                                               |
| row padding-x         | `px-3` (12 px)                          | `px-(--spacing-sm)` — exact match                                                                                                                                                                                                                  |
| icon-to-label gap     | `gap-2.5` (10 px)                       | `gap-(--spacing-sm)` (12 px) — the Figma value; no 10 px spacing token exists                                                                                                                                                                      |
| group-label margin-y  | `my-3` (12 px)                          | `my-(--spacing-sm)`, top `0` on the first group — exact match                                                                                                                                                                                      |
| row min-height        | `min-h-8.5` (34 px)                     | `--height-row-md` — the theme size scale (checklist § Sizing), and the Figma frame's row height                                                                                                                                                    |
| icon size             | —                                       | `size-3` — theme size scale, matches the Figma 12 px glyph                                                                                                                                                                                         |
| row radius            | `rounded-lg` (8 px)                     | `rounded-(--shape-control)` — the token rules forbid `rounded-lg` and every numeric radius                                                                                                                                                         |
| rail connector column | — (Kumo draws no rail)                  | `var(--spacing-sm)` (12 px) — the elbow's width and its negative offset                                                                                                                                                                            |
| rail elbow height     | —                                       | `h-4` — half the row, so the horizontal leg meets the row's centre line                                                                                                                                                                            |
| nested indent         | `pl-7` (28 px)                          | `ps-[calc(var(--spacing-sm)+var(--spacing-xs))]` (20 px); narrower than our own 40 px icon column, so children sit slightly left of the parent's label rather than on it. Both tokens are breakpoint-fixed, unlike `--spacing-lg` / `--spacing-xl` |
| hover / active        | `hover:bg-*` on the root                | `::before` / `::after` ghost layers on `var(--bg-hover)` / `var(--bg-active)` — the interactive-states standard                                                                                                                                    |
| focus                 | `focus-visible:bg-*`, no ring           | `focus-ring` + `ring-offset-2` on `var(--ring-color)` — the menu-row standard; a visible ring is required by [`accessibility.md`](../contributing/rules/accessibility.md), so our standard wins over the reference                                 |
| motion                | `250ms cubic-bezier(0.77, 0, 0.175, 1)` | `duration` / `curve` from `animate.js` only — see Motion                                                                                                                                                                                           |

**A sliding surface carries a fill, and only while it slides.** Backgroundless layers cannot
occlude one another: cross-sliding two of them through one viewport, you read the leaving layer
through the gaps between the arriving layer's rows: opacity does not help, because opaque _text_
hides nothing. So a surface in motion (`data-motion="push"` or `"pop"`) takes
`var(--sidebar-menu-slide-surface, var(--bg-surface))`, and drops it again at rest. A host on a different
fill sets `--sidebar-menu-slide-surface` to match; at rest the menu is as transparent as it ever was.

The menu paints no background of its own at rest: the host supplies the surface. The focus ring's offset
colour therefore comes from the host through `var(--sidebar-menu-ring-offset, var(--bg-canvas))`, the same
pattern `sidebar.vue` already uses to hand `sidebar-menu-item` its own offset, and `sidebar.vue` now sets
**both** variables on its `<nav>`, so a menu dropped into a `Sidebar` rings against the sidebar's
own fill with nothing to wire. A host on a different surface sets `--sidebar-menu-ring-offset` the same way.

## Theme gaps

The rail is **not** a gap: its column is `var(--spacing-sm)` and its indent is
`calc(var(--spacing-sm) + var(--spacing-xs))`, so the geometry needs no new token and never touches
the breakpoint-responsive `--spacing-lg` / `--spacing-xl`. Kumo's row-to-row hairline (`gap-y-px`),
which keeps two hover surfaces apart, is not needed either: every row insets its fill by 1 px at the
top and bottom (`border-y border-transparent bg-clip-padding forced-colors:border-y-0`), so two filled
rows always show a 2 px gap with no list gap (the "Two filled rows never touch" rule of
[`styling.md`](../contributing/rules/styling.md)).

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

Two further reference values are **conscious mappings, not gaps**: the token rules already dictate the
answer, so no token is missing: Kumo's `min-h-8.5` (34 px) becomes `--height-row-md` (the theme size scale,
and the Figma row height), and its `rounded-lg` (8 px) becomes `var(--shape-control)`, since
`rounded-lg` and every numeric radius are forbidden outright.

## Accessibility (WCAG 2.1 AA)

- Visible focus: the theme's `focus-ring` utility (a 2 px ring in `var(--ring-color)`, browser outline off) with `focus-visible:ring-offset-2` on every row (`SidebarMenu.Item`, `SubTrigger`, `Back`), the menu-row standard of [`styling.md`](../contributing/rules/styling.md); the arrow button inside an inline `SubTrigger` keeps `ring-offset-1` so its ring stays inside the row. The offset colour is handed down by the host through `focus-visible:ring-offset-[var(--sidebar-menu-ring-offset,var(--bg-canvas))]` (`Sidebar` sets `--sidebar-menu-ring-offset` to its surface, like `--sidebar-menu-item-ring-offset`).
- Keyboard map: `Tab` / `Shift+Tab` move between rows; `Enter`/`Space` activates a row, toggles an inline `Sub` or pushes a drill level (a linked label: `Enter` only, which also follows the link); `ArrowRight` expands a collapsed inline `Sub` or pushes a drill level; `ArrowLeft` collapses an expanded inline `Sub`, or pops one drill level below the root; `Escape` pops one drill level. In the `SidebarMenuFilter` field: `Escape` clears a non-empty query before popping, `ArrowLeft` / `ArrowRight` move the caret, `ArrowDown` goes to the first row shown, `Enter` with a query activates the first match.
- ARIA:
  - The root is a container with `role="navigation"` and `aria-label` from `ariaLabel`, never `<nav>` (its host may be a landmark). Under `role="presentation"` / `"none"` it renders no `aria-label`.
  - `Group` is a `<section>` named by its title through `aria-labelledby` (`useId()`), or `aria-label` without a visible title. Its title is text, with **no** `aria-expanded`.
  - An inline `SubTrigger` puts `aria-expanded` + `aria-controls` on **the control that toggles the children** (the arrow when an `href` makes the label a link, else the label), never both. When the label owns them, the arrow is `aria-hidden` + `tabindex="-1"` (a redundant pointer target); an announced one is `Expand <label>` / `Collapse <label>`.
  - A drill `SubTrigger` has **no** `aria-expanded`: it replaces the view. Its announced arrow is `Open <label> menu`. Push focuses the last crumb of the `Back` trail and labels the pushed `<ul>` with the trigger's label; pop refocuses the row (the arrow of a linked row, else the label). A non-current level still mounted for the slide carries **`aria-hidden` and `inert`** together, leaving the accessibility tree and tab order.
  - `Back` is a `<nav aria-label="Menu path">` with an ordered list: each crumb a `<button>` named by its visible text (2.5.3 Label in Name), separators `aria-hidden`, the current level `aria-current="location"`. In the icon rail it is one `<button>` (`Back to <level>`). With an `href` it is an `<a href>` named by its text, tabbable at every level, no `aria-current`: `Enter` follows it, `Space` does not. An unsafe `href` (`javascript:`, `data:`, `//host`) counts as none.
  - An active `SidebarMenu.Item` anchor carries `aria-current="page"`; a disabled row carries `aria-disabled` and leaves the tab order.
  - A label in another language sets `lang` on `SidebarMenu.Item` / `SidebarMenu.SubTrigger` (or its `SidebarMenuNode`), carried by the label element (3.1.2 Language of Parts).
  - The connector rail and chevrons are `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state. The rail (`var(--border-default)`, ≈1.5:1) is decorative, adding nothing the indentation lacks, so 1.4.11 does not apply.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: rows (items and sub-menu triggers) are 32 px on a fine pointer (the Figma `h-button-md`, product-navigation density) and 44 px (`--height-touch`) on a coarse one, full-row width (≥252 px), clearing WCAG 2.5.8's 24×24. The Figma 16×16 group toggle would have failed it; moot, as a group title is no control.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: directional item icons (`directionalIconClass`), the sub-trigger and `SidebarMenuBack` chevrons (`rtl:-scale-x-100`) and the trail separators (directional glyphs, by the stylesheet) mirror.
- Keyboard: the `ArrowRight` / `ArrowLeft` roles in Accessibility swap under `dir="rtl"` (`logicalArrowKey`).
- Motion: drill panels and submenus slide toward the end (`rtl:` variants flip every `translate-x`).
- User data: labels inherit the page direction. `In {label} · {count}` wraps the label in Unicode isolates (U+2068 … U+2069) so it cannot reorder the count; Everywhere path titles join labels with `/`, which points neither way.

## Internationalization

Built-in strings live in the `sidebarMenu` namespace (`src/locales/<bcp47>/sidebar-menu.ts`, en, pt-BR and es); each is a fallback, never a literal in the markup. "Unlabeled" means a row with no label text.

| Key                             | English                 | Used for                                   | Override            |
| ------------------------------- | ----------------------- | ------------------------------------------ | ------------------- |
| `sidebarMenu.label`             | `Menu`                  | root name when `ariaLabel` is empty        | `ariaLabel`         |
| `sidebarMenu.back`              | `Back`                  | rail or link `Back`, no destination name   | `Back` default slot |
| `sidebarMenu.path`              | `Menu path`             | name of the `Back` trail                   | —                   |
| `sidebarMenu.backTo`            | `Back to {label}`       | rail or link `Back` naming its destination | `Back` default slot |
| `sidebarMenu.open`              | `Open submenu`          | drill arrow, unlabeled                     | row `label`         |
| `sidebarMenu.openNamed`         | `Open {label} menu`     | drill arrow                                | row `label`         |
| `sidebarMenu.expand`            | `Expand`                | collapsed inline arrow, unlabeled          | row `label`         |
| `sidebarMenu.expandNamed`       | `Expand {label}`        | collapsed inline arrow                     | row `label`         |
| `sidebarMenu.collapse`          | `Collapse`              | expanded inline arrow, unlabeled           | row `label`         |
| `sidebarMenu.collapseNamed`     | `Collapse {label}`      | expanded inline arrow                      | row `label`         |
| `sidebarMenu.filterPlaceholder` | `Filter…`               | filter placeholder                         | `placeholder`       |
| `sidebarMenu.filterNamed`       | `Filter {label}`        | filter field name                          | —                   |
| `sidebarMenu.switchLevel`       | `Go to another section` | filter level picker name                   | —                   |
| `sidebarMenu.filterScope`       | `Search scope`          | filter scope switch name                   | —                   |
| `sidebarMenu.filterScopeLevel`  | `In {label} · {count}`  | scope option, current level                | —                   |
| `sidebarMenu.filterScopeAll`    | `Everywhere · {count}`  | scope option, whole tree                   | —                   |

- Formatting: scope counts use `formatNumber` of `useLocale` (provider locale); `tagValue` shows as given, so the consumer formats its counts; both with `Intl.NumberFormat`.

## Responsive

- Container queries: none; the menu and every row fill the host's width.
- Narrow host: labels truncate on one line with an ellipsis (icon rail: States).
- Touch: rows are 32 px on a fine pointer, 44 px (`--height-touch`) on a coarse one, full width; the hover ghost layer has no touch meaning.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; at most two fixed indent steps, so a nested label keeps its width.
- Scope switch: a `fluid` `ToggleGroup` splitting the filter's width; a long `In <level> · <n>` wraps in its option, never scrolling sideways; options keep its 44 px coarse-pointer target.

## Performance

- Bundle budget: 22.95 KB gzip for the compound (`sidebar-menu` in `.size-limit.json`) and 22.35 KB for the root alone (`sidebar-menu-root`); every part has its own entry.
- Runtime budget: `sidebar-menu-1k-active` in `perf-budgets.json`: 1,000 rows in 10 groups mount within 855 ms and moving the current page 20 times within 295 ms (host-calibrated), re-rendering at most 8 components per move. An inline `SubContent` mounts its rows only while open.
- `SidebarMenuFilter` has its own entry (`sidebar-menu-filter`, entry-only) re-measured with `ToggleGroup` included. Searching everywhere walks the tree once per keystroke (linear in the rows, no index kept) and renders only the matches; the scope switch shows only while the query is not empty.
- Heavy parts: none. `Tooltip` is used only in the icon rail; no runtime dependency beyond Vue.

## Examples

- Default: a console-style menu inside a `Sidebar` host: two titled `Group`s with an active row.
- Condensed: the `type="inline"` example of `SubTrigger`: a two-level tree with the nested indent rail: condensed rows on level 1 expand their children in place on level 2. `Default` renders flat groups and cannot show the rail's nesting, which is the primary reason this component exists over a flat list of groups.
- Drill: the `type="drill"` example of `SubTrigger`. The view stack is stateful: pushing a level, the `Back` row, and focus restoration on pop cannot be shown by any static args delta.
- WithBackLink: **justified addition.** `SidebarMenu.Back` in link mode (`href`): a level drawn flat at the root, headed by a link back to the area home, the shape a server-rendered menu takes. The Drill example cannot show it, because its Back renders nothing at the root.
- Disabled: a disabled `SidebarMenu.Item` and a disabled `SubTrigger`, demonstrating that activation is suppressed.
- WithFilter: **justified addition.** `SidebarMenuFilter` on a drill level of 26 rows: the field narrows the rows under the Back trail, says when nothing matches, the scope switch searches Blocks and Patterns too, and the grid button jumps to Blocks or Patterns. A companion part with its own behaviour, which no other example renders.
- ClientRouting: **justified addition.** A data-driven tree whose rows carry `href` and whose `@navigate` hands the path to a client-side router (a stand-in for `router.push`) and moves `active-key`; the one documented way to wire Vue Router, which no args delta can show.

`Sizes` is omitted: the component declares no `size` prop, row height is fixed at the Figma
frame's 32 px.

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
