---
name: sidebar-menu
category: navigation
structure: composition
status: implemented
spec_version: 27
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=5993-33335
  node_id: '5993:33335'
checksum: bbac3e83d033d1c148202460aada8286c3d14d9b5efbca4bff98f6b5aa13a1f2
created: 2026-08-03
last_updated: 2026-12-18
---

# SidebarMenu — Component Spec

## Purpose

A vertical, hierarchical navigation menu. It owns no shell and no layout of its own: it is
**injected into** a host built for it (`Sidebar`, or the rail of `ConsoleLayout` and `DocLayout`) and renders three
structures through one compound: **groups** that separate rows under a title,
**condensed rows** that own children and expand in place behind an indent rail, and **drill rows**
that replace the menu with a second-level menu. Unlike `navigation-menu`, the horizontal
megamenu, this menu is vertical, recursive, and owns a view stack.

Its box model follows Cloudflare Kumo's `Sidebar` (<https://kumo-ui.com/components/sidebar/>):
full-width rows, padding inside the row rather than on the list, and indentation carried by the
nested list's `padding-left`. Per [`migration.md`](../contributing/rules/migration.md) only that
_structure_ is adopted: every _value_ is expressed in our own tokens (see
[`styling.md`](../contributing/rules/styling.md)). Kumo's raw utilities (`min-h-8.5`, `rounded-lg`,
`gap-2.5`, `pl-7`, `my-3`, a `cubic-bezier` literal) are all things the token rules forbid outright; the
mapping is in Tokens, and the single value with no token behind it is in Theme gaps.

## When to use

- Use SidebarMenu only for the navigation tree inside Sidebar, ConsoleLayout or DocLayout; a nested data hierarchy is a Tree, and row actions are a DropdownMenu.
- Any navigation region grouped by product or concern: placed inside `Sidebar` (a drawer included), or the rail of `ConsoleLayout` or `DocLayout`.
- A documentation tree that nests two or three levels and must show its indentation structurally.
- A settings-style area where activating a row should replace the menu with that row's own menu, then return.
- Navigation whose tree comes from a manifest or route config rather than hand-authored markup (use `groups`).

## When NOT to use

- Horizontal top-of-page navigation with hover-opened panels: use `navigation-menu` instead.
- A menu that floats over the page from a trigger: use `dropdown-menu` (rows + selection) or `popover` (arbitrary content) instead. `SidebarMenu` is a sidebar navigation tree (a `navigation` landmark of list rows, what shadcn calls `SidebarMenu`), not a `role="menu"` widget such as Radix `SidebarMenu` / `DropdownMenu`.
- A searchable flat command palette: use `command` instead.
- A single collapsible content region that is not navigation: use `accordion` instead.
- Mutually exclusive in-page view switching: use `tabs` (or `toggle-group` for a compact control) instead.
- The surrounding shell itself (brand header, scroll region, user footer): that is `Sidebar`; this menu goes inside it.
- Navigation inside a page body: never a `SidebarMenu`. Page navigation lives in the rail, two levels at most, and a page has only its `page-tabs` (rule `azion-ui-navigation-levels`). A resource's own pages are its tabs, at most 7; more pages become sections of one tab's page.

## Related

- `sidebar`: the most common host. It supplies the landmark, the scroll region, and the header/footer; this menu is placed in its default slot. The two are independent: neither imports the other.
- `sidebar-menu-item`: **is** `SidebarMenu.Item`. The existing standalone component, attached to this compound and reachable both ways, and now documented here rather than in a spec of its own (see Sub-components). **Two changes are made to it**: an empty icon box no longer renders, and its two branches share one label class. Its wider visual redesign remains a separate, later `spec_version: 2` revision of this spec.
- `navigation-menu`: the horizontal megamenu. Different component, different axis; see the testid note in Sub-components.
- `accordion`: a **reference only**, for content disclosure rather than navigation. `SidebarMenu` borrows the _shape_ of its collapse (a `:css="false"` `<Transition>` driving `height` in JS, because CSS cannot animate to `auto`) and nothing else. `SidebarMenu` must **not** import, wrap, extend, or re-export `accordion` or any of its sub-components: a nav group is not an accordion, it has no heading-wrapped trigger, no single/multiple `type` model, no roving arrow-key model across items, and its rows are navigation, not panels. `Group` and `Sub` own their disclosure end to end. The timing itself comes from `menu/presets/transitions.ts`, not from accordion (whose inline `'height 150ms ease-out'` literal predates and violates the token rules § Forbidden in animations).
- `tag`: renders the optional trailing badge on a row via `sidebar-menu-item`'s `tagValue`.

## Best practices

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
- Hover and active are `::before` / `::after` **ghost layers** per the interactive-states standard ([`component-states.md`](../contributing/rules/component-states.md)): never a `transition-colors` on the row root, and never a `background-color` swap that discards the selected fill.
- Pick one affordance per meaning: `chevron-down` expands children in place, `chevron-right` replaces the menu. A **group title carries no affordance at all**: it separates rows without folding them, so it never competes with the rows it labels. Folding belongs to a row, which has a chevron and a rail to say which rows it owns.
- **The menu is typed in the `label` family, not `body`.** A menu row is compact UI text, which is what `.text-label-*` is for. Rows (`SidebarMenu.Item` and `SidebarMenu.SubTrigger`) are `.text-label-md` (14 px) in `var(--text-default)`, while the trail of `SidebarMenu.Back` is path chrome above the rows and reads at 12 px: its crumbs are `.text-label-sm` in `var(--text-muted)` and its current level `.text-label-sm` in `var(--text-default)` (decision OD-1217-3; the theme has no 12 px title role, so the current level stands out by colour, never by a weight utility). **Apart from the trail, only the first-level group title is smaller and muted:** `.text-label-sm` (12 px) in `var(--text-muted)`, which replaced the overline and is the one place the menu changes register. Hierarchy below that is carried by the indent and the rail, not by shrinking each level, and a component with two render branches must give both the same label class, or the same menu renders two sizes.
- **A row's destination is `href`, and only `href`.** A `SidebarMenuNode` (and `SidebarMenu.Item` / `SidebarMenu.SubTrigger`) renders as an anchor when it has an `href`; any other key (`path`, `to`, `url`, `route`) is not read, and the row renders as a button with no destination. `path` on the root is a different thing: `v-model:path`, the drill stack.
- **Vue Router:** put the route's path in `href` (for a named route, `router.resolve(to).href`), then take over the click in `@navigate`: `(event, node) => { event.preventDefault(); router.push(node.href) }`, and derive `active-key` from the current route. The row stays a real link (open in a new tab, copy link address) while the router does the navigation. A modified click (Ctrl, ⌘, Shift, middle button) should be left to the browser: skip `preventDefault` when `event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0`.
- Prefer `groups` when the tree is data. Hand-composing a recursive tree with `v-for` means re-implementing recursion in the consuming app; the data path renders through the same sub-components.
- Draw the elbow with borders, not a glyph: `w-(--spacing-sm) h-4 -left-(--spacing-sm) border-l border-b border-(--border-default) rounded-bl-(--shape-control)` on the row's `::before`, and the continuation on its `::after`, hidden on `:last-child`. All tokens, no SVG, and it scales with the row.
- **A sidebar has two levels at most.** Level 1 is the rows of the root; level 2 is what one of those rows owns, in its drill level (`type: 'drill'`) or expanded in place (`type: 'inline'`). A row's children live in that row's own level, never in a third level and never as a **sibling group** listed after the row's group. A group title separates the siblings of one level; it never stands for the children of a row in another group. The header of the host (the areas of a site, the products switcher of a console) is the level above the sidebar, not a sidebar level. See the Do / Don't below and rule [`azion-ui-navigation-levels`](../rules/azion-ui-navigation-levels.md).
  - **Do:** put a page that has children on level 1 as a drill row with an `href`, and list its children in its level, grouped there: the level opens with the page itself (an `Overview` row), then one group per kind of child.
  - **Don't:** list a row on level 1 and then its children as more groups of the same level (the docs site's mistake until 6.0: a `Product UI` group holding `Components`, followed by `Actions`, `Inputs`, … groups of every component). Three levels flattened into one list read as peers, and the reader cannot tell which row owns which group.
  - In data-driven mode `SidebarMenu` warns in development when the tree breaks this: a group on level 1 whose every row routes under the `href` of a row in another group of level 1 (`/components/button` under `/components`), or a row that owns children on level 2. The groups of level 2 are not checked for this: moving their rows into a drill would make a third level, so a site header's mega-menu column may list the pages under another column's row. The check is `sidebarMenuShapeProblems` in `lib/menu-shape.ts`; a host that builds its tree from data can run it in its own tests.

  ```ts
  // Do: the children live in the drill level of the row that owns them
  const groups = [
    {
      label: 'Product UI',
      items: [
        { id: '/product-ui', label: 'Get started', href: '/product-ui' },
        {
          id: 'level:/components',
          label: 'Components',
          href: '/components',
          type: 'drill',
          groups: [
            { items: [{ id: '/components', label: 'Overview', href: '/components' }] },
            { label: 'Actions', items: [{ id: '/components/button', label: 'Button', href: '/components/button' }] },
            { label: 'Inputs', items: [{ id: '/components/input', label: 'Input', href: '/components/input' }] }
          ]
        }
      ]
    }
  ]

  // Don't: the children of "Components" listed as sibling groups after its group
  const flattened = [
    {
      label: 'Product UI',
      items: [
        { id: '/product-ui', label: 'Get started', href: '/product-ui' },
        { id: '/components', label: 'Components', href: '/components' }
      ]
    },
    { label: 'Actions', items: [{ id: '/components/button', label: 'Button', href: '/components/button' }] },
    { label: 'Inputs', items: [{ id: '/components/input', label: 'Input', href: '/components/input' }] }
  ]
  ```

- Past two levels the indent also eats the rail's readable width; restructure a deeper tree into drill rows on level 1 instead of nesting.
- A drill row navigates **on its one activation**, not through a second target. Splitting the row into a link plus a drill affordance is what costs a second tab stop and nests interactive elements: that shape stays rejected. Instead the single button both pushes the level and emits `navigate`, so the consumer routes to the level's landing page as it opens: one target, one tab stop, and the user never opens a second-level menu while still looking at the page they came from. The landing page is still the first item inside the level, so the level reads complete on its own.

## Usage

`Sidebar` already renders the `<nav>` landmark, so the menu inside it gives up **both** halves of
its own: `role="presentation"` suppresses the nested landmark, and the accessible name goes with it
(the component drops `aria-label` on its own: a presentational element takes no name). In a host
that is _not_ a landmark (a drawer, a plain `<div>`) drop the `role` and keep `aria-label`, which
is the shape every story below uses.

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

Tree-shaking alternative: the standalone root plus each sub-component from its own entry (no
`Object.assign` compound pulled in):

```vue
<script setup>
  import SidebarMenu from '@aziontech/ui/sidebar-menu-root'
  import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'
  import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'
</script>
```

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
  - **`href` decides what the LABEL does: this is the component's central decision**, and therefore how much of the row reveals the children:
    - **With an `href`** the label is an `<a>` to that destination and the **arrow alone** reveals the children. Reaching them must not cost the reader the destination.
    - **Without one** the label is a `<button>` that **reveals the children too**, so the whole row does. There is no destination to protect, and leaving the arrow as the only live target is a 24 px box (**7 % of the row's area**, with the other 93 % doing nothing) which on a phone reads as a broken menu. This is the shape most containers have (a console module's settings drill, every one of the 28 container rows in the sample's docs tree), so it is the one that must be right by default.
    - `href` is the signal rather than a boolean because it is the same data every other row in this menu uses to say where it goes, and because it makes the behaviour fall out of the tree in data-driven mode: `SidebarMenuNode.href` already exists. It also follows [`root-element.md`](../contributing/rules/root-element.md): the root switches element on a **data** prop, never an `as`/`is` string.
    - The **link** is an `<a href>` carrying `sub.triggerId`, the icon column and the row's typography (`min-w-0 flex-1`, so it fills what the arrow leaves). A real anchor, so middle-click and open-in-new-tab work; the consumer intercepts a plain left click for SPA routing. It announces its activation through `click` and does **nothing else**: it neither expands nor pushes. **A disabled row drops its `href` outright** (an anchor with no destination is not a link) and takes `tabindex="-1"` + `aria-disabled`.
    - The **arrow** is an `IconButton variant="ghost" size="small"` resized to a 24 px box (`size-6!`, 12 px glyph) with an even 4 px inset on the top, bottom and end edges of the 32 px row, on every row. With `type="inline"` it is a rotating `az az-chevron-down` that toggles the sub; with `type="drill"` a static `az az-chevron-right` that pushes the sub onto the root's stack and carries **no** `aria-expanded`: nothing expands, so the attribute would be a lie. Its accessible name is derived, since the glyph alone says nothing: `Expand <label>` / `Collapse <label>` for an inline arrow (it names the state it moves to, which `aria-expanded` then confirms) and `Open <label> menu` for a drill one. It overrides `IconButton`'s ring offset with the menu's own (`ring-offset-1` against `--sidebar-menu-ring-offset`): both with `!`, because they conflict with utilities `IconButton` puts in the same class list, where stylesheet order rather than source order would otherwise decide. Its glyph colour goes through `iconClass` (onto the `i`) for the same reason, and a **disabled** arrow paints no fill (`bg-transparent!`) with `--text-disabled` ink, because `IconButton`'s filled disabled box made the arrow the brightest thing on a row whose label had dimmed away.
    - **`aria-expanded` / `aria-controls` sit on whichever control expands the children, and on exactly one of them.** With a link that is the arrow. Without one the **label** already reveals, so it carries them and the arrow becomes a **redundant pointer affordance** for the same action: `tabindex="-1"` + `aria-hidden="true"`, so it leaves the tab order and the accessibility tree rather than announcing a second control for one thing. One tab stop per row either way.
    - **The arrow keys work from the row's own control**: `ArrowRight` expands / pushes and `ArrowLeft` collapses, so a keyboard reader reaches the children without first tabbing to an arrow.
    - Focus returns, on pop, to **whichever control pushed the level**: the arrow when the label is a link, the label otherwise.
  - **An inline trigger carries no icon; a drill trigger may.** An inline row is a separator for the rows it expands _beneath itself_, in their own column: a glyph there competes with the rows it owns, so the column belongs to them and only the arrow sits on the trailing edge. A drill row has nothing beneath it (it **replaces** the menu), so it is read as one of the destinations it is listed among and takes an icon for the same reason they do. The component **enforces** this rather than trusting the caller: `showIcon` is `icon && type === 'drill'`, so an inline trigger handed an `icon` still renders none. When shown, the glyph uses `SidebarMenu.Item`'s own box (32 px, `pl-(--spacing-2xs)`, `size-4` glyph, muted: default on hover) so it lands on the same content column as the leaves around it.
  - **A trigger announces a navigation only when it has one to announce.** In data-driven mode a node with children emits `navigate` `(event, node)` from its **link**, which exists only when the node carries an `href`, so a container that is not a destination emits nothing at all, of either type. Revealing the children never emits: that is a move inside the menu, not a navigation.
  - Props: `label?: string` (default `''`: visible row text), `type?: 'inline' | 'drill'` (default `'inline'`, whether children expand in place or replace the menu), `icon?: string` (default `''`, leading glyph; honoured for `type="drill"` only, see above), `href?: string` (default `''`, the row's own destination, and the switch between the split and unsplit shapes above), `disabled?: boolean` (default `false`, blocks revealing and navigating; suppresses **every** control of the row), `lang?: string` (default `''`, BCP 47 language tag of the label when it differs from the page; rendered as the `lang` attribute of the label element only, never on the arrow, whose accessible name comes from the locale catalog; empty renders no attribute).
  - Events: `click` `(event: MouseEvent, item: { label: string; href: string })`: `item` carries the row's `label` and `href`, as on `SidebarMenu.Item`; the **link** was activated, so it cannot fire on a row with nowhere to go. Declared rather than left to `$attrs` fallthrough: in the split shape the root is a box holding two controls, so a fallthrough listener would sit on that box and fire for the arrow too, making "reveal the children" also trigger the consumer's navigation.
  - Slots: `default`: replaces the label text.
- `sidebar-menu-sub-content/sidebar-menu-sub-content.vue`: The children of a sub, in one of two shapes depending on its trigger's `type`.
  - `type="inline"`: a nested bare `<ul>` (`relative m-0 list-none p-0 flex flex-col`) whose `padding-left` is `calc(var(--spacing-sm) * 2)`, with the connector rail drawn on its `li` children. **Kumo indents with padding alone and draws no rail; we keep the rail**: the one place this component deliberately adds to the reference, because the Figma frame specifies it and it is what makes a three-level docs tree readable.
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
  - **Searching everywhere.** With the scope `Everywhere`, the current level shows every leaf row of the whole tree whose label contains the query (same folding), at any depth and under any drill level, in tree order. The rows are grouped by where they live: each group is titled with the path to the row, the labels of the drill levels above it and of its own group joined by ` / ` (`Product UI / Components / Actions`); the slash points neither way, so the title reads the same in both directions. Drill rows and inline rows that own children are not results: the trail and the picker reach levels, the results reach pages. A result is an ordinary row: it keeps its `href`, `active` state and `navigate` event, so a host that routes on `navigate` needs no change.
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

| Model              | Type       | Default | Emits             | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | ---------- | ------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:path`     | `string[]` | `[]`    | `update:path`     | `v-model:path` — the drill stack as ancestor node ids, outermost first. Empty at the root level. **Persist it when the host remounts** (and always when a drill row navigates, which remounts the shell in most routers) or the level closes on the very navigation that opened it. A stack supplied this way is restored **with its label, its trigger, and its entrance**: every drill sub announces the first two to the root when its trigger mounts (not only when pushed), so the restored level still names itself in the a11y tree, `SidebarMenu.Back` can still name it as a destination from a deeper level, and popping still returns focus to the row that owns it; and the level _arrives_ rather than simply being there — see the restored-level row in Motion. |
| `v-model:openKeys` | `string[]` | `[]`    | `update:openKeys` | `v-model:openKeys` — ids of the inline subs currently open. Persist it when the host remounts, or expansion resets and one sub appearing to close another.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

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
- `data-state` values: `open` | `closed`, on `Sub`, `SubTrigger` and `SubContent`. A `Group` has none: it never closes.
- `data-type` values: `inline` | `drill`, on `SubTrigger` and `SubContent`. On a trigger they sit on its root, which is always the row **box** holding its label control and its arrow.
- `data-active` mirrors the `active` prop on `SidebarMenu.Item` (on the `li` and on its link or button, which also carries `data-disabled` and, with an `icon`, `data-icon`; the row styles switch on these, not on class bindings)
- `data-disabled` mirrors the `disabled` prop on `SidebarMenu.Item` and `SubTrigger` (on the row box and on its label alike, so a test can read it from either)
- `data-level` on `SubContent`: nesting depth, drives the indent step
- `data-motion` values: `push` | `pop` | `none`, on a drill level, so the direction of the slide is a Tailwind `data-[motion=…]` variant instead of a `:class` ternary (see Motion)
- Filtered: while `SidebarMenuFilter` holds a query, the current level renders only the matching rows (of the level, or of the whole tree grouped by path when the scope is `Everywhere`), and its `ListState` announces the count or shows `No matches` (see the Filter sub-component)
- `data-node-id` on a `Sub` rendered from `groups`: carries the `SidebarMenuNode.id` so `update:path` reports real node ids rather than generated ones
- Empty: `groups` is `[]` and the `default` slot is empty: the root renders nothing; the empty
  message belongs to the host shell, not the menu.
- Not states of this component: `loading`, `error`, `readonly` and `invalid`. The menu draws a tree
  it is handed and fetches nothing, so a host that loads its tree draws its own placeholder rows
  (`Skeleton`) and its own failure; a navigation row is never read-only or invalid, only `disabled`.
- Icon rail: inside a `Sidebar` collapsed with `collapsible="icon"` (read from the sidebar context
  with `inject(SidebarInjectionKey, null)`; a menu anywhere else is unaffected), `SidebarMenu.Item` carries
  `data-rail`, centres its icon in a 32 px box, renders its label screen-reader-only and shows it in
  a `Tooltip`, and drops its tag; a `SidebarMenu.Item` without an icon and an
  inline `SubTrigger` (which never has an icon) are hidden, an inline `SubContent` is hidden, a
  `Group` title becomes screen-reader-only (it still names the section), and a drill `SubTrigger`
  shows its icon in a `Tooltip` with no arrow: activating it expands the sidebar, then pushes its
  level.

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

| Trigger                                                                                                | Animation / Transition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Token (from `presets/transitions.ts`)                      | Reduced-motion fallback                                                                        |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| inline sub expands                                                                                     | `height` 0 > content **and `opacity` 0 > 1**, local `:css="false"` `<Transition>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `duration['moderate-01']` · `curve['productive-entrance']` | `prefers-reduced-motion` short-circuit: `done()` immediately, no transition set               |
| inline sub collapses                                                                                   | `height` content > 0 **and `opacity` 1 > 0**, same `<Transition>`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `duration['fast-02']` · `curve['productive-exit']`     | same short-circuit in the `leave` hook                                                         |
| drill push: level enters                                                                              | `translate-x` `--spacing-md` > 0 **and `opacity` 0 > 1**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| drill push: level leaves                                                                              | `translate-x` 0 > `-(--spacing-md)` **and `opacity` 1 > 0** on `data-motion="push"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `duration['fast-02']` · `curve['productive-exit']`     | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| drill pop: level enters                                                                               | `translate-x` `-(--spacing-md)` > 0 **and `opacity` 0 > 1** on `data-motion="pop"`, crossfading with the level that leaves                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| drill pop: level leaves                                                                               | `translate-x` 0 > `--spacing-md` **and `opacity` 1 > 0** on `data-motion="pop"`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `duration['fast-02']` · `curve['productive-exit']`     | `motion-reduce:transition-none motion-reduce:transform-none`                                   |
| **level** restored from `v-model:path`, **with `enterOnMount`** (a level on the stack at first render) | same as _drill push: level enters_: `SubContent` withholds the level for one tick after its Teleport becomes renderable, so it arrives through the ordinary **enter** transition rather than `appear`; the root sets `data-motion="push"` on mount so the surfaces and timing match a real push                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-safe:` on the from-class, so the reduced-motion render never gets the off-canvas frame |
| **root** restored with `enterOnMount` (an _empty_ stack at first render)                               | `translate-x` `-(--spacing-md)` > 0 and `opacity` 0 > 1, played by `appear` on the `<Transition>` in `Group`; the root sets `data-motion="pop"` on mount. The rail arriving is an entrance too: coming back out of a level, the groups have no rendered off-canvas position to tween from, because the host remounted. `Group` **can** use `appear` (unlike `SubContent`) because it is not teleported: it renders in the component's own first render, which is exactly what `appear` covers. It is bound through `v-bind` of an object that carries `appear` only while it applies, **never as a declared `:appear`**: the SSR compiler wraps any Transition that declares `appear` (whatever its runtime value) in a `<template>`, so the served markup of every group would be inert and a server-rendered menu would paint empty until hydration | `duration['moderate-01']` · `curve['productive-entrance']` | `motion-safe:` on the from-class                                                               |
| either, restored **without** `enterOnMount` (the default)                                              | none — the menu renders in place                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | —                                                          | —                                                                                              |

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

| Region                                                                        | Token                                                  |
| ----------------------------------------------------------------------------- | ------------------------------------------------------ |
| typography (first-level group title, the Back trail's crumbs and current level) | `.text-label-sm`                                       |
| typography (every row: Item, SubTrigger, the Back link and rail row)          | `.text-label-md`                                       |
| surface (row hover)                                                           | `var(--bg-hover)`                                      |
| surface (row selected)                                                        | `var(--bg-selected)`                                   |
| row fill inset (2px gap)                                                      | `border-y border-transparent bg-clip-padding`          |
| border (selected row, connector rail)                                         | `var(--border-default)`                                |
| text (row label)                                                              | `var(--text-default)`                                  |
| text (group label, idle icon)                                                 | `var(--text-muted)`                                    |
| text (disabled row)                                                           | `var(--text-disabled)`                                 |
| icon (selected row)                                                           | `var(--primary)`                                       |
| shape (row, rail elbow)                                                       | `var(--shape-control)`                                 |
| spacing (row padding-x, icon-to-label gap, group-label margin-y, rail column) | `var(--spacing-sm)`                                    |
| surface (row pressed, `::after` ghost)                                        | `var(--bg-active)`                                     |
| ring                                                                          | `var(--ring-color)`                                    |
| ring offset                                                                   | `var(--bg-canvas)` (host-overridable, see below)       |
| surface while sliding                                                         | `var(--sidebar-menu-slide-surface, var(--bg-surface))` |

Geometry: the Kumo box model re-expressed in our tokens. Every Kumo value in the middle column is
something the token rules forbid in an Azion UI component (arbitrary `p-*`/`gap-*` where a
`spacing.js` token applies, `rounded-lg`, Tailwind default durations, `cubic-bezier`
literals), so the right column is the contract:

| Region                | Kumo                                    | Ours (tokens)                                                                                                                                                                                                                                                                     |
| --------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| list reset            | `m-0 list-none p-0 flex flex-col`       | adopted as-is — structure, no values                                                                                                                                                                                                                                              |
| row padding-x         | `px-3` (12 px)                          | `px-(--spacing-sm)` — exact match                                                                                                                                                                                                                                                 |
| icon-to-label gap     | `gap-2.5` (10 px)                       | `gap-(--spacing-sm)` (12 px) — the Figma value; no 10 px spacing token exists                                                                                                                                                                                                     |
| group-label margin-y  | `my-3` (12 px)                          | `my-(--spacing-sm)`, top `0` on the first group — exact match                                                                                                                                                                                                                     |
| row min-height        | `min-h-8.5` (34 px)                     | `min-h-8` — the theme size scale (checklist § Sizing), and the Figma frame's row height                                                                                                                                                                                           |
| icon size             | —                                       | `size-3` — theme size scale, matches the Figma 12 px glyph                                                                                                                                                                                                                        |
| row radius            | `rounded-lg` (8 px)                     | `rounded-(--shape-control)` — the token rules forbid `rounded-lg` and every numeric radius                                                                                                                                                                                        |
| rail connector column | — (Kumo draws no rail)                  | `var(--spacing-sm)` (12 px) — the elbow's width and its negative offset                                                                                                                                                                                                           |
| rail elbow height     | —                                       | `h-4` — half the row, so the horizontal leg meets the row's centre line                                                                                                                                                                                                           |
| nested indent         | `pl-7` (28 px)                          | `pl-[calc(var(--spacing-sm)+var(--spacing-md))]` (**28 px — matched to the reference**); narrower than our own 40 px icon column, so children sit slightly left of the parent's label rather than on it. Both tokens are breakpoint-fixed, unlike `--spacing-lg` / `--spacing-xl` |
| hover / active        | `hover:bg-*` on the root                | `::before` / `::after` ghost layers on `var(--bg-hover)` / `var(--bg-active)` — the interactive-states standard                                                                                                                                                                   |
| focus                 | `focus-visible:bg-*`, no ring           | `focus-ring` + `ring-offset-2` on `var(--ring-color)` — the menu-row standard; a visible ring is required by [`accessibility.md`](../contributing/rules/accessibility.md), so our standard wins over the reference                                                                |
| motion                | `250ms cubic-bezier(0.77, 0, 0.175, 1)` | `duration` / `curve` from `animate.js` only — see Motion                                                                                                                                                                                                                          |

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
`calc(var(--spacing-sm) + var(--spacing-md))`, so the geometry needs no new token and never touches
the breakpoint-responsive `--spacing-lg` / `--spacing-xl`. Kumo's row-to-row hairline (`gap-y-px`),
which keeps two hover surfaces apart, is not needed either: every row insets its fill by 1 px at the
top and bottom (`border-y border-transparent bg-clip-padding forced-colors:border-y-0`), so two filled
rows always show a 2 px gap with no list gap (the "Two filled rows never touch" rule of
[`styling.md`](../contributing/rules/styling.md)).

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

Two further reference values are **conscious mappings, not gaps**: the token rules already dictate the
answer, so no token is missing: Kumo's `min-h-8.5` (34 px) becomes `min-h-8` (the theme size scale,
and the Figma row height), and its `rounded-lg` (8 px) becomes `var(--shape-control)`, since
`rounded-lg` and every numeric radius are forbidden outright.

## Accessibility (WCAG 2.1 AA)

- Visible focus: the theme's `focus-ring` utility (a 2 px ring in `var(--ring-color)`, browser outline off) with `focus-visible:ring-offset-2` on every row (`SidebarMenu.Item`, `SubTrigger`, `Back`), the menu-row standard of [`styling.md`](../contributing/rules/styling.md); the arrow button inside an inline `SubTrigger` keeps `ring-offset-1` so its ring stays inside the row. The offset colour is handed down by the host through `focus-visible:ring-offset-[var(--sidebar-menu-ring-offset,var(--bg-canvas))]` (`Sidebar` sets `--sidebar-menu-ring-offset` to its own surface, mirroring the existing `--sidebar-menu-item-ring-offset` pattern).
- Keyboard map: `Tab` / `Shift+Tab` move between rows; `Enter`/`Space` activates a row, toggles an inline `Sub`, or pushes a drill level; `ArrowRight` expands a collapsed inline `Sub` or pushes a drill level; `ArrowLeft` collapses an expanded inline `Sub`, or pops one drill level when the current level is not the root; `Escape` pops one drill level. In the `SidebarMenuFilter` field: `Escape` clears a non-empty query before it pops anything, `ArrowLeft` / `ArrowRight` move the caret, `ArrowDown` moves to the first row shown, `Enter` with a query activates the first matching row; the field is named `Filter <level>`, the picker button `Go to another section`, the scope switch `Search scope`, and the result count is announced through `ListState`.
- ARIA:
  - The root renders a plain container with `role="navigation"` and `aria-label` from `ariaLabel`. It does **not** render `<nav>`: the menu is injected into a host that may already be a `<nav>` landmark (`Sidebar` is), and nesting landmarks duplicates them in the landmark list. When the host provides the landmark, the consumer suppresses the role by passing `role="presentation"`, and **the name goes with the role**: the root renders no `aria-label` under `role="presentation"` / `"none"`, because ARIA prohibits naming a presentational element and the a11y tree drops the name anyway. The consumer therefore suppresses the landmark with one attribute rather than remembering to unset `ariaLabel` as well.
  - `Group` is a `<section>` named by its title through `aria-labelledby` (id from `useId()`), or by `aria-label` when there is no visible title. It exposes **no** `aria-expanded` and contains no control: the title is text.
  - An inline `SubTrigger` puts `aria-expanded` + `aria-controls` on **whichever control expands the children** (its arrow when an `href` makes the label a link, the label itself otherwise) and never on both. When the label owns them the arrow is `aria-hidden` + `tabindex="-1"`: a redundant pointer target, not a second announced control. An announced arrow is named `Expand <label>` / `Collapse <label>`, so the state is given twice over: by the name it moves to and by `aria-expanded`.
  - A drill `SubTrigger` carries **no** `aria-expanded` on any control: it replaces the view rather than expanding one. An announced drill arrow is named `Open <label> menu`. On push, focus moves to the last crumb of the level's `Back` trail and the pushed `<ul>` takes `aria-label` from the trigger's label; on pop, focus returns to whichever control pushed it. A level that is not current carries **both `aria-hidden` and `inert`** while it is still mounted for the slide, so it leaves the accessibility tree and the tab order together (the pattern Kumo's `SlidingViews` uses).
  - `Back` is a `<nav aria-label="Menu path">` with an ordered list: each crumb is a `<button>` named by its visible text (2.5.3 Label in Name), the separators are `aria-hidden`, and the current level carries `aria-current="location"`. In the icon rail it is one `<button>` named `Back to <level>`.
  - With an `href`, `Back` is an `<a href>` instead, named the same way by its visible text: a native link, so `Enter` follows it and `Space` does not (the button's `Enter` / `Space` pop does not apply), and it is in the tab order at the root level as at a drilled one. It carries no `aria-current`, because it never points at the page the reader is on.
  - An active `SidebarMenu.Item` rendered as an anchor carries `aria-current="page"`; a disabled row carries `aria-disabled` and is removed from the tab order.
  - In a sidebar icon rail every visible row keeps its label as its accessible name (visually hidden, not removed); the `Tooltip` repeats it on hover and focus toward the inline end (`left` under `rtl`), and takes the row's `lang`, so the rail tooltip of an English-only row on a translated page is marked too (R4-BA-4).
  - A row whose label is in another language than the page (an English-only area named in a translated menu) sets `lang` on `SidebarMenu.Item` / `SidebarMenu.SubTrigger`, or on its `SidebarMenuNode` in data-driven mode; the label element carries the `lang` attribute so a screen reader switches voice for that name only (3.1.2 Language of Parts).
  - The connector rail and every chevron are `aria-hidden="true"`: decorative, and the indentation already conveys the hierarchy.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state. The rail (`var(--border-default)`, ≈1.5:1) is exempt: it is decorative and carries no information the indentation does not, so 1.4.11 does not apply.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: rows are 32 px tall on a fine pointer, matching the Figma frame's `h-button-md` and the density a product navigation needs, and 44 px (`pointer-coarse:min-h-11`) on a coarse pointer, items and sub-menu triggers alike. Every target is full-row width (≥252 px), so all clear WCAG 2.5.8's 24×24 minimum. The Figma frame's 16×16 group toggle would have failed that minimum; it is moot here, because a group title is not a control at all.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: directional item icons mirror (`directionalIconClass`); the sub-trigger chevron and the `SidebarMenuBack` chevron mirror (`rtl:-scale-x-100`); the trail separators are directional glyphs the stylesheet mirrors, so the trail reads right to left.
- Keyboard: `ArrowRight` opens a submenu and `ArrowLeft` closes it (and goes back from a drilled-in panel), swapped under `dir="rtl"` (`logicalArrowKey`).
- Motion: drill-in panels and pop-out submenus slide toward the end (`rtl:` variants flip every `translate-x`).
- User data: row labels are the consumer's text and inherit the page direction; a label in another script than the page sets `lang` on its row (see Accessibility). The level label inside the scope switch's `In {label} · {count}` is wrapped in Unicode isolates (U+2068 … U+2069), so a label in the other direction cannot reorder the count. The path titles of the Everywhere results join labels with ` / `, which points neither way.

## Internationalization

Built-in strings live in the `sidebarMenu` namespace (`src/locales/<bcp47>/sidebar-menu.ts`, en, pt-BR and es); each is a fallback, never a literal in the markup.

| Key                         | English             | Used for                                                       | Override                |
| --------------------------- | ------------------- | -------------------------------------------------------------- | ----------------------- |
| `sidebarMenu.label`         | `Menu`              | accessible name of the root when `ariaLabel` is empty          | `ariaLabel`             |
| `sidebarMenu.back`          | `Back`              | the rail or link `SidebarMenu.Back` with no destination name   | the `Back` default slot |
| `sidebarMenu.path`          | `Menu path`         | accessible name of the `SidebarMenu.Back` trail                | —                       |
| `sidebarMenu.backTo`        | `Back to {label}`   | the rail or link `SidebarMenu.Back` naming its destination     | the `Back` default slot |
| `sidebarMenu.open`          | `Open submenu`      | announced drill arrow of a row with no label text              | the row `label`         |
| `sidebarMenu.openNamed`     | `Open {label} menu` | announced drill arrow                                          | the row `label`         |
| `sidebarMenu.expand`        | `Expand`            | announced inline arrow, collapsed, of a row with no label text | the row `label`         |
| `sidebarMenu.expandNamed`   | `Expand {label}`    | announced inline arrow, collapsed                              | the row `label`         |
| `sidebarMenu.collapse`      | `Collapse`          | announced inline arrow, expanded, of a row with no label text  | the row `label`         |
| `sidebarMenu.collapseNamed` | `Collapse {label}`  | announced inline arrow, expanded                               | the row `label`         |
| `sidebarMenu.filterPlaceholder` | `Filter…`       | placeholder of the `SidebarMenuFilter` field                   | `placeholder`           |
| `sidebarMenu.filterNamed`   | `Filter {label}`    | accessible name of the `SidebarMenuFilter` field               | —                       |
| `sidebarMenu.switchLevel`   | `Go to another section` | accessible name of the `SidebarMenuFilter` level picker    | —                       |
| `sidebarMenu.filterScope`   | `Search scope`      | accessible name of the `SidebarMenuFilter` scope switch        | —                       |
| `sidebarMenu.filterScopeLevel` | `In {label} · {count}` | scope option for the current level                     | —                       |
| `sidebarMenu.filterScopeAll` | `Everywhere · {count}` | scope option for the whole tree                          | —                       |

- Formatting: the counts in the scope switch are formatted with `Intl.NumberFormat` in the provider's locale (`formatNumber` of `useLocale`). A row's `tagValue` is shown as given; a count in it is formatted by the consumer with `Intl.NumberFormat`.
- Language of parts: a row's `lang` (or `SidebarMenuNode.lang`) marks a label in another language than the page.

## Responsive

- Container queries: none. The menu has no breakpoints of its own: it fills the width its host gives it, and every row is full width.
- Narrow host: labels truncate on one line with an ellipsis; inside a `Sidebar` collapsed to its icon rail (`collapsible="icon"`) the rows draw their icon alone, with the label in a `Tooltip` (see States).
- Touch: rows are 32 px tall on a fine pointer and 44 px (`pointer-coarse:min-h-11`) on a coarse one, full-row width; the hover ghost layer has no touch-only meaning, and the rail tooltip also opens on focus.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the indent is two fixed steps at most (two levels), so a nested label keeps its width.
- Scope switch: a `fluid` `ToggleGroup` that shares the filter's width between its two options; a long `In <level> · <n>` wraps inside its option (`ToggleGroup` labels break anywhere) and never scrolls sideways. Its options take `ToggleGroup`'s own touch target, 44 px on a coarse pointer.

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
