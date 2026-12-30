---
name: sidebar
category: layout
structure: composition
status: implemented
spec_version: 22
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3735-14866
  node_id: 3735:14866
checksum: d16a9ae9e11790e88707e02994e142dc9fcf31e496a1523fb93ea11bb12ff201
created: 2026-05-22
last_updated: 2026-12-30
---

# Sidebar — Component Spec

## Purpose

Helps users move between views or sections. Composable application sidebar with optional header and
footer regions; navigation content scrolls inside a built-in `ScrollArea`.

It also owns **the rail gesture**: sizing the sidebar by dragging its trailing edge, and collapsing
it out of the layout entirely. It belongs here, not in each shell: the interaction is not small (a
pointer drag that crosses the collapse boundary continuously, a keyboard equivalent, token-derived
bounds, a phase-aware transition, an affordance that brings a collapsed rail back), every app with a
sidebar wants the same one, and two shells re-implementing it drift apart.

Both halves are **opt-in and independent**: `resizable` adds the drag, `collapsible` adds the
collapse trigger. The edge affordance that brings the rail back comes with either, because a drag
past the minimum or a double-click on the handle collapses a `resizable` rail too. `collapsible="icon"` collapses to an **icon rail** instead
of leaving the layout, `collapsible="column"` narrows the sidebar to nothing beside a bar its host
keeps, and `shortcut` adds the Ctrl+B / Cmd+B toggle. With neither set the host owns the width, as
before, so existing consumers are unaffected.

## When to use

- Use Sidebar only when not using ConsoleLayout, which already renders the rail; put a SidebarMenu inside it.
- The persistent navigation column of an app shell, with an optional header (brand, workspace switcher) and footer (profile, settings) around a scrolling `SidebarMenu`.
- A rail the user resizes by dragging its trailing edge (`resizable`) or takes out of the layout and brings back (`collapsible`).
- Wide work surfaces where the navigation shrinks to its icons (`collapsible="icon"`), so a destination stays one click away.
- The second level of a two-bar navigation, beside an icon bar that never collapses (`collapsible="column"`): the bar holds the toggle, the sidebar only narrows away and comes back.
- The rail's size or collapsed state must survive navigation or reloads: bind `v-model:width` and `v-model:open` and persist them in the app (a shell that remounts per route loses them).

## When NOT to use

- Adjacent work areas the reader resizes (editor beside a preview, a terminal under it): use `resizable`.
- Horizontal top-level navigation with dropdown panels: use `navigation-menu`.
- A temporary panel that slides over the page: use `drawer`.

## Related

- `sidebar-menu`: the navigation rows, groups and drill levels that go in the sidebar's default slot.
- `resizable`: draggable splits between content regions; the sidebar's rail gesture is for navigation only.
- `app-header`: the top bar that usually sits above the sidebar in an app shell.
- `console-layout`: the console layout template that composes the header, the sidebar and the page.

## Best practices

- Put a `SidebarMenu` with `role="presentation"` in the default slot: without it the menu adds a second `<nav>` landmark; with it the menu drops its `aria-label`, so the sidebar's `nav` landmark and its `aria-label` (default `'Sidebar'`) are the one name.
- Group the rows with `SidebarMenu.Group`; the sidebar has no group part of its own.
- Without `resizable` or `collapsible`, size the rail with a width class on the root; with either set, the sidebar owns it (see v-model).
- When the sidebar is revealed after mount (for example leaving a mobile layout where it was hidden), call the exposed `measure()` so the rail does not keep a zero width.
- Keep the profile block in the `footer` slot.
- With `collapsible="icon"`, give every top-level `SidebarMenu.Item` and drill `SidebarMenu.SubTrigger` an icon: rows without one (and inline sub-menus) step aside in the rail. Use the `{ rail }` slot scope to compact header and footer content (an avatar without the name).
- Turn on `shortcut` for one sidebar per page only; Ctrl+B / Cmd+B is a page-wide key.

## Usage

Navigation is a `SidebarMenu` in the default slot: it owns no shell, fills the width
and adds no outer margin; the sidebar keeps the regions and the scrolling. Focus rings need no wiring: the sidebar hands its surface down as `--sidebar-menu-ring-offset` /
`--sidebar-menu-item-ring-offset`. The smallest composition follows; `default.vue` is the full rail
(a ⌘K `SearchTrigger` header, drill sub-menus, the account `DropdownMenu` footer).

```vue
<script setup>
  import Avatar from '@aziontech/ui/avatar'
  import Sidebar from '@aziontech/ui/sidebar'
  import SidebarMenu from '@aziontech/ui/sidebar-menu'
</script>

<template>
  <Sidebar
    aria-label="Console"
    class="h-screen w-[280px]"
  >
    <template #header>
      <Sidebar.Header>Acme</Sidebar.Header>
    </template>

    <SidebarMenu role="presentation">
      <SidebarMenu.Back />
      <SidebarMenu.Group label="Build">
        <SidebarMenu.Item
          label="Applications"
          icon="az az-applications"
          href="/applications"
          active
        />
        <SidebarMenu.Sub default-open>
          <SidebarMenu.SubTrigger
            label="Functions"
            type="inline"
          />
          <SidebarMenu.SubContent>
            <SidebarMenu.Item
              label="Runtime APIs"
              href="/functions/runtime-apis"
            />
          </SidebarMenu.SubContent>
        </SidebarMenu.Sub>
      </SidebarMenu.Group>
    </SidebarMenu>

    <template #footer>
      <Sidebar.Footer class="flex items-center gap-(--spacing-xs)">
        <Avatar
          variant="square"
          size="small"
          src="/avatar.jpg"
          alt="Jane Doe"
        />
        <span class="min-w-0 flex-1 truncate text-label-sm text-(--text-default)">Jane Doe</span>
      </Sidebar.Footer>
    </template>
  </Sidebar>
</template>
```

`SidebarMenu.Back` renders nothing until a drill level is pushed, so it needs no `v-if`.

### Resizable and collapsible: the console rail

`resizable.vue` is the full rail; the host row is `relative`, because the affordance that
brings a collapsed rail back is positioned against it (a 0 px rail would clip it):

```vue
<script setup>
  import Sidebar from '@aziontech/ui/sidebar'
  import SidebarMenu from '@aziontech/ui/sidebar-menu'
  import { ref } from 'vue'

  const open = ref(true)
  const width = ref(null)
</script>

<template>
  <div class="relative flex h-screen min-h-0">
    <Sidebar
      v-model:open="open"
      v-model:width="width"
      resizable
      collapsible
      aria-label="Console"
    >
      <SidebarMenu role="presentation">
        <SidebarMenu.Item
          label="Applications"
          icon="az az-applications"
          href="/applications"
        />
      </SidebarMenu>
    </Sidebar>
    <main class="min-w-0 flex-1" />
  </div>
</template>
```

The page beside it needs nothing: the width changes in one step and a `flex-1` sibling reflows once.

- **The collapse trigger trails the footer slot** in one row with the profile block; it is the
  component's, so it survives any footer content and goes inert with the rail. With `collapsible` the
  footer region is a centred flex row, the slot content takes `min-w-0 flex-1`, and the band (the
  separator and the space above it) belongs to the row, running past the trigger. `SidebarFooter`
  drops its `border-t` / top padding there, and **any other footer content must not add its own top
  padding**.
- **Both icon-only controls** (the collapse trigger and the expand button) carry a `Tooltip` whose
  text is their accessible name, so the two cannot drift.
- **A collapsed rail drops its trailing border**: `width: 0` still paints it, as a 1 px line down
  the page.

#### The collapsed rail previews itself

Resting the pointer in the leading-edge zone (or focusing it) **animates the rail back in to
`--size-10`** and morphs the page beside it on the same frames; leaving carries the sliver out on the
exit curve.

- **The zone grows with the sliver** (`--size-6` at rest, `--size-10` previewing), so the preview
  never flickers at the seam. Use the fixed `--size-*` scale, never the breakpoint-responsive
  `--spacing-lg`/`xl`/`2xl` (`--spacing-xl` is 48 px on desktop).
- **The sliver shows the rail's surface, not its content**: the panel stays parked off the edge,
  since a 40 px window would clip every row (icons sit at 28 to 44 px).
- **The button sits after the line**, at the zone's `left-full`, so it tracks the sliver's edge with
  no transition of its own. Its leading `--spacing-2xs` is **padding inside the container, never a
  margin**: a gap fires `pointerleave` and retracts the sliver. Parked `--size-10` past the edge, it
  moves on the same `duration-moderate-02` and `ease-expressive-entrance` as the sliver, which
  `use-sidebar-rail.ts` sets inline.
- **The accent line lives inside the rail**, marking its trailing edge in every state (sized,
  dragged, previewing), never left standing at the page edge.
- **Clicking the splitter brings the rail back**: press and pull sizes, press and release restores,
  with **`cursor: col-resize`** in both, the same cursor as the expanded rail's handle (not `grab` / `grabbing`). The click is on the
  `role="separator"`, not the zone wrapper, which would fail
  `vuejs-accessibility/click-events-have-key-events`. A collapsible-only rail has no splitter and
  keeps the expand button. `TAP_SLOP` (3 px) tells a drag from the `click` that follows every
  `pointerup`, so an aborted pull does not expand.
- **A preview is not a restore**: the rail stays `inert`; the button and the drag remain.

#### A column beside a bar the host keeps

`collapsible="column"` is for a navigation in two bars: an icon bar the host owns that
never collapses, and this sidebar as the second level. `column.vue` shows it.

- **Collapsed, it narrows to zero** with the icon rail's motion; `rail` stays `false` in every slot
  scope and the context, so rows keep their full form.
- **The host owns the toggle** (no trigger, expand button or edge preview) and flips
  `v-model:open`; `shortcut` still adds Ctrl+B / Cmd+B.
- **The drag is one continuous gesture** (with `resizable`). Above the minimum it resizes. Below it
  the column follows the pointer, the panel holds the minimum width (no reflow) under the closing
  edge, and its opacity tracks the pull. Past the collapse threshold the model flips and a release
  collapses; before it, a release springs back to the minimum. Column, panel width and opacity are
  the same function of the pointer on both sides of the threshold, so nothing jumps.
- **A separator stays on the collapsed edge** (with `resizable`): a sibling of the root (which clips
  at zero), `var(--spacing-xs)` wide at the inline start of a `relative` wrapper. Dragging pulls the
  sidebar out. It shows the accent line on hover and focus only.

## Sub-components

The compound `@aziontech/ui/sidebar` (its `index.ts`) attaches every part for dot-notation:
`Sidebar.Header`, `Sidebar.Footer`, and `@aziontech/ui/sidebar-root` is the
standalone, tree-shakeable root with nothing attached. The flat sub-component paths below keep
working.

- `sidebar-footer.vue`: Public sub-component `sidebar-footer`.
- `sidebar-header.vue`: Public sub-component `sidebar-header`.

`Sidebar` does not import `SidebarMenu` and `SidebarMenu` does not import `Sidebar`. Two things pass between
them: the ring-offset surface below, and the sidebar context (`SidebarInjectionKey`, read with
`inject(…, null)` so a `SidebarMenu` outside a sidebar is unaffected), which tells the menu rows whether
the sidebar is an icon rail, which side their tooltips open on, the `Tooltip` component to wrap a rail row in (handed down so
`SidebarMenu` bundles no tooltip of its own), and how to expand it.

`./sidebar` also exports `useSidebarContext` and the `SidebarContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own rail-aware part; the composable throws outside `<Sidebar>`.

## Props

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | false | Accessible name for the navigation landmark. Empty uses the locale catalog (`Sidebar`). |
| `resizable` | `boolean` | `false` | false | Adds the drag handle on the trailing edge; dragging past the minimum collapses the rail. |
| `collapsible` | `boolean \| SidebarCollapsible` | `false` | false | How the sidebar collapses. `true` or `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back) and `'icon'` keeps an icon rail, both with a collapse trigger. `'column'` narrows it to nothing with no trigger of its own: the host toggles it. |
| `shortcut` | `boolean` | `false` | false | Lets Ctrl+B / Cmd+B toggle `open` while the sidebar is collapsible. Ignored while focus is in an editable field. |
| `minWidthToken` | `string` | `'--container-3xs'` | false | Theme container token the sized width is clamped up to, read off the document at runtime. |
| `maxWidthToken` | `string` | `'--container-sm'` | false | Theme container token the sized width is clamped down to, read off the document at runtime. |
| `collapseAriaLabel` | `string` | `''` | false | Accessible name for the collapse trigger. Empty uses the locale catalog (`Collapse sidebar`). |
| `expandAriaLabel` | `string` | `''` | false | Accessible name for the control and the grab bar that bring a collapsed rail back. Empty uses the locale catalog (`Expand sidebar`). |
| `resizeAriaLabel` | `string` | `''` | false | Accessible name for the drag handle separator. Empty uses the locale catalog (`Resize sidebar`). |

Exported type: `SidebarCollapsible` = `'offcanvas' | 'icon' | 'column'`. `collapsible` keeps
accepting a boolean; `true` is `'offcanvas'`, so every existing consumer is unchanged.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `true` | `update:open` | Whether the rail is in the layout. `false` collapses it out of the layout (`collapsible` `true` / `'offcanvas'`), to its icon rail (`'icon'`) or to a zero-wide column (`'column'`), by the trigger, the drag crossing the snap boundary, the keyboard nudge or a double-click on the handle. shadcn's name; the layouts that compose it call it `navigationOpen`. |
| `v-model:width` | `number \| null` | `null` | `update:width` | The sized width in px (the unit of a pointer gesture), clamped to the token bounds (`minWidthToken` / `maxWidthToken`) and emitted continuously during a drag. `null` means not sized yet: the sidebar seeds it from its natural width on mount, after which the gesture owns it. |

Both models are inert unless `resizable` or `collapsible` is set; with neither, the host's
`class="w-[280px]"` governs (no inline width).

## Events

| _none_ | — | — |

The only events are the `update:*` of the models above.

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | `{ rail: boolean }` | The navigation. `rail` is true while the sidebar is collapsed to its icon rail. |
| `header` | `{ rail: boolean }` | Named slot. Use `rail` to compact the content in the icon rail. |
| `secondary` | `{ rail: boolean }` | Named slot. Pinned content between the navigation and the footer band, such as plan usage and announcements. It does not scroll with the navigation, so keep it short; use `rail` to swap it for a compact control in the icon rail. |
| `footer` | `{ rail: boolean }` | Named slot. The collapse trigger renders after this content in the same row, under one full-width separator, so a profile block and the trigger read as one footer. In the icon rail the row stacks and the trigger becomes the expand button. |

## Exposed

| Method | Notes |
| --- | --- |
| `measure()` | Re-reads the rail's natural width. For a host that reveals the sidebar _after_ mount (a viewport change out of a mobile layout): a rail measured while `display: none` reports 0, which would strand it invisible. |

## States

- Visual states: `default`; `hover` and `focus-visible` on the drag handle and the collapsed edge. The rows and the triggers keep the states of `SidebarMenu` and `IconButton`.
- `data-state="closed"` on the root while the rail is collapsed in any mode, `open` otherwise. It is the committed state, gated on `!resizing` like `inert`.
- `data-state` on the panel (`__panel`) is the motion driver: `closed` whenever `!open`, **including during a drag**, `open` otherwise, absent when the rail can neither collapse nor resize.
- `data-resizing` on the root and the handle while a pointer drag is in flight; `data-preview` on the collapsed edge zone while it shows the preview sliver. With the root's `data-state` these are **reported state for styling hooks and tests, not the motion driver**.
- `data-rail` on the root, the panel and the `secondary` region while `collapsible="icon"` is collapsed: the rail stays in the layout as a `var(--size-14)` content column beside its 1px border, is **not** `inert` or `aria-hidden`, has no edge affordance, and its footer trigger becomes `__expand` (`Expand sidebar`, `medium`). Menu rows carry `data-rail` too: labels become a `Tooltip`, tags and group labels step aside, rows without an icon and inline sub-menus hide. On a collapse `data-rail` lands once the column has finished narrowing (the full layout fades out first); on an expand it clears at once.
- Column (`collapsible="column"`): collapsed, the root is `data-state="closed"`, `inert` and zero wide, with no trailing border once closed, and never `data-rail`. No `__collapse`, `__expand` or footer band renders. With `resizable`, `__expand-handle` is a `role="separator"` on the collapsed edge, rendered only while collapsed.
- Internal, not styling hooks (see Motion & Animations): `data-collapsing` (root and panel, while an icon rail narrows before `data-rail` lands or a column narrows to nothing), `data-entering` (panel, while the layout that took over fades in), `data-hydrated` (root, once mounted: the JS handle replaces the native `resize: horizontal` fallback), `data-settled` (root and panel, two frames after mount: no motion before, so a restored state lands in place), `data-leaving` (root, while an off-canvas panel slides out before the width drops).
- Region testids: `__panel` (the fixed-width inner panel), `__header`, `__nav`, `__scroll`, `__secondary`, `__footer`, `__collapse` (the trigger), `__handle` (the drag separator), `__expand-zone` (the collapsed off-canvas edge), `__expand` (the expand button, in the zone or the icon rail's footer), `__expand-handle`.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` `false`, `shortcut` binds no Ctrl+B / Cmd+B and drops `aria-keyshortcuts`; the toggle buttons and the handle's arrow keys keep working.

## Motion & Animations

Part: [Sidebar: motion and the rail gesture](sidebar/motion.md), each transition, the phases of the drag, why each value is what it is, and what works before hydration. Open it when you change how the rail moves.

## Tokens

| Region | Token (TOKENS.md) |
| --- | --- |
| typography | .text-body-sm |
| surface | `var(--bg-surface)` |
| text | `var(--text-default)` |
| spacing | `var(--spacing-md)`, `var(--spacing-xs)`, `var(--spacing-2xs)` |
| shape | `var(--shape-control)` |
| ring | `var(--ring-color)` |
| resize handle line | `var(--accent)`, `var(--border-width-2)` wide |
| resize handle hit area | `var(--spacing-xs)` |
| rail width bounds | `var(--container-3xs)` … `var(--container-sm)` (via `minWidthToken` / `maxWidthToken`) |
| collapsed preview sliver | `var(--size-10)` |
| collapsed edge zone | `var(--size-6)` at rest, `var(--size-10)` while previewing; `cursor: col-resize` |
| collapsed column separator | `var(--spacing-xs)` wide, `var(--accent)` line on hover and focus; `cursor: col-resize` |
| expand button offset past the edge | `var(--spacing-2xs)` (container padding, so the boxes stay flush) |

The navigation region (the scrolling part inside the `<nav>` landmark) hands its own fill down to the rows inside it as
`--sidebar-menu-item-ring-offset` and `--sidebar-menu-ring-offset`, both `var(--bg-surface)`. That is what makes a
focus ring on a `SidebarMenuItem` or any `SidebarMenu` row read against the sidebar rather than against the page
canvas the tokens fall back to.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| --- | --- | --- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Landmarks: the root is the `<nav>` landmark, named by `ariaLabel` (default `Sidebar`); header, scrolling navigation, footer and resize handle all sit inside it, so axe's `region` rule finds nothing outside. The scroll region (`__nav`) is a plain `div`. While an `offcanvas` rail is collapsed, the strip that brings it back is a `<nav>` with the same name (the `inert` rail leaves the tree).
- Visible focus: the resize handle draws `focus-ring-inset`; the composed controls keep their own focus ring.
- Keyboard map: `Tab` moves through the header, the rows, the footer and the drag handle; `Enter` / `Space` activates the focused control.
  The **scroll viewport is not a tab stop** (`tabindex="-1"` on the built-in `ScrollArea`): it holds
  focusable rows, so `Tab` reaches the first row directly. It keeps `var(--spacing-2xs)` of padding
  (and `scroll-padding`) inside the clip, because the first row's ring (`ring-2` over
  `ring-offset-2`) reaches 4 px past the row.
  The **drag handle is a focusable `role="separator"`** (ring inset because the rail clips past its
  edge): `ArrowLeft` / `ArrowRight` nudge the width, `ArrowLeft` at the minimum width collapses,
  `ArrowRight` from the collapsed splitter restores. That splitter also restores on a click, so the
  edge is never drag-only; on an icon rail a click on the handle expands, and a press that moves
  under 3px is a click, not a drag.
- Single clicks (WCAG 2.5.7): on an open rail a click or `Space` on the drag handle opens a [menu](dropdown-menu.md)
  with Wider, Narrower (48 px) and Collapse. A double-click still collapses.
- **Focus follows the rail**: when a collapse makes the focused control `inert`, or an expand removes
  it, focus moves to its counterpart (`useSidebarFocus`): from the collapse trigger or a row to the
  expand button, from the drag handle to the collapsed splitter, and back. In column mode it moves to
  the collapsed separator. A pointer press on a trigger or a handle, and focus outside the sidebar,
  move nothing.
- **Shortcut** (`shortcut`): Ctrl+B / Cmd+B toggles `open` page-wide, except while focus is in an
  input, a textarea, a select or a contenteditable host, or when another handler already called
  `preventDefault`. The collapse and expand triggers carry `aria-keyshortcuts="Control+B Meta+B"`.
- **Icon rail** (`collapsible="icon"`): every row keeps its label as its accessible name (visually hidden), shown in a `Tooltip` on hover and focus toward the inline end. Activating a drill row in the rail expands the sidebar first.
- **Column** (`collapsible="column"`): the host's toggle brings the `inert` sidebar
  back, so it carries the name and `aria-expanded`. With `resizable` the collapsed-edge separator is
  focusable, named `Expand sidebar by dragging`, reports `aria-valuenow="0"`, and expands on
  `ArrowRight` or a press.
- ARIA: each separator is named (`resizeAriaLabel` / `expandAriaLabel`), the collapse trigger by
  `collapseAriaLabel`. Both separators are **window splitters** and report `aria-valuenow` (the
  sized width in px, `0` while collapsed), `aria-valuemin="0"` and `aria-valuemax` (the resolved
  `maxWidthToken`); without them axe reports `aria-required-attr`. The minimum is `0`, not the minimum width token, because collapsed is a real position.
- A **collapsed offcanvas rail is `inert`** (no tab stops; an icon rail keeps its rows reachable) but stays mounted so its width can animate, so the control that brings it back is its sibling.
- The collapsed state is a `data-state` on the panel, with no hidden input; the one control is the
  `IconButton` trigger.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states; the width /
  transform / opacity transition is dropped entirely under `prefers-reduced-motion`.
- Touch target: the composed controls are at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer. The drag handle is a **justified
  deviation**: it is a `var(--spacing-xs)`-wide edge strip, which is the target a pointer resize
  wants, and it is not the only route: the trigger, the keyboard nudge, and double-click all reach
  the same state, so no capability depends on hitting it.

## Examples

- Default: the whole console rail: a header whose search field opens a ⌘K palette, grouped
  navigation composed with `SidebarMenu` (an inline level and a drill level included), and a footer
  carrying the account identity and its menu. Deliberately **one** complete example rather than a
  ladder of header-only / footer-only variants: the regions are independent and each is visible
  here, while what actually needs demonstrating is how the parts sit together.
- With Secondary: **justified addition.** The `secondary` slot holding a usage summary between the
  navigation and the footer band, with a compact control in the icon rail (`{ rail }`): the region
  and its rail swap are not reachable from any other example.

- Resizable: **justified addition.** The rail gesture is stateful and continuous: dragging the
  trailing edge, crossing the snap boundary into a collapse, the trigger at the bottom, and the edge
  affordance that brings it back. None of that is expressible as a prop change on a static example,
  and the page morphing beside it needs a sibling to morph against.

- Icon Rail: **justified addition.** `collapsible="icon"` with `shortcut`, starting collapsed: the
  icon rail, its tooltips, the `{ rail }` footer scope and the Ctrl+B toggle are a distinct
  presentation and interaction that no prop change on Default shows.

- Column: **justified addition.** `collapsible="column"` beside a bar the example owns: the host's
  toggle, the column closing to nothing, the continuous drag below the minimum and the separator
  on the collapsed edge are a distinct interaction that no prop change on another example shows.

Every example composes `SidebarMenu` for its rows and groups.

## Internationalization

- All strings come from the locale catalog (`sidebar.label`, `sidebar.collapse`, `sidebar.expand`,
  `sidebar.resize`, `sidebar.expandByDragging`) and each has an `*AriaLabel` prop override. The icon
  rail adds no string: its tooltips show the consumer's own row labels.
- Labels truncate with an ellipsis at full width; in the rail the label lives in the tooltip, which
  wraps at `--container-3xs`.

## Right-to-left

- The sidebar sits on the inline start; logical utilities (`border-e`, `start-0`, `ps-`/`pe-`) mirror
  it under `dir="rtl"`.
- The drag and the arrow keys mirror (`logicalArrowKey`: `ArrowLeft` and a leftward drag widen,
  `ArrowRight` narrows); the expand affordance slides in from the
  right, and every tooltip (the expand button, the icon-rail rows) opens on the left.
- The collapse / expand glyphs (`az-panel-left-close` / `az-panel-left-open`, a framed side panel
  with a chevron toward where it moves) are directional icons: `@aziontech/ui/styles` mirrors them
  under `dir="rtl"`, so the chevron still points to the inline start when collapsing.

## Responsive

- The sidebar is a column of an app shell; below `md` the shell hides it or turns it into a drawer
  (`app-layout` / `console-layout` own that, not the sidebar).
- The icon rail is a fixed `var(--size-14)` column at every width; resizing is suspended while it is
  collapsed and the drag from the rail grows it back past the minimum.
- A column (`collapsible="column"`) is zero wide while collapsed at every width; in a drawer the
  host turns the mode off (`collapsible` `false`), as it does for the other modes.

## Performance

- No `keydown` listener of its own: Ctrl+B / Cmd+B is registered in the page's shortcut registry
  (`useShortcuts`), which keeps one listener for every shortcut on the page; the entry is enabled
  only while `shortcut` and `collapsible` are both set and focus is not in an editable field, and is
  removed on scope dispose.
- The rail renders the same rows as the full sidebar (no second tree); each rail row adds one
  `Tooltip`, whose panel mounts only while it is open.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
