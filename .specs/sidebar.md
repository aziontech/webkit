---
name: sidebar
category: layout
structure: composition
status: implemented
spec_version: 20
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3735-14866
  node_id: 3735:14866
checksum: eed3616ff7b1e804f41772e083e7a670bdc82cfb7b55512d085d62e57f8407ae
created: 2026-05-22
last_updated: 2026-12-22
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
- The user should be able to resize the rail by dragging its trailing edge (`resizable`) or take it out of the layout and bring it back (`collapsible`).
- Wide work surfaces where the navigation should shrink to its icons rather than disappear (`collapsible="icon"`), so a destination stays one click away.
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

Navigation is a [`SidebarMenu`](./menu.md) in the default slot: it owns no shell, fills the width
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
          selected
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
  shares the rail's inline `transition` (`duration['moderate-02']` / `curve['expressive-entrance']`,
  JS values in `presets/transitions.ts`; `duration-*` / `ease-*` utilities resolve only registered
  steps, and `duration-fast-02` emits nothing).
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

`collapsible="column"` is for a navigation in two bars (SB-CS-6): an icon bar the host owns that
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

| Prop                | Type                            | Default             | Required | JSDoc                                                                                                                                                                                                                                                                         |
| ------------------- | ------------------------------- | ------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ariaLabel`         | `string`                        | `''`                | false    | Accessible name for the navigation landmark. Empty uses the locale catalog (`Sidebar`).                                                                                                                                                                                       |
| `resizable`         | `boolean`                       | `false`             | false    | Adds the drag handle on the trailing edge; dragging past the minimum collapses the rail.                                                                                                                                                                                      |
| `collapsible`       | `boolean \| SidebarCollapsible` | `false`             | false    | How the sidebar collapses. `true` or `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back) and `'icon'` keeps an icon rail, both with a collapse trigger. `'column'` narrows it to nothing with no trigger of its own: the host toggles it. |
| `shortcut`          | `boolean`                       | `false`             | false    | Lets Ctrl+B / Cmd+B toggle `open` while the sidebar is collapsible. Ignored while focus is in an editable field.                                                                                                                                                              |
| `minWidthToken`     | `string`                        | `'--container-3xs'` | false    | Theme container token the sized width is clamped up to, read off the document at runtime.                                                                                                                                                                                     |
| `maxWidthToken`     | `string`                        | `'--container-sm'`  | false    | Theme container token the sized width is clamped down to, read off the document at runtime.                                                                                                                                                                                   |
| `collapseAriaLabel` | `string`                        | `''`                | false    | Accessible name for the collapse trigger. Empty uses the locale catalog (`Collapse sidebar`).                                                                                                                                                                                 |
| `expandAriaLabel`   | `string`                        | `''`                | false    | Accessible name for the control and the grab bar that bring a collapsed rail back. Empty uses the locale catalog (`Expand sidebar`).                                                                                                                                          |
| `resizeAriaLabel`   | `string`                        | `''`                | false    | Accessible name for the drag handle separator. Empty uses the locale catalog (`Resize sidebar`).                                                                                                                                                                              |

Exported type: `SidebarCollapsible` = `'offcanvas' | 'icon' | 'column'`. `collapsible` keeps
accepting a boolean; `true` is `'offcanvas'`, so every existing consumer is unchanged.

## v-model

| Model           | Type             | Default | Emits          | Notes                                                                                                                                                                                                                                                                                                                                                              |
| --------------- | ---------------- | ------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:open`  | `boolean`        | `true`  | `update:open`  | Whether the rail is in the layout. `false` collapses it out of the layout (`collapsible` `true` / `'offcanvas'`), to its icon rail (`'icon'`) or to a zero-wide column (`'column'`), by the trigger, the drag crossing the snap boundary, the keyboard nudge or a double-click on the handle. shadcn's name; the layouts that compose it call it `navigationOpen`. |
| `v-model:width` | `number \| null` | `null`  | `update:width` | The sized width in px (the unit of a pointer gesture), clamped to the token bounds (`minWidthToken` / `maxWidthToken`) and emitted continuously during a drag. `null` means not sized yet: the sidebar seeds it from its natural width on mount, after which the gesture owns it.                                                                                  |

Both models are inert unless `resizable` or `collapsible` is set; with neither, the host's
`class="w-[280px]"` governs (no inline width). As `defineModel`s, their `update:*` events are not
hand-declared.

## Events

| _none_ | — | — |

The only events are the `update:*` of the models above.

## Slots

| Slot        | Scope               | Notes                                                                                                                                                                                                                                          |
| ----------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`   | `{ rail: boolean }` | The navigation. `rail` is true while the sidebar is collapsed to its icon rail.                                                                                                                                                                |
| `header`    | `{ rail: boolean }` | Named slot. Use `rail` to compact the content in the icon rail.                                                                                                                                                                                |
| `secondary` | `{ rail: boolean }` | Named slot. Pinned content between the navigation and the footer band, such as plan usage and announcements. It does not scroll with the navigation, so keep it short; use `rail` to swap it for a compact control in the icon rail.           |
| `footer`    | `{ rail: boolean }` | Named slot. The collapse trigger renders after this content in the same row, under one full-width separator, so a profile block and the trigger read as one footer. In the icon rail the row stacks and the trigger becomes the expand button. |

## Exposed

| Method      | Notes                                                                                                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `measure()` | Re-reads the rail's natural width. For a host that reveals the sidebar _after_ mount (a viewport change out of a mobile layout): a rail measured while `display: none` reports 0, which would strand it invisible. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state="closed"` on the root while the rail is collapsed (out of the layout, down to the icon rail, or a zero-wide column), `data-state="open"` otherwise. It is the committed state, gated on `!resizing` like `inert`.
- `data-state` on the panel (`__panel`) is the motion driver: `closed` whenever `!open`, **including during a drag**, `open` otherwise, absent when the rail can neither collapse nor resize.
- `data-resizing` on the root and the handle while a pointer drag is in flight; `data-preview` on the collapsed edge zone while it shows the preview sliver. With the root's `data-state` these are **reported state for styling hooks and tests, not the motion driver**.
- `data-rail` on the root, the panel and the `secondary` region while `collapsible="icon"` is collapsed: the rail stays in the layout as a `var(--size-14)` content column beside its 1px border, is **not** `inert` or `aria-hidden`, renders no edge affordance, and its footer trigger becomes `__expand` (`Expand sidebar`, `medium`). Menu rows carry `data-rail` too: labels go screen-reader-only and into a `Tooltip`, tags and group labels step aside, rows without an icon and inline sub-menus are hidden. On a collapse `data-rail` lands once the column has finished narrowing (the full layout fades out first); on an expand it clears at once.
- Column (`collapsible="column"`): collapsed, the root is `data-state="closed"`, `inert` and zero wide, with no trailing border once closed, and never `data-rail`. No `__collapse`, `__expand` or footer band renders. With `resizable`, `__expand-handle` is a `role="separator"` on the collapsed edge, rendered only while collapsed.
- Internal only, not consumer styling hooks (see Motion & Animations): `data-collapsing` (root and panel, while an icon rail narrows before `data-rail` lands or a column narrows to nothing), `data-entering` (panel, while the layout that took over fades in), `data-hydrated` (root, once mounted: turns the native `resize: horizontal` pre-hydration fallback off for the JS handle), `data-settled` (root and panel, two frames after mount: motion stays off until then so a restored state lands in place), `data-leaving` (root, while an off-canvas panel slides out before the width drops).
- Region testids: `__panel` (the fixed-width inner panel), `__header`, `__nav`, `__scroll`, `__secondary`, `__footer`, `__collapse` (the trigger), `__handle` (the drag separator), `__expand-zone` (the collapsed off-canvas edge), `__expand` (the expand button, in the zone or the icon rail's footer), `__expand-handle`.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` `false`, `shortcut` binds no Ctrl+B / Cmd+B and drops `aria-keyshortcuts`; the toggle buttons and the handle's arrow keys keep working.

## Motion & Animations

Collapsing and expanding is **CSS-only, driven by a state the component sets**, not by
JavaScript computing an inline `transition` string. The panel carries `data-state="open|closed"`
from `collapsed` (it follows the model during a drag too, unlike the root's committed
`data-state`); the panel's own `data-[state=closed]:` variants and the root's
`has-[>div[data-state=closed]]:` variants carry the width/translate/opacity targets and the
leave-phase easing. The root's variant is **scoped to its own panel by structure** (`> div`), so a
`data-state` inside a slot (an open accordion, a closed menu) never collapses the rail. The
attribute is in the server-rendered HTML, so the first paint lands in the right state before Vue
has hydrated, and the motion plays whenever the state changes. `sidebar/presets/transitions.ts` no longer
exists: the only place that still computes a transition in JS is the collapsed-rail preview sliver
below, because its width comes from a pointer/focus gesture on a _sibling_ element, not from that
boolean, and CSS has no way to react to a sibling's hover state without an intrusive DOM
restructuring this component does not take on.

| Trigger                                                                                        | Animation / Transition                                                                                                                                                                                               | Mechanism                                                                                                                                                                                                                                             | Reduced-motion fallback                                                            |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| rail expands                                                                                   | `width` and `min-width` take the sized values in one step (the page reflows once), then the panel slides in: `translate` -100% → 0, `opacity` → 1                                                                    | root `has-[>div[data-state=closed]]:` off; panel base classes `duration-moderate-02` · `ease-expressive-entrance`                                                                                                                                     | `motion-reduce:transition-none motion-reduce:translate-none`                       |
| rail collapses                                                                                 | the panel slides out inside the held width (`translate` 0 → -100%, `opacity` → floor), then `width` and `min-width` drop to 0 in one step (the page reflows once)                                                    | `useSidebarLeave` sets `data-leaving` on the root for the slide (until the panel's `translate` ends, 400 ms at most); `not-data-[leaving]:has-[>div[data-state=closed]]:` holds the zero width back; panel `ease-productive-exit` (same duration)     | no hold: the width drops at once                                                   |
| state restored at mount (a host seeding its persisted `open` / `width` in its own `onMounted`) | none — the restored rail lands in place                                                                                                                                                                              | `not-data-[settled]:transition-none` on the root **and the panel**: `data-settled` is set two frames after mount, so the first frame paints the restored state with motion off and the second gives every later change a rendered style to tween from | —                                                                                  |
| drag in flight                                                                                 | none — width tracks the pointer frame for frame; the panel's `translate` + `opacity` track the **pull progress** (`next / min`), so the pull is legible below the minimum where the rail itself can no longer narrow | `data-resizing` forces `transition-none` on the root **and the panel**; the panel's `translate`/`opacity` come from an inline style for the length of the drag                                                                                        | —                                                                                  |
| icon rail collapses (`collapsible="icon"`)                                                     | the full layout fades out (`opacity` 1 → 0) while the column narrows (`grid-template-columns` sized → rail), then the rail layout takes over and fades in (`animate-fade-in`)                                        | root `grid` with `transition-all` · `duration-moderate-02` · `ease-productive-exit`; `useSidebarRailMotion` sets `data-collapsing` until the root's own `transitionend` (or the duration plus 48 ms), then `data-rail` and `data-entering`            | `motion-reduce:transition-none motion-reduce:animate-none`: the rail lands at once |
| icon rail expands                                                                              | the rail layout leaves at once, the column widens (`grid-template-columns` rail → sized) and the full layout fades in (`animate-fade-in`); a click on the resize handle expands without the fade                     | `data-rail` cleared with the model; root `ease-productive-entrance`; `data-entering` on the panel for the duration                                                                                                                                    | `motion-reduce:transition-none motion-reduce:animate-none`                         |
| icon rail dragged open from the handle                                                         | none — the column tracks the pointer between the rail width and the minimum, and the full layout's `opacity` tracks how far it has been pulled; release below the minimum settles back to the rail                   | inline `grid-template-columns` and `opacity` with `transition: none` for the length of the drag (a press that moves under 3px is a click, not a drag)                                                                                                 | —                                                                                  |
| column collapses (`collapsible="column"`)                                                      | the content fades out (`opacity` 1 → 0) while the column narrows (`grid-template-columns` sized → 0); the trailing border drops once it has closed                                                                   | the icon rail's track and classes with a zero target; `data-collapsing` until the root's own `transitionend` (or the duration plus 48 ms), then `data-[state=closed]:not-data-[collapsing]:border-e-0`                                                | `motion-reduce:transition-none`: the column closes at once                         |
| column expands                                                                                 | the column widens (`grid-template-columns` 0 → sized) and the content fades in (`animate-fade-in`)                                                                                                                   | root `ease-productive-entrance`; `data-entering` on the panel for the duration                                                                                                                                                                        | `motion-reduce:transition-none motion-reduce:animate-none`                         |
| column dragged below the minimum, or pulled out from the collapsed edge                        | none — the column tracks the pointer between zero and the minimum, the panel holds the minimum width, and its `opacity` tracks how far the column is open; the same values on both sides of the collapse threshold   | inline `grid-template-columns`, panel `width` and `opacity` with `transition: none` for the length of the drag                                                                                                                                        | —                                                                                  |
| column released below the minimum                                                              | the column finishes to zero (past the threshold) or springs back to the minimum (before it), from where the pull left it                                                                                             | the inline values are cleared on release, so the root's and the panel's own transitions take over                                                                                                                                                     | `motion-reduce:transition-none`                                                    |
| collapsed edge affordance appears / leaves                                                     | `animate-fade-in` / `animate-fade-out`                                                                                                                                                                               | Vue `<Transition>`                                                                                                                                                                                                                                    | `motion-reduce:animate-none`                                                       |
| collapsed rail previews / retracts                                                             | `width` 0 ↔ `--size-10` (the panel does not move — the sliver is surface only)                                                                                                                                       | JS-computed inline `transition` (`duration['moderate-02']` · `curve['expressive-entrance']`) while entering; the sliver snaps back the instant the inline style is cleared on leave                                                                   | `prefers-reduced-motion` short-circuit while entering                              |
| preview zone widens to the sliver                                                              | `width` `--size-6` ↔ `--size-10`, snapped (the zone is an invisible hit area, so no layout property animates)                                                                                                        | pure CSS `hover:` / `focus-within:` on the zone itself — no JS, no transition                                                                                                                                                                         | —                                                                                  |
| expand affordance rides the sliver in                                                          | `translate` `calc(-1 * --size-10)` ↔ 0, `opacity` 0 ↔ 1                                                                                                                                                              | pure CSS `group-hover:` / `group-focus-within:` — no JS                                                                                                                                                                                               | `motion-reduce:transition-none motion-reduce:translate-none`                       |
| rail trailing-edge line on hover / focus / drag / preview                                      | `transition-opacity`                                                                                                                                                                                                 | Tailwind default (see note)                                                                                                                                                                                                                           | `motion-reduce:transition-none`                                                    |

An off-canvas rail's own `width` and `min-width` never transition (R1-F9-1): an animated width
lays the page out again on every frame. The width takes its target in one step, timed so the page
column reflows once: at the start of an expand, and at the end of a collapse, after the panel has
slid out inside the held width. On release after a drag the panel's `translate` and `opacity`
finish from wherever the pull left them, and the rail takes its final width at once.

Icon mode (`collapsible="icon"`) is the exception (SB-CS-2, which replaces the icon-mode clause of
R1-F9-1): its column is a one-track `grid` whose `grid-template-columns` transitions between the
sized width and the rail width, so the page beside it follows the column instead of jumping
200px while the navigation is still on screen. The panel never reflows during it: it keeps the
sized width until the column has finished narrowing, fades out as the column closes over it, and
only then switches to the rail layout, which fades in. An expand runs the other way: the rail
layout leaves at once and the full layout fades in while the column opens.

Column mode (`collapsible="column"`, SB-CS-6) reuses that track with a collapsed width of zero and
no rail layout. Its drag differs from the off-canvas one on purpose: the panel is not carried by
the closing edge (`translate`), it stays anchored to the bar beside it and the edge closes over it,
the same picture as the collapse it previews. The model flips at the threshold while the pointer is
down, like every mode, but nothing visual depends on that flip, so the gesture has no step.

The root carries both `min-w-(--sidebar-min-width)` (the clamp a server-rendered rail lands in
before any JS runs) and `not-data-[leaving]:has-[>div[data-state=closed]]:min-w-0`, so the floor
flips between 0 and the min token with the width, in the same step.

**The gesture has three phases: resize, fade, remove.** Between `min-width` and `max-width` the
rail resizes and nothing fades. Once the pull reaches the **minimum** and the user persists, the
content begins to **fade** while the rail keeps following the pointer. Past the collapse threshold,
release **removes** it; release before the threshold springs the rail back to the minimum at full
opacity.

**A drag tracks the pointer past the minimum width.** `min-width` is a resting constraint, not a
gesture one: `data-[resizing]:min-w-0` releases it while a pointer is down, so the rail's edge
follows the pointer for the whole gesture. Pinning it instead stops the rail under the pointer for
the last `COLLAPSE_SNAP` px and then jumps the whole snap distance in one frame the instant
`collapsed` flips: measured 256 > 196, in a gesture that is otherwise 4px per frame.

**Above the minimum the panel is the rail, at the rail's width.** Below it the panel holds the
minimum and is carried by the closing edge: it does not reflow further, because the minimum is the
width the rail's labels were fitted to and narrowing past it truncates them (measured: `SQL
Database` ellipsizes at 225px). It keeps `min-width` and takes an inline `translate` of
`railWidth - minWidth`, holding its trailing edge flush with the rail's (measured gap: 0px at every
sample). Leaving it at `translate: 0` pins the content in place while the rail's edge sweeps across
it: the reading that the content sits on a layer _beneath_ the rail rather than being carried by
it. Sliding it by pull progress while the rail stands still is the same failure, louder.

**`inert` commits on release, not mid-gesture.** `collapsed` flips while the pointer
is still down, so the collapsed _semantics_ are gated on `!resizing`: a rail that is visible and
tracking the pointer is never removed from the accessibility tree.

An inline value that overrides one of these classes must be written as **`translate`**, never
`transform`: the resting values come from `translate-x-0` / `data-[state=closed]:-translate-x-full`,
which in Tailwind v4 compile to the standalone `translate` property. `transform` is a _different_
property, so an inline `transform` does not override the class: the two compose. Writing the same
property the class writes is what makes the inline value win.

The collapse takes `ease-productive-exit`, not `ease-expressive-exit`. `expressive-exit` is
`cubic-bezier(0.95, 0.05, 0.8, 0.04)`: near-flat for most of its run and near-vertical at the end.
That reads as intent on an opacity, but on a layout width it holds the rail still and then snaps it
shut. The exit curve for the rail's own box is the productive one.

The panel holds the rail's width (`calc(var(--sidebar-width) - 1px)`) so it slides out whole
instead of reflowing. `--sidebar-width` is the rail's **border** box; the 1px is the root's own
`border-r`, so the panel fills exactly the box it sits in. At the full width it ran under the
hairline, and every row and the scrollbar moved 1px right the moment the width was set: after a
server-rendered first paint, where the width is not yet set and the panel fills the box on its own.

### Progressive enhancement — what still needs JavaScript, and what does not

| Interaction                                                               | Works before hydration? | Why                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial paint — correct width/collapsed state, no flash                   | Yes                     | The panel's `data-state` and the width/min/max custom properties are all in the server-rendered HTML; the CSS reacts with no script running                                                                                                                                                                                                                                                                                                   |
| Collapse / expand _motion_ once triggered                                 | Yes, as CSS             | The animation itself (`has-[>div[data-state=closed]]:` width/translate/opacity, the enter/exit curve) is CSS, not a JS-computed `transition` string — it plays correctly whenever the panel's `data-state` changes                                                                                                                                                                                                                            |
| Collapsing / expanding _before hydration_                                 | No                      | The visible trigger is the `IconButton`'s `@click`, which needs Vue's event binding; nothing else toggles the rail. Only the motion mechanism is CSS-only, not yet the trigger                                                                                                                                                                                                                                                                |
| Trailing-edge accent line, hover/focus states already visible on the page | Yes                     | Plain `:hover`/`:focus-visible` on elements Vue did not need to attach — real from first paint                                                                                                                                                                                                                                                                                                                                                |
| Collapsed-rail hover/focus preview sliver                                 | No                      | The zone that is hovered and the rail whose width grows are siblings (the rail must stay a sibling of the affordance — see "The collapsed rail previews itself" — so CSS has no cross-sibling hook without restructuring the DOM)                                                                                                                                                                                                             |
| Drag-to-resize                                                            | Baseline only           | `resizable` adds native CSS `resize: horizontal` on the root as a zero-JS fallback (works pre-hydration, respects the same `min-width`/`max-width`); once mounted (`data-hydrated`) it is switched off (`resize-none`) in favor of the custom `role="separator"` handle, which alone provides the accessible name, `aria-valuenow`, keyboard nudge, snap-to-collapse, and a consistent cross-browser affordance the native resize grip cannot |
| Keyboard nudge, snap-to-collapse                                          | No                      | Inherently require reading pointer/key input; no CSS equivalent                                                                                                                                                                                                                                                                                                                                                                               |

The native `resize` grip renders at the box's corner and is not stylable consistently across
browsers (Chromium exposes `::-webkit-resizer`; Firefox does not): it is a functional, not visual,
fallback for the brief pre-hydration window, not a replacement for the handle's design.

## Tokens

| Region                             | Token (TOKENS.md)                                                                       |
| ---------------------------------- | --------------------------------------------------------------------------------------- |
| typography                         | .text-body-sm                                                                           |
| surface                            | `var(--bg-surface)`                                                                     |
| text                               | `var(--text-default)`                                                                   |
| spacing                            | `var(--spacing-md)`, `var(--spacing-xs)`, `var(--spacing-2xs)`                          |
| shape                              | `var(--shape-control)`                                                                  |
| ring                               | `var(--ring-color)`                                                                     |
| resize handle line                 | `var(--accent)`, `var(--border-width-2)` wide                                           |
| resize handle hit area             | `var(--spacing-xs)`                                                                     |
| rail width bounds                  | `var(--container-3xs)` … `var(--container-sm)` (via `minWidthToken` / `maxWidthToken`)  |
| collapsed preview sliver           | `var(--size-10)`                                                                        |
| collapsed edge zone                | `var(--size-6)` at rest, `var(--size-10)` while previewing; `cursor: col-resize`        |
| collapsed column separator         | `var(--spacing-xs)` wide, `var(--accent)` line on hover and focus; `cursor: col-resize` |
| expand button offset past the edge | `var(--spacing-2xs)` (container padding, so the boxes stay flush)                       |

The `<nav>` region hands its own fill down to the rows inside it as
`--sidebar-menu-item-ring-offset` and `--sidebar-menu-ring-offset`, both `var(--bg-surface)`. That is what makes a
focus ring on a `SidebarMenuItem` or any `SidebarMenu` row read against the sidebar rather than against the page
canvas the tokens fall back to.

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Landmarks: the root is the `<nav>` landmark, named by `ariaLabel` (default `Sidebar`); header, scrolling navigation, footer and resize handle all sit inside it, so axe's `region` rule finds nothing outside (F12-KF-3). The scroll region (`__nav`) is a plain `div`. While an `offcanvas` rail is collapsed, the strip that brings it back is a `<nav>` with the same name (the rail is `inert`, so only one is in the tree). No unnamed or duplicate `complementary` landmark.
- Visible focus: the resize handle draws `focus-ring-inset`; the composed controls keep their own focus ring.
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
  The **scroll viewport is not a tab stop** (`tabindex="-1"` on the built-in `ScrollArea`): it holds
  focusable rows, so `Tab` reaches the first row directly. It keeps `var(--spacing-2xs)` of padding
  (and `scroll-padding`) inside the clip, because the first row's ring (`ring-2` over
  `ring-offset-2`) reaches 4 px past the row.
  The **drag handle is a focusable `role="separator"`** (ring inset because the rail clips past its
  edge): `ArrowLeft` / `ArrowRight` nudge the width, `ArrowLeft` at the minimum width collapses,
  `ArrowRight` from the collapsed splitter restores. That splitter also restores on a click, so the
  edge is never drag-only; on an icon rail a click on the handle expands, and a press that moves
  under 3px is a click, not a drag.
- **Focus follows the rail**: when a collapse makes the focused control `inert`, or an expand removes
  it, focus moves to its counterpart (`useSidebarFocus`): from the collapse trigger or a row to the
  expand button, from the drag handle to the collapsed splitter, and back. In column mode it moves to
  the collapsed separator. A pointer press on a trigger or a handle, and focus outside the sidebar,
  move nothing.
- **Shortcut** (`shortcut`): Ctrl+B / Cmd+B toggles `open` page-wide, except while focus is in an
  input, a textarea, a select or a contenteditable host, or when another handler already called
  `preventDefault`. The collapse and expand triggers carry `aria-keyshortcuts="Control+B Meta+B"`.
- **Icon rail** (`collapsible="icon"`): every row keeps its label as its accessible name (visually
  hidden, not removed), shown in a `Tooltip` on hover and focus toward the inline end. Activating a drill row in the rail expands the sidebar first.
- **Column** (`collapsible="column"`): the host's toggle brings the `inert` sidebar
  back, so it carries the name and `aria-expanded`. With `resizable` the collapsed-edge separator is
  focusable, named `Expand sidebar by dragging`, reports `aria-valuenow="0"`, and expands on
  `ArrowRight` or a press.
- ARIA: each separator is named (`resizeAriaLabel` / `expandAriaLabel`), the collapse trigger by
  `collapseAriaLabel`. Both separators are **window splitters** and report `aria-valuenow` (the
  sized width in px, `0` while collapsed), `aria-valuemin="0"` and `aria-valuemax` (the resolved
  `maxWidthToken`); without them axe reports `aria-required-attr`. The minimum is `0`, not the
  minimum width token, because collapsed is a real position: the rail never rests between 1 px and
  the minimum.
- A **collapsed offcanvas rail is `inert`** (no tab stops; an icon rail keeps its rows reachable):
  still mounted so its width can animate, which is why the control that brings it back is its sibling.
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
  affordance that brings it back. None of that is expressible as an args delta on a static story,
  and the page morphing beside it needs a sibling to morph against.

- Icon Rail: **justified addition.** `collapsible="icon"` with `shortcut`, starting collapsed: the
  icon rail, its tooltips, the `{ rail }` footer scope and the Ctrl+B toggle are a distinct
  presentation and interaction that no args delta on Default shows.

- Column: **justified addition.** `collapsible="column"` beside a bar the example owns: the host's
  toggle, the column closing to nothing, the continuous drag below the minimum and the separator
  on the collapsed edge are a distinct interaction that no args delta on another example shows.

Every story composes `SidebarMenu` for its rows and groups.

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
- Do not add examples beyond Default + per `variant` + per `size` + Disabled, unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
