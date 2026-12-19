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

> A vertical, hierarchical navigation menu. It owns no shell and no layout of its own: it is **injected into** a host built for it (`Sidebar`, or the rail of `ConsoleLayout` and `DocLayout`) and renders three structures through one compound: **groups** that separate rows under a title, **condensed rows** that own children and expand in place behind an indent rail, and **drill rows** that replace the menu with a second-level menu.

- Import (dot notation): `import SidebarMenu from '@aziontech/ui/sidebar-menu'`
- Root only (tree-shakeable): `import SidebarMenuRoot from '@aziontech/ui/sidebar-menu-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [sidebar-menu.json](sidebar-menu.json)

How it works, in full: [sidebar-menu/api.md](sidebar-menu/api.md#overview).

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

In full on the API page: [sidebar-menu/api.md](sidebar-menu/api.md#v-model).

## States

In full on the API page: [sidebar-menu/api.md](sidebar-menu/api.md#states).

## Accessibility

In full on the API page: [sidebar-menu/api.md](sidebar-menu/api.md#accessibility).

## Right-to-left

In full on the API page: [sidebar-menu/api.md](sidebar-menu/api.md#right-to-left).

## Responsive

In full on the API page: [sidebar-menu/api.md](sidebar-menu/api.md#responsive).

## Internationalization

In full on the API page: [sidebar-menu/api.md](sidebar-menu/api.md#internationalization).

## Examples

7 examples: Default, Condensed, Drill, Disabled, With back link, Client routing, With filter. Each one with its summary and code: [sidebar-menu/examples.md](sidebar-menu/examples.md).
