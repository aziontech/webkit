---
name: sidebar-menu
category: navigation
structure: composition
status: implemented
spec_version: 33
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=5993-33335
  node_id: '5993:33335'
checksum: 42df2adec960c40efd10edb8a9ce75eaf7a16d2ebf8f1adc1ade6cdcb855e312
created: 2026-08-03
last_updated: 2026-12-30
---

# SidebarMenu — Component Spec

## Purpose

A vertical, hierarchical navigation menu with no shell or layout of its own, **injected into** a
host (`Sidebar`, or the `ConsoleLayout` / `DocLayout` rail). One compound renders **groups**
of rows under a title, **condensed rows** whose children expand in place behind an indent rail, and
**drill rows** that replace the menu with a second-level menu. Unlike `navigation-menu`, the horizontal
megamenu, this menu is vertical, recursive, and owns a view stack.

Its box model follows Cloudflare Kumo's `Sidebar` (<https://kumo-ui.com/components/sidebar/>):
full-width rows, padding inside the row, indentation as the nested list's `padding-left`. Only that
_structure_ is adopted; every _value_ is an Azion UI token.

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
- Hover and active are `::before` / `::after` **ghost layers**: no `transition-colors` on the row root, no `background-color` swap dropping the selected fill.
- `chevron-down` expands in place, `chevron-right` replaces the menu; a **group title has no affordance** and never folds.
- **Type is the `label` family:** rows `.text-label-md` (14 px) `var(--text-default)`; `Back` crumbs `.text-label-sm` `var(--text-muted)`, the current level `.text-label-sm` `var(--text-default)`, by colour, never a weight utility (no 12 px title role). Apart from the trail, the first-level group title is the **only** smaller, muted text (`.text-label-sm` `var(--text-muted)`, no overline); depth below shows through indent and rail, never a smaller level, one label class in both render branches.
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

- **A click anywhere on a row that owns children reveals them**. Prefer no `href`: the row's page is its level's first item. With one, the label also follows its link.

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

Part: [SidebarMenu: rows, groups and levels](sidebar-menu/rows.md), `Item`, `Group`, `Sub`, `SubTrigger` and `SubContent` with their props, events, slots and geometry. Open it when you change one of them.
Part: [SidebarMenu: trail and filter](sidebar-menu/trail-and-filter.md), `Back` (the trail of a drill level) and the companion `SidebarMenuFilter`. Open it when you change one of them.

**Test ids.** The root derives `data-testid="sidebar-menu"` (its own name) and each part its own name (`sidebar-menu-item`, …). The 6.0 rename from `menu` to `sidebar-menu` also ended the old clash with the horizontal `navigation-menu`, whose root used the same `navigation-menu` string.

`Sidebar` sets `--sidebar-menu-ring-offset` and `--sidebar-menu-item-ring-offset` on its navigation region, so a menu
hosted there rings against the sidebar's surface.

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

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| `groups` | `SidebarMenuGroupNode[]` | `[]` | false | Data-driven navigation tree; each entry renders through `SidebarMenu.Group` and its items through `SidebarMenu.Item` / `SidebarMenu.Sub`. Composes with the `default` slot rather than replacing it. |
| `activeKey` | `string` | `''` | false | Id of the node rendered as active (`aria-current`) in data-driven mode. |
| `enterOnMount` | `boolean` | `false` | false | Plays the level entrance when the stack is already populated at mount, for a restored stack whose arrival is an entrance rather than a move inside a level the user was already in. |
| `ariaLabel` | `string` | `''` | false | Accessible name for the navigation region. Empty uses the locale catalog (`Menu`). |

The root also owns **`v-model:openKeys`** (`string[]`, default `[]`) the ids of the inline subs
currently open. Expansion belongs to the root, not to each sub, for two reasons: one sub opening
must not disturb another, and a consumer whose shell remounts on navigation (a per-page layout,
say) can persist the list and hand it back, which per-sub local state cannot survive. A sub's
`defaultOpen` seeds the set once per id, so it never fights state the consumer supplied.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:path` | `string[]` | `[]` | `update:path` | Drill stack as ancestor node ids, outermost first; empty at the root. **Persist it across host remounts, and always when a drill row navigates** (most routers remount the shell then), or the level closes on the navigation that opened it. A supplied stack is restored **with label, trigger and entrance**: each drill sub registers both on trigger mount, so the level names itself, `Back` names it, pop refocuses its row, and it _arrives_ (restored-level row in Motion). |
| `v-model:openKeys` | `string[]` | `[]` | `update:openKeys` | Ids of the open inline subs. Persist it across remounts, or expansion resets and one sub appears to close another. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, node: SidebarMenuNode)` | A leaf row — or the **label** of a row that owns children, of either type, since such a row is a destination as well as a container — was activated in data-driven mode; `node` is the activated tree node. A row's **arrow** does not emit it: revealing children is a move inside the menu, not a navigation. A node with nothing to point at gives the consumer nothing to route to, which is the consumer's own check. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The composed anatomy. Rendered **before** the `groups` tree, not instead of it — so a `SidebarMenu.Back` can accompany a data-driven menu, which is the one row `groups` cannot express (a drilled level would otherwise have no pointer route back). |

## Exposed

| Method | Notes |
| --- | --- |
| `pop()` | Leaves the current level exactly as `SidebarMenu.Back` does — the leave motion, the stack update through `update:path`, and focus returned to the trigger that owns the level. For a host that renders its own way back outside a level: a server-rendered page that draws its tree at the root (a drill level renders through a Teleport only the client has) and mounts the stack it sits on only when the reader leaves, then pops it. No-op at the root level. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `current page` (the `active` prop), `disabled`
- `data-state`: `open` | `closed` on `Sub`, `SubTrigger`, `SubContent` (never on `Group`).
- `data-type`: `inline` | `drill` on `SubContent` and the `SubTrigger` row box.
- `active` on a `SubTrigger` or its node: the level holds the current page (`data-active`, `--bg-selected`, `aria-current="true"`).
- `data-active` / `data-disabled` mirror `active` / `disabled` on `SidebarMenu.Item` (on the `li` and its link or button, plus `data-icon` with an `icon`), and `data-disabled` on the `SubTrigger` row box and label.
- `data-level` on `SubContent`: nesting depth for the indent step.
- `data-motion`: `push` | `pop` | `none` on a drill level, so the slide direction is a `data-[motion=…]` variant, not a `:class` ternary (see Motion).
- Filtered: with a `SidebarMenuFilter` query the level shows only matches (or the whole tree's, grouped by path, with scope `Everywhere`); `ListState` announces the count or shows `No matches` (see Sub-components, Filter).
- `data-node-id` on a `Sub` from `groups`: its `SidebarMenuNode.id`, reported by `update:path`.
- Empty (`groups` `[]`, empty slot): renders nothing.
- Not states: `loading`, `error`, `readonly`, `invalid`. The menu fetches nothing: a loading host draws its own `Skeleton` rows and failure; a row is only ever `disabled`.
- Icon rail (only in a `Sidebar` with `collapsible="icon"`, via `inject(SidebarInjectionKey, null)`): `SidebarMenu.Item` carries `data-rail`, its icon centred in a 32 px box, no tag, its label a visually hidden name repeated by a `Tooltip` (hover and focus, toward the inline end, `left` under `rtl`, with the row's `lang`). Icon-less `Item`s and inline `SubTrigger`s and `SubContent`s hide; a `Group` title goes screen-reader-only; a drill `SubTrigger` shows its icon in a `Tooltip`, no arrow, and expands the sidebar, then pushes its level (and follows its `href`).

## Motion & Animations

Part: [SidebarMenu: motion](sidebar-menu/motion.md), each transition with its trigger, tokens and reduced-motion fallback. Open it when you change how a level or a row moves.

## Tokens

| Region | Token |
| --- | --- |
| typography (first-level group title, the Back trail's crumbs and current level) | `.text-label-sm` |
| typography (every row: Item, SubTrigger, the Back link and rail row) | `.text-label-md` |
| surface (row hover) | `var(--bg-hover)` |
| surface (row selected) | `var(--bg-selected)` |
| row fill inset (2px gap) | `border-y border-transparent bg-clip-padding` |
| border (selected row, connector rail) | `var(--border-default)` |
| text (row label) | `var(--text-default)` |
| text (group label, idle icon) | `var(--text-muted)` |
| text (disabled row) | `var(--text-disabled)` |
| icon (selected row) | `var(--primary)` |
| shape (row, rail elbow) | `var(--shape-control)` |
| spacing (row padding-x, icon-to-label gap, group-label margin-y, rail column) | `var(--spacing-sm)` |
| surface (row pressed, `::after` ghost) | `var(--bg-active)` |
| ring | `var(--ring-color)` |
| ring offset | `var(--bg-canvas)` (host-overridable, see below) |
| surface while sliding | `var(--sidebar-menu-slide-surface, var(--bg-surface))` |

Geometry: the Kumo box model re-expressed in our tokens. Every Kumo value in the middle column is
something the token rules forbid in an Azion UI component (arbitrary `p-*`/`gap-*` where a
`spacing.js` token applies, `rounded-lg`, Tailwind default durations, `cubic-bezier`
literals), so the right column is the contract:

| Region | Kumo | Ours (tokens) |
| --- | --- | --- |
| list reset | `m-0 list-none p-0 flex flex-col` | adopted as-is — structure, no values |
| row padding-x | `px-3` (12 px) | `px-(--spacing-sm)` — exact match |
| icon-to-label gap | `gap-2.5` (10 px) | `gap-(--spacing-sm)` (12 px) — the Figma value; no 10 px spacing token exists |
| group-label margin-y | `my-3` (12 px) | `my-(--spacing-sm)`, top `0` on the first group — exact match |
| row min-height | `min-h-8.5` (34 px) | `--height-row-md` — the theme size scale (checklist § Sizing), and the Figma frame's row height |
| icon size | — | `size-3` — theme size scale, matches the Figma 12 px glyph |
| row radius | `rounded-lg` (8 px) | `rounded-(--shape-control)` — the token rules forbid `rounded-lg` and every numeric radius |
| rail connector column | — (Kumo draws no rail) | `var(--spacing-sm)` (12 px) — the elbow's width and its negative offset |
| rail elbow height | — | `h-4` — half the row, so the horizontal leg meets the row's centre line |
| nested indent | `pl-7` (28 px) | `ps-[calc(var(--spacing-sm)+var(--spacing-xs))]` (20 px); narrower than our own 40 px icon column, so children sit slightly left of the parent's label rather than on it. Both tokens are breakpoint-fixed, unlike `--spacing-lg` / `--spacing-xl` |
| hover / active | `hover:bg-*` on the root | `::before` / `::after` ghost layers on `var(--bg-hover)` / `var(--bg-active)` — the interactive-states standard |
| focus | `focus-visible:bg-*`, no ring | `focus-ring` + `ring-offset-2` on `var(--ring-color)` — the menu-row standard; a visible ring is required by [`accessibility.md`](../contributing/rules/accessibility.md), so our standard wins over the reference |
| motion | `250ms cubic-bezier(0.77, 0, 0.175, 1)` | `duration` / `curve` from `animate.js` only — see Motion |

**A sliding surface carries a fill, and only while it slides.** Backgroundless layers cannot
occlude one another: cross-sliding two of them through one viewport, you read the leaving layer
through the gaps between the arriving layer's rows: opacity does not help, because opaque _text_
hides nothing. So a surface in motion (`data-motion="push"` or `"pop"`) takes
`var(--sidebar-menu-slide-surface, var(--bg-surface))`, and drops it again at rest. A host on a different
fill sets `--sidebar-menu-slide-surface` to match; at rest the menu is as transparent as it ever was.

The menu paints no background of its own at rest: the host supplies the surface. The focus ring's offset
colour therefore comes from the host through `var(--sidebar-menu-ring-offset, var(--bg-canvas))`, the same
pattern `sidebar.vue` already uses to hand `sidebar-menu-item` its own offset, and `sidebar.vue` now sets
**both** variables on its navigation region, so a menu dropped into a `Sidebar` rings against the sidebar's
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
| --- | --- | --- |
| _none_ | — | — |

Two further reference values are **conscious mappings, not gaps**: the token rules already dictate the
answer, so no token is missing: Kumo's `min-h-8.5` (34 px) becomes `--height-row-md` (the theme size scale,
and the Figma row height), and its `rounded-lg` (8 px) becomes `var(--shape-control)`, since
`rounded-lg` and every numeric radius are forbidden outright.

## Accessibility (WCAG 2.2 AA)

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
- WAI-ARIA patterns: `disclosure`.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: directional item icons (`directionalIconClass`), the sub-trigger and `SidebarMenuBack` chevrons (`rtl:-scale-x-100`) and the trail separators (directional glyphs, by the stylesheet) mirror.
- Keyboard: the `ArrowRight` / `ArrowLeft` roles in Accessibility swap under `dir="rtl"` (`logicalArrowKey`).
- Motion: drill panels and submenus slide toward the end (`rtl:` variants flip every `translate-x`).
- User data: labels inherit the page direction. `In {label} · {count}` wraps the label in Unicode isolates (U+2068 … U+2069) so it cannot reorder the count; Everywhere path titles join labels with `/`, which points neither way.

## Internationalization

Built-in strings live in the `sidebarMenu` namespace (`src/locales/<bcp47>/sidebar-menu.ts`, en, pt-BR and es); each is a fallback, never a literal in the markup. "Unlabeled" means a row with no label text.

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

## Responsive

- Container queries: none; the menu and every row fill the host's width.
- Narrow host: labels truncate on one line with an ellipsis (icon rail: States).
- Touch: rows are 32 px on a fine pointer, 44 px (`--height-touch`) on a coarse one, full width; the hover ghost layer has no touch meaning.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; at most two fixed indent steps, so a nested label keeps its width.
- Scope switch: a `fluid` `ToggleGroup` splitting the filter's width; a long `In <level> · <n>` wraps in its option, never scrolling sideways; options keep its 44 px coarse-pointer target.

## Performance

- Bundle budget: the `sidebar-menu` (the compound) and `sidebar-menu-root` (the root alone) entries in `.size-limit.json`; every part has its own entry.
- Runtime budget: `sidebar-menu-1k-active` in `perf-budgets.json`: 1,000 rows in 10 groups mount within 855 ms and moving the current page 20 times within 295 ms (host-calibrated), re-rendering at most 8 components per move. An inline `SubContent` mounts its rows only while open.
- `SidebarMenuFilter` has its own entry (`sidebar-menu-filter`, entry-only) re-measured with `ToggleGroup` included. Searching everywhere walks the tree once per keystroke (linear in the rows, no index kept) and renders only the matches; the scope switch shows only while the query is not empty.
- Heavy parts: none. `Tooltip` is used only in the icon rail; no runtime dependency beyond Vue.

## Examples

- Default: a console-style menu inside a `Sidebar` host: two titled `Group`s with an active row.
- Condensed: the `type="inline"` example of `SubTrigger`: a two-level tree with the nested indent rail: condensed rows on level 1 expand their children in place on level 2. `Default` renders flat groups and cannot show the rail's nesting, which is the primary reason this component exists over a flat list of groups.
- Drill: the `type="drill"` example of `SubTrigger`. The view stack is stateful: pushing a level, the `Back` row, and focus restoration on pop cannot be shown by any static prop change.
- WithBackLink: **justified addition.** `SidebarMenu.Back` in link mode (`href`): a level drawn flat at the root, headed by a link back to the area home, the shape a server-rendered menu takes. The Drill example cannot show it, because its Back renders nothing at the root.
- Disabled: a disabled `SidebarMenu.Item` and a disabled `SubTrigger`, demonstrating that activation is suppressed.
- WithFilter: **justified addition.** `SidebarMenuFilter` on a drill level of 26 rows: the field narrows the rows under the Back trail, says when nothing matches, the scope switch searches Blocks and Patterns too, and the grid button jumps to Blocks or Patterns. A companion part with its own behaviour, which no other example renders.
- ClientRouting: **justified addition.** A data-driven tree whose rows carry `href` and whose `@navigate` hands the path to a client-side router (a stand-in for `router.push`) and moves `active-key`; the one documented way to wire Vue Router, which no prop change can show.

`Sizes` is omitted: the component declares no `size` prop, row height is fixed at the Figma
frame's 32 px.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
