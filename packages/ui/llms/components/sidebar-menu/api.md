# Sidebar Menu API

> The sections of [Sidebar Menu](../sidebar-menu.md) this page holds in full: how it works, props, events and slots, the API of each part, Internationalization, Right-to-left, Responsive, v-model, States, Accessibility.

On this page: [Overview](#overview) · [Props](#props) · [Events](#events) · [Slots](#slots) · [SidebarMenu.Group](#sidebarmenugroup) · [SidebarMenu.Sub](#sidebarmenusub) · [SidebarMenu.SubTrigger](#sidebarmenusubtrigger) · [SidebarMenu.SubContent](#sidebarmenusubcontent) · [SidebarMenu.Back](#sidebarmenuback) · [SidebarMenuFilter](#sidebarmenufilter) · [SidebarMenu.Item](#sidebarmenuitem) · [Internationalization](#internationalization) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility)

## Overview

Unlike `navigation-menu`, the horizontal megamenu, this menu is vertical, recursive, and owns a view stack. Its box model follows Cloudflare Kumo's `Sidebar` (<https://kumo-ui.com/components/sidebar/>): full-width rows, padding inside the row rather than on the list, and indentation carried by the nested list's `padding-left`. Per `migration.md` only that _structure_ is adopted: every _value_ is expressed in our own tokens. Kumo's raw utilities (`min-h-8.5`, `rounded-lg`, `gap-2.5`, `pl-7`, `my-3`, a `cubic-bezier` literal) are all things the token rules forbid outright; the mapping is in Tokens, and the single value with no token behind it is in Theme gaps.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `SidebarMenuGroupNode[]` | `[]` | Data-driven navigation tree; each entry renders through `SidebarMenu.Group` and its items through `SidebarMenu.Item` / `SidebarMenu.Sub`. Composes with the `default` slot rather than replacing it. |
| `activeKey` | `string` | `''` | Id of the node rendered as active (`aria-current`) in data-driven mode. |
| `enterOnMount` | `boolean` | `false` | Plays the level entrance when the stack is already populated at mount, for a restored stack whose arrival is an entrance rather than a move inside a level the user was already in. |
| `ariaLabel` | `string` | `''` | Accessible name for the navigation region. Empty uses the locale catalog (`SidebarMenu`). |

Two-way values (`v-model:path`, `v-model:openKeys`) are in [v-model](#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `navigate` | `(event: MouseEvent, node: SidebarMenuNode)` | A leaf row — or the **label** of a row that owns children, of either type, since such a row is a destination as well as a container — was activated in data-driven mode; `node` is the activated tree node. A row's **arrow** does not emit it: revealing children is a move inside the menu, not a navigation. A node with nothing to point at gives the consumer nothing to route to, which is the consumer's own check. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The composed anatomy. Rendered **before** the `groups` tree, not instead of it — so a `SidebarMenu.Back` can accompany a data-driven menu, which is the one row `groups` cannot express (a drilled level would otherwise have no pointer route back). |

The root ships a **compound API**: an `index.ts` beside `sidebar-menu.vue` attaches every sub-component so `<SidebarMenu.Group>` / `<SidebarMenu.Sub>` resolve from one import; the standalone imports above remain the tree-shaking path. Two contexts flow through `provide`/`inject` (`injection-key.ts`): the **root context** (drill stack, active id, testid) and the **sub context** (open state, ids, nesting level), so the consumer wires nothing.

`Sub` and `SubTrigger` carry `data-state="open|closed"`, and an inline `SubTrigger`'s arrow carries `aria-expanded`, which is what makes `SubTrigger` / `SubContent` the correct anatomy names. `Group` is deliberately **not** split into a Trigger + Content pair: its header is a label and a toggle glyph, nothing arbitrary, so a `label` prop with a `default` slot fallback is the honest surface and keeps the common case one element instead of three.

**Test ids.** The root derives `data-testid="sidebar-menu"` (its own name) and each part its own name (`sidebar-menu-item`, …). The 6.0 rename from `menu` to `sidebar-menu` also ended the old clash with the horizontal `navigation-menu`, whose root used the same `navigation-menu` string.

**Scope: additive only.** Every file in the `sidebar-menu/` tree above is **new**. No existing prop, default, event, slot or `data-testid` anywhere in the package is altered, and nothing is deprecated or removed. The release is a `feat` (minor), never a `feat!`.

The compound `./sidebar-menu` also exports `useSidebarMenuContext` and the `SidebarMenuContext` type, so an app can write its own context-aware part; the composable throws outside `<SidebarMenu>`.

## SidebarMenu.Group

Import: `import SidebarMenuGroup from '@aziontech/ui/sidebar-menu-group'`

A section that separates rows under a title. Renders a `<section>` (`flex flex-col`) holding a **static** title row (no toggle, no hover surface, not a control) plus the bare `<ul>` that holds the rows. The label is `.text-label-sm` in `var(--text-muted)`: **not** an overline: no uppercasing and no baked-in tracking, so `.text-overline-xs` is deliberately not used. It takes `my-(--spacing-sm)`, dropped to `0` on the first group so the menu does not start with a gap. **It draws no connector rail and applies no indent**: its rows sit flush with an ungrouped row's, because the label already separates the section and the rail means something else.
- Props: `label?: string` (default `''`: the title text; omit for an unlabeled block), `ariaLabel?: string` (default `''`: accessible name when there is no visible `label`).
- No `open` model and no `collapsible`: a section is not a disclosure.
- **A root group plays the rail's own entrance** when the menu mounts with an empty stack and the root's `enterOnMount` is set: the case where the reader travelled _back out_ of a level and the host remounted, leaving the group no rendered off-canvas position to slide from. A group behind a _pushed_ level does not (it should stay put, not animate in behind the level), and a **nested** group never travels on its own: the level carries it.
- Slots: `default`: the group's rows; `label`: replaces the header text.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Eyebrow label shown above the group's items. |
| `ariaLabel` | `string` | `''` | Accessible name of the group when it has no visible label. |

## SidebarMenu.Sub

Import: `import SidebarMenuSub from '@aziontech/ui/sidebar-menu-sub'`

The `<li>` that owns a row plus that row's children. Provides the sub context (open state, generated trigger/content ids, nesting level derived from any ancestor sub) so its trigger and content need no wiring.
- Props: `defaultOpen?: boolean` (default `false`: initial state when uncontrolled; ignored for `type="drill"`, whose visibility is the root's stack).
- Model: `open`: `boolean`, default `undefined` (unbound: uncontrolled, starts at `defaultOpen`). Controlled via `v-model:open`; `@update:open` is typed `(value: boolean) => void`.
- Slots: `default`: exactly one `SubTrigger` and one `SubContent`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | Initial state when uncontrolled; ignored for a drill trigger, whose visibility is the root's stack. |
| `open` | `boolean` | `undefined` | Two-way value (`v-model:open`). |

## SidebarMenu.SubTrigger

Import: `import SidebarMenuSubTrigger from '@aziontech/ui/sidebar-menu-sub-trigger'`

The row that owns children, and a **heading for them**.
- **Geometry matches `SidebarMenu.Item` exactly**: height, padding (including `py`), gap, 32 px icon box, glyph size, and the unset root font-size that sizes that glyph, so its icon and label columns line up with the leaves around it.
- **Typography is a row's, not a title's.** Its label is `.text-label-md` in `var(--text-default)`: the same treatment `SidebarMenu.Item` uses. Only a **first-level group title** is allowed to be smaller and muted (`.text-label-sm` in `var(--text-muted)`, the thing that replaced the overline); from there every row is 14 px, a trigger included, however deep it sits. A row that owns children is still a row.
- **One anatomy, always: a row box holding a LABEL control and an ARROW.** The root is a plain flex **box** (`relative flex h-8 w-full items-center gap-(--spacing-2xs) pr-(--spacing-2xs)`, not interactive), nesting is not an option, since neither an anchor nor a button may contain a button, so the row itself is never the control. **The arrow is always a real `IconButton`**: it is the affordance that says the row owns children, and it must not change shape according to whether the row also has a destination.
- **`href` decides what the LABEL does: this is the component's central decision**, and therefore how much of the row reveals the children:
  - **With an `href`** the label is an `<a>` to that destination and the **arrow alone** reveals the children. Reaching them must not cost the reader the destination.
  - **Without one** the label is a `<button>` that **reveals the children too**, so the whole row does. There is no destination to protect, and leaving the arrow as the only live target is a 24 px box (**7 % of the row's area**, with the other 93 % doing nothing) which on a phone reads as a broken menu. This is the shape most containers have (a console module's settings drill, every one of the 28 container rows in the sample's docs tree), so it is the one that must be right by default.
  - `href` is the signal rather than a boolean because it is the same data every other row in this menu uses to say where it goes, and because it makes the behaviour fall out of the tree in data-driven mode: `SidebarMenuNode.href` already exists. It also follows `root-element.md`: the root switches element on a **data** prop, never an `as`/`is` string.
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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible row text. |
| `type` | `'inline' \| 'drill'` | `'inline'` | Whether the children expand in place or replace the menu. |
| `icon` | `string` | `''` | Leading glyph class. Only a drill row takes one; an inline row heads the rows beneath it and leaves the column to them. |
| `href` | `string` | `''` | Destination of the row itself. Set it and the row splits into a link plus an arrow that reveals the children; leave it empty and the whole row reveals them. |
| `disabled` | `boolean` | `false` | Blocks toggling and pushing. |
| `lang` | `string` | `''` | BCP 47 language tag of the label when it differs from the page; rendered on the label element only. |

## SidebarMenu.SubContent

Import: `import SidebarMenuSubContent from '@aziontech/ui/sidebar-menu-sub-content'`

The children of a sub, in one of two shapes depending on its trigger's `type`.
- `type="inline"`: a nested bare `<ul>` (`relative m-0 list-none p-0 flex flex-col`) whose `padding-left` is `calc(var(--spacing-sm) * 2)`, with the connector rail drawn on its `li` children. **Kumo indents with padding alone and draws no rail; we keep the rail**: the one place this component deliberately adds to the reference, because the Figma frame specifies it and it is what makes a three-level docs tree readable.
- It renders the anchor `SidebarMenu.Back` teleports into, at the top of its own box.
- `type="drill"`: **a second-level menu with the same anatomy as the root**, not a flat row list: a `<div role="group">` labelled by its trigger, so it holds `SidebarMenu.Group`s exactly like the root does. It therefore follows the root's composition rule: rows live inside a `SidebarMenu.Group` (an unlabeled one for a flat level), because a `<ul>` here could never contain a group's `<section>`. It mounts only while its sub is on the stack, draws no rail (a pushed level is not indented), and its own mount is the one phase CSS cannot tween, so a `<Transition>` supplies the from-frame. **That Transition must always exist before its child does**, so the level is withheld for one tick after its Teleport becomes renderable and every arrival (a live push and a restored stack alike) takes the same `enter` path. `appear` is deliberately **not** used: the Teleport's target is the root's level host, a ref the root sets in _its_ `onMounted`, which runs after this component's (children mount first), so on a restored stack the Transition and its child would first render together and the appear hooks would not play, making the entrance depend on where the reader happened to come from.
- A `SidebarMenu.Group` nested inside a drilled level is part of that level and never steps aside on its own: the level slides as one piece. Only a **root-level** group translates out on a push.
- Slots: `default`: the nested rows.

## SidebarMenu.Back

Import: `import SidebarMenuBack from '@aziontech/ui/sidebar-menu-back'`

The way out of a drill level, drawn as **one line of the levels above it ending on the current level** (the owner's option 21 with `›` separators, without the title under it): `Menu › Product UI › Components`. **It renders inside the current level, not where it is declared:** the level exposes an anchor through the root context and Back teleports into it. That placement is load-bearing on two counts: the level's own slide animates Back for free (no second transition to keep in sync), and Back never occupies the root's flow, so popping cannot shift the menu it returns to. A level claims the anchor when it becomes current and releases it only when it **unmounts**, so a level still sliding out keeps its Back; a pop between levels hands it to the level it landed on. Context-aware: it reads the root's stack and **renders nothing at the root level**, so it can be declared unconditionally, and every host that declares it (`ConsoleLayout`, `DocLayout`, `SiteHeaderSection`, a hand-composed menu) draws the same trail with no work of its own.
- **The trail.** A `<nav>` named `Menu path` holding an `<ol>`: first the root crumb, named by `label` (the root has no trigger to name itself; falls back to `Menu`), then one crumb per level above the current one, then the current level in `.text-label-sm` and `var(--text-default)` with `aria-current="location"`. Crumbs are `<button type="button">`s in `.text-label-sm` and `var(--text-muted)`, so the whole trail is 12 px; underlined in `var(--text-default)` on hover; each is 32 px tall (44 px on a coarse pointer) and activating it returns to its level in one step, however deep the reader is. Separators are the `az-chevron-right` glyph, `aria-hidden`, mirrored by the stylesheet under `dir="rtl"`. The trail starts on the rows' text column (its inline-start padding is `--spacing-sm` less the crumb's own `--spacing-2xs`) and spans the level's width, like a row.
- **One line that scrolls.** The trail never wraps. When it is wider than the level, the `<ol>` scrolls sideways with its scrollbar hidden, and it opens scrolled to its end, so the current level and the level above it show; it scrolls to its end again whenever the stack changes. The hidden part fades out over at most 24 px at the edge it runs past (measured on scroll and resize and written to `--sidebar-menu-back-fade-left` and `--sidebar-menu-back-fade-right` on the list outside the render, swapped under `dir="rtl"`, for one `mask-image` gradient). Every crumb stays reachable: by a sideways scroll or swipe, and by `Tab`, which scrolls the focused crumb into view. A crumb draws its focus ring inside its box (`focus-ring-inset`), so the scroller never clips it. The wrapper carries `mb-(--spacing-sm)` so the trail heads the level rather than reads as its first row.
- **Focus.** On push, focus moves to the last crumb (the level the reader came from), so `Enter` goes straight back. A crumb returns focus to the row that opened the outermost level it removed.
- **Icon rail.** In the icon rail Back stays one 32 px chevron that leaves the current level, its text (`Back to <previous level>`, or `Back to <label>` from the first level) kept for screen readers and shown in the sidebar's tooltip, like every other row.
- **Link mode (`href`).** Per `root-element.md` the root switches element on a **data** prop: with an `href` Back renders an `<a href>`, without one a `<button type="button">`. A link is a way back to a **page**, not a move inside the menu, so it does not pop: activating it follows the link like any anchor (middle-click and open-in-new-tab work; a host that routes on the client intercepts the plain left click from `click`, which falls through to the anchor), and whatever the route change does to `v-model:path` decides the next level. Because its destination is a page rather than the level below on the stack, a link Back also **renders at the root level**, in its declared place (the `default` slot, ahead of the `groups` tree), where no level exists to host it; when a level is current it teleports into that level exactly like the button. This is the shape of a server-rendered menu that draws one level flat at the root, because a drill level renders through a Teleport only the client has, and still needs its way back to the area above it in the served markup: the docs sidebar is the case. A link Back is a single menu row (the chevron in the 32 px icon box, the label after it, the rows' hover and pressed layers, `mb-(--spacing-sm)`), never the trail: it leaves the menu for a page. Its `default` slot is its text; set `label` to name the link's destination.
- Props: `label?: string` (default `''`: names the menu root, the first crumb of the trail and the rail chevron's destination from the first level, or a link's page), `href?: string` (default `''`: the page Back links to; set, Back renders a single anchor row that follows it instead of the trail, and renders at the root level too).
- Slots: `default`: replaces the label text.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Names the menu root: the first crumb of the trail, and the destination of the single Back row from the first level. The root has no trigger to name itself. |
| `href` | `string` | `''` | The page Back links to. Set, Back renders a single anchor row that follows it instead of the trail, and renders at the root level too. |

## SidebarMenuFilter

Import: `import SidebarMenuFilter from '@aziontech/ui/sidebar-menu-filter'` (companion part: import it on its own, it is not attached to the compound)

**Companion part**, exported as `./sidebar-menu-filter` and **not attached** to the compound, because it composes `Input`, `IconButton`, `DropdownMenu`, `ToggleGroup` and `ListState`: a menu that never needs it pays nothing. A host turns it on by declaring `<SidebarMenuFilter />` beside `SidebarMenu.Back`. It narrows the rows of a long drill level, searches the whole tree on request, and lets the reader jump to another level of the same parent.
- **Where it renders.** Like Back it teleports into the current drill level, into a second anchor the level renders under Back's, so it slides with its level and takes no space in the root's flow. It renders only in **data mode** (`groups`), on a drill level that holds **more rows than `threshold`** (top-level rows across the level's groups, default 20), and never in the icon rail. On the root level, a short level or a hand-composed menu it renders nothing, so it can be declared unconditionally.
- **The row.** A `role="search"` box holding one row: a `medium` `Input` (32 px) with the `az-filter` glyph at its start, the placeholder `Filter…` and the accessible name `Filter <level>`, then, when the parent level holds two or more drill rows, a ghost `medium` `IconButton` (`az-layout-grid`, named `Go to another section`) that opens a `DropdownMenu`. The menu is titled by the parent level's label and lists the parent's drill rows as radio items, the current level checked. Picking another one replaces the current level with it (the stack keeps its depth: `Product UI › Components` becomes `Product UI › Blocks`) with the push slide and focus on the picker; it does not navigate. Under the row, while the query is not empty, the **scope switch**: a `small` `fluid` `ToggleGroup` named `Search scope` with two options, `In <level> · <n>` (the current level, selected by default) and `Everywhere · <n>` (the whole tree), each with its match count, so the reader sees how many matches lie outside the level before switching. Under it a `small` `ListState` (`filtered`, `count` = the rows the chosen scope shows) announces the result count and says `No matches` when nothing matches. The box takes `mb-(--spacing-sm)` like Back. Only the field carries an outline: the picker is ghost, so the row keeps one border colour.
- **It sits under the Back trail**. The trail stays above the filter while it shows and while it holds a query, so every level above the current one stays one tap away during a search. The context's `filterShown` flag, which the filter sets when it shows and clears when it unmounts, only decides focus: after a push or a swap, focus goes to the picker button (to the field when there is no picker) instead of the last crumb.
- **Filtering.** The query lives in the root and applies to the current level only while the scope is `In <level>`: a row stays when its label contains the query, compared without case and without accents; an inline row whose own label misses stays with only its children that match; a group with no row left is dropped, title included. The root clears the query whenever the stack changes (a push, a pop, a swap), so a level never opens pre-filtered; the filter sets the scope back to `In <level>` on the same changes.
- **Searching everywhere.** With the scope `Everywhere`, the current level shows every leaf row of the whole tree whose label contains the query (same folding), at any depth and under any drill level, in tree order. The rows are grouped by where they live: each group is titled with the path to the row, the labels of the drill levels above it and of its own group joined by ` / ` (`Product UI / Components / Actions`); the slash points neither way, so the title reads the same in both directions. Drill rows and inline rows that own children are not results: the trail and the picker reach levels, the results reach pages. A result is an ordinary row: it keeps its `href`, `active` state and `navigate` event, so a host that routes on `navigate` needs no change.
- **Keys.** In the field, `Escape` clears a non-empty query and stops there (an empty field lets `Escape` leave the level as usual); `ArrowLeft` / `ArrowRight` move the caret and never leave the level; `ArrowDown` moves focus to the first row the level shows; `Enter` with a query activates the first matching row. The scope switch is a `ToggleGroup` with its own keys (`Tab` reaches it after the field).
- Props: `threshold?: number` (default `20`: the filter shows on a drill level holding more rows than this), `placeholder?: string` (default `''`: the field's placeholder; empty uses the locale catalog).
- Test ids: `sidebar-menu-filter` on the box, `${testId}__input` on the field, `${testId}__picker` on the picker button and `${testId}__scope` on the scope switch.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `threshold` | `number` | `20` | The filter shows on a drill level that holds more rows than this. |
| `placeholder` | `string` | `''` | Placeholder of the field. Empty uses the locale catalog. |

## SidebarMenu.Item

Import: `import SidebarMenuItem from '@aziontech/ui/sidebar-menu-item'`

`SidebarMenu.Item`, the leaf navigation row. **Moved into this component's folder** (from `navigation/menu-item/`) so it is a real sub-component rather than a sibling reached across folders: it is a part of `SidebarMenu`'s anatomy, and keeping it outside meant its typography and its icon box could drift from the rows it sits beside, which is exactly what happened. Its `./menu-item` export path is unchanged for consumers (the key now points at the new location), as are its props, events, slots and **every default**.
- **Two changes made to it**, both fixing drift against the rows around it:
  1. The leading icon box renders **only when `icon` is set**. An empty `size-8` box reserved a column the row did not use, pushing an icon-less row's label off the column its siblings hold and leaving the rail anchored to blank space.
  2. Its **two branches now share one label class**. The anchor branch was `.text-label-sm` (12 px) and the button branch `.text-body-sm` (14 px), so the same menu rendered two sizes depending on whether a row happened to carry an `href`: children came out _smaller than their parents_. Both are now `.text-label-md`.
- Props: `label?: string` (default `''`: visible text of the row), `active?: boolean` (default `false`, marks the page you are on: applies the selected surface and `aria-current="page"`), `disabled?: boolean` (default `false`, blocks interaction), `icon?: string` (default `''`, Azion icon class for the leading glyph; empty renders **no icon box at all**), `href?: string` (default `''`: renders an anchor instead of a button when set on an enabled row), `target?: '_self' | '_blank'` (default `'_self'`, link target when `href` is set), `tagValue?: string` (default `''`, short text rendered in a trailing `Tag`; empty renders none), `tagVariant?: SidebarMenuItemTagVariant` (default unset, brand look of that trailing `Tag`, `primary | accent`), `tagSeverity?: SidebarMenuItemTagSeverity` (default unset, status colour of that `Tag`, `neutral | success | info | warning | danger`, wins over `tagVariant`; with neither set the `Tag` is `info`), `lang?: string` (default `''`, BCP 47 language tag of the label when it differs from the page, such as an English-only name on a translated page; rendered as the `lang` attribute of the label element only, so the row's controls and the locale-catalog strings around it keep the page language; empty renders no attribute).
- Events: `click`: `(event: MouseEvent, item: { label: string; href: string })`. `item` carries the row's `label` and `href`, identifying which row was activated (event-first per `event-payloads.md`).
- Slots: `default`: replaces the label text; `tag`: replaces the trailing `Tag` (its presence alone renders the tag region, with or without `tagValue`).
- The `./menu-item` export path stays public, so its API lives here (that is what `build-catalog.mjs` reads to give the path an entry in `catalog.json`).
- **Deliberately deferred: this release is additive only.** The redesigned row (a `size-3` icon, `var(--primary)` on the selected icon, `var(--border-default)` on the selected surface, the box model below, and `::before` / `::after` ghost layers replacing its root `transition-colors`) is a **visual breaking change** and is therefore **out of scope here**. It lands later as a `spec_version: 2` revision of _this_ spec, on a major. Until then `SidebarMenu` renders today's row: correct behaviour, old visuals.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible label of the row. |
| `active` | `boolean` | `false` | Marks the row as the page you are on: applies the selected surface and `aria-current`. |
| `disabled` | `boolean` | `false` | Disables interaction. |
| `icon` | `string` | `''` | Azion icon class for the leading icon. |
| `href` | `string` | `''` | Destination URL; renders an anchor when set. |
| `target` | `'_self' \| '_blank'` | `'_self'` | Link target when `href` is set. |
| `tagValue` | `string` | `''` | Short text rendered in a trailing Tag when set. |
| `tagVariant` | `SidebarMenuItemTagVariant` | `undefined` | Brand look of the optional trailing Tag, used when `tagSeverity` is not set. |
| `tagSeverity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `undefined` | Status colour of the optional trailing Tag; wins over `tagVariant`. With neither set the Tag is `info`. |
| `lang` | `string` | `''` | BCP 47 language tag of the label when it differs from the page; rendered on the label element only. |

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
