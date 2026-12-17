---
name: sidebar
category: layout
structure: composition
status: implemented
spec_version: 18
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3735-14866
  node_id: 3735:14866
checksum: 40001206fd77cb6e2e90537c616f79012cf475e9684bc6eda34bb1e300a4c603
created: 2026-05-22
last_updated: 2026-12-17
---

# Sidebar — Component Spec

## Purpose

Helps users move between views or sections. Composable application sidebar with optional header and
footer regions; navigation content scrolls inside a built-in `ScrollArea`.

It also owns **the rail gesture**: sizing the sidebar by dragging its trailing edge, and collapsing
it out of the layout entirely. That belongs here rather than in each shell: the interaction is not a
small one (a pointer drag that crosses the collapse boundary continuously, a keyboard equivalent,
token-derived bounds, a phase-aware transition, and an affordance that brings a collapsed rail back),
and every app that has a sidebar wants the same one. Two shells re-implementing it is how the two
drift apart.

Both halves are **opt-in and independent**: `resizable` adds the drag, `collapsible` adds the
collapse trigger and the edge affordance. `collapsible="icon"` collapses to an **icon rail** instead
of leaving the layout, `collapsible="column"` narrows the sidebar to nothing beside a bar its host
keeps, and `shortcut` adds the Ctrl+B / Cmd+B toggle. With neither set the component renders exactly as it
always has, with the host owning the width: every existing consumer is unaffected.

## When to use

- Use Sidebar only when not using ConsoleLayout, which already renders the rail; put a SidebarMenu inside it.
- The persistent navigation column of an app shell, with an optional header (brand, workspace switcher) and footer (profile, settings) around a scrolling `SidebarMenu`.
- The user should be able to resize the rail by dragging its trailing edge (`resizable`) or take it out of the layout and bring it back (`collapsible`).
- Wide work surfaces where the navigation should shrink to its icons rather than disappear (`collapsible="icon"`), so a destination stays one click away.
- The second level of a two-bar navigation, beside an icon bar that never collapses (`collapsible="column"`): the bar holds the toggle, the sidebar only narrows away and comes back.
- The rail's size or collapsed state must survive navigation or reloads: bind `v-model:width` and `v-model:open` and persist them in the app.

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

- Put a `SidebarMenu` with `role="presentation"` in the default slot; the sidebar already renders the `nav` landmark and its `aria-label` (default `'Sidebar'`) names the region.
- Group the rows with `SidebarMenu.Group`; the sidebar has no group part of its own.
- Without `resizable` or `collapsible`, size the rail with a width class on the root; with either set, the sidebar owns the width and clamps it between `min-width-token` and `max-width-token`.
- When the sidebar is revealed after mount (for example leaving a mobile layout where it was hidden), call the exposed `measure()` so the rail does not keep a zero width.
- Keep the profile block in the `footer` slot; with `collapsible`, the collapse trigger renders in the same footer row.
- With `collapsible="icon"`, give every top-level `SidebarMenu.Item` and drill `SidebarMenu.SubTrigger` an icon: rows without one (and inline sub-menus) step aside in the rail. Use the `{ rail }` slot scope to compact header and footer content (an avatar without the name).
- Turn on `shortcut` for one sidebar per page only; Ctrl+B / Cmd+B is a page-wide key.

## Usage

Navigation is a [`SidebarMenu`](./menu.md) in the default slot. It owns no shell, fills the width the
sidebar gives it, and adds no outer margin, so the sidebar keeps the regions and the scrolling,
and the menu keeps the rows, the groups, the nesting and the drill levels.

Two details are what make the pair correct, and neither costs more than one attribute:

- **`role="presentation"` on the `SidebarMenu`.** `Sidebar` already renders the `<nav>` landmark; without
  this the menu adds a second one, duplicating it in the landmark list. The menu drops its
  `aria-label` along with the role, so the sidebar's `ariaLabel` remains the one name for the
  region: nothing else to unset.
- **Nothing to wire for focus rings.** The sidebar hands its own surface down as
  `--sidebar-menu-ring-offset` / `--sidebar-menu-item-ring-offset`, so every row's focus ring is offset against the
  sidebar fill rather than the page canvas.

```vue
<script setup>
  import Avatar from '@aziontech/ui/avatar'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import Menu from '@aziontech/ui/sidebar-menu'
  import Sidebar from '@aziontech/ui/sidebar'
  import SidebarFooter from '@aziontech/ui/sidebar-footer'
  import SidebarHeader from '@aziontech/ui/sidebar-header'
  import { ref } from 'vue'

  const accountMenuOpen = ref(false)
</script>

<template>
  <Sidebar
    aria-label="Console"
    class="h-screen w-[280px]"
  >
    <template #header>
      <SidebarHeader>
        <!-- search, branding — stays put while the navigation below it scrolls -->
      </SidebarHeader>
    </template>

    <Menu role="presentation">
      <!-- Renders nothing until a drill level is pushed, so it needs no v-if. -->
      <SidebarMenu.Back />

      <SidebarMenu.Group>
        <SidebarMenu.Item
          label="Home"
          icon="az az-home"
          href="/"
          selected
        />
      </SidebarMenu.Group>

      <SidebarMenu.Group label="Build">
        <SidebarMenu.Item
          label="Applications"
          icon="az az-applications"
          href="/applications"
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

      <SidebarMenu.Group label="Account">
        <SidebarMenu.Sub>
          <SidebarMenu.SubTrigger
            label="Settings"
            icon="az az-settings"
            type="drill"
          />
          <SidebarMenu.SubContent>
            <SidebarMenu.Group label="Organization">
              <SidebarMenu.Item
                label="General"
                href="/settings/general"
              />
              <SidebarMenu.Item
                label="Members"
                href="/settings/members"
              />
            </SidebarMenu.Group>
          </SidebarMenu.SubContent>
        </SidebarMenu.Sub>
      </SidebarMenu.Group>
    </SidebarMenu>

    <template #footer>
      <SidebarFooter class="flex items-center gap-(--spacing-xs)">
        <Avatar
          variant="square"
          size="small"
          src="/avatar.jpg"
          alt="Alex Moreira"
        />
        <span class="min-w-0 flex-1 truncate text-label-sm text-(--text-default)">
          Alex Moreira
        </span>
        <DropdownMenu
          v-model:open="accountMenuOpen"
          side="top"
          align="end"
        >
          <DropdownMenu.Trigger>
            <IconButton
              icon="az az-ellipsis-vertical"
              aria-label="Account menu"
              variant="outline"
              size="small"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="settings"
              label="Account Settings"
            />
            <DropdownMenu.Item
              value="logout"
              label="Log Out"
            />
          </DropdownMenu.Group>
        </DropdownMenu>
      </SidebarFooter>
    </template>
  </Sidebar>
</template>
```

### Resizable and collapsible — the console rail

Turn the gesture on and the sidebar owns its own width: `v-model:width` is the sized width in px
(`null` until the sidebar measures its own natural width on mount, after which the drag owns it),
and `v-model:open` is whether it is in the layout at all. Persist both in the consuming app:
they are the user's choice, and a shell that remounts per route would otherwise lose them on every
navigation.

The collapse trigger renders **at the bottom**, in the footer region, trailing whatever the footer
slot holds, so the profile block and the trigger read as one row, which is the arrangement a
console rail wants. That is why the trigger belongs to the component and not to the footer content:
it must survive whatever the consumer puts there, and it must go inert with the rail when the rail
collapses. The footer region becomes a centred flex row when `collapsible` is set, and the slot
content takes `min-w-0 flex-1`.

The **band** (the separator and the space above it) then belongs to that row rather than to the
footer content, which is what makes the line run the full width of the region _past_ the trigger
instead of stopping short of it, and what keeps the trigger on the content's line instead of half a
padding above it. `SidebarFooter` drops its own `border-t` / top padding whenever it is inside a
collapsible sidebar for that reason, and **any other footer content must not add its own top
padding** either.

Both icon-only controls (the collapse trigger and the expand button) carry a **`Tooltip`** whose
text is the same string as their accessible name, so a pointer user gets the label a screen reader
already had, and the two cannot drift.

#### The collapsed rail previews itself

A collapsed rail leaves nothing on the page, so the way back has to be discoverable without being
visible at rest. Resting the pointer in the leading-edge zone (or landing focus in it) **animates
the rail back in to `--size-10`** and morphs the page beside it on the same frames, so the way back
is something the user _sees happen_ rather than a 2 px line they have to find and trust. Leaving
the zone carries the sliver out again on the exit curve.

Six things make it hold together:

- **The zone grows with the sliver.** It is `--size-6` at rest and `--size-10` while previewing, so
  it always spans exactly what it opened. A fixed narrow zone would end where the sliver begins and
  flicker the preview on and off as the pointer crossed that seam. Both widths come from the
  **fixed** `--size-*` scale, never `--spacing-lg`/`xl`/`2xl`, which are breakpoint-responsive: an
  `--spacing-xl` zone is 48 px on desktop, far more of the page's leading edge than a hit target
  should claim.
- **The sliver shows the rail's surface, not its content.** The panel stays parked off the leading
  edge and only the rail's own fill and padding come in. A `--size-10` window onto a panel laid out
  for its committed width would cut every row mid-glyph: icons sit at 28–44 px, so 40 px clips all
  of them, and a chopped column reads as a rendering fault rather than an invitation.
- **The button sits after the line, not on the sliver.** The line marks the edge; the button is
  what you reach for beyond it. It is placed at the zone's `left-full`, and because the zone's
  width _is_ the sliver's width, `100%` tracks that trailing edge frame for frame with no
  transition of its own. Its leading `--spacing-2xs` is **padding inside the container, never a
  margin**: the container has to stay flush against the zone so the two boxes touch. A gap there
  belongs to neither, and a pointer crossing it fires `pointerleave`: retracting the sliver out
  from under the very button it was travelling to.
- **The affordance moves with the sliver, it does not appear on top of it.** The button is parked
  `--size-10` past the leading edge and shares the rail's own `transition` string, so the two are
  one movement rather than two that overlap. That timing has to be inline: the rail's
  `duration['moderate-02']` / `curve['expressive-entrance']` live in `presets/transitions.ts` as JS
  values, and `duration-*` / `ease-*` utilities only resolve steps the theme registers as CSS
  variables (`duration-fast-02` is not one, and silently emits nothing).
- **The accent line marks the rail's own trailing edge, in every state.** It lives inside the rail
  rather than in the zone, so it is the same mark whether the rail is sized, being dragged, or
  previewing, and it travels with that edge by construction. A line drawn on the zone's leading
  edge instead would be left standing at the page edge the sliver had just moved away from:
  pointing at nothing.
- **Clicking the splitter brings the rail back.** The preview has already shown what is behind
  that edge; making the user travel to a button to accept it is a step the gesture does not need.
  So the collapsed edge is one control with two readings: press and pull to size the rail, press
  and release to restore it, and it wears **`cursor: col-resize`** in both, the same splitter
  cursor as the expanded rail's handle. (It was `grab`/`grabbing`, which promised picking the rail
  up and moving it; what the pointer is on is a splitter.) The click sits on the `role="separator"`
  element itself, not on the zone wrapper: a bare `div` with a click handler and no key handler
  fails `vuejs-accessibility/click-events-have-key-events`, and the separator already answers
  `ArrowRight`. A collapsible-only rail therefore has no click target: without `resizable` there
  is no splitter, and keeps the expand button as its affordance. A drag is told from a click by
  `TAP_SLOP` (3 px): the browser fires `click` after every `pointerup`, so without that guard a
  pull the user aborted below the commit threshold would be answered by expanding the rail anyway
  : the opposite of what they did.
- **A preview is not a restore.** The rail stays `inert` throughout, so the sliver
  itself is never the thing that is clicked: the click lands on the splitter zone in front of it.
  The button and the drag remain, so the preview is additive to the affordance rather than a
  replacement for it: it costs a keyboard user nothing and gives a pointer user the whole edge as
  the target.

A collapsed rail also **drops its trailing border**: `width: 0` still paints a border, so without
this the only trace of a fully collapsed rail would be a 1 px line down the page.

```vue
<script setup>
  import Menu from '@aziontech/ui/sidebar-menu'
  import Sidebar from '@aziontech/ui/sidebar'
  import SidebarFooter from '@aziontech/ui/sidebar-footer'
  import { ref } from 'vue'

  // Persisted by the app — the rail remounts per route, the user's choice must not.
  const open = ref(true)
  const width = ref(null)
</script>

<template>
  <!-- The host row is `relative`: the affordance that brings a collapsed rail back is
       positioned against it, because a collapsed rail is 0 px wide and would clip it. -->
  <div class="relative flex h-screen min-h-0">
    <Sidebar
      v-model:open="open"
      v-model:width="width"
      resizable
      collapsible
      aria-label="Console"
    >
      <Menu role="presentation">
        <SidebarMenu.Group label="Build">
          <SidebarMenu.Item
            label="Applications"
            icon="az az-applications"
            href="/applications"
            selected
          />
        </SidebarMenu.Group>
      </SidebarMenu>

      <template #footer>
        <SidebarFooter class="flex items-center gap-(--spacing-xs)">
          <!-- the account block from Usage above; the collapse trigger trails it -->
        </SidebarFooter>
      </template>
    </Sidebar>

    <main class="min-w-0 flex-1"><!-- the page --></main>
  </div>
</template>
```

The page beside it needs nothing: the sidebar's width changes in one step and a `flex-1` sibling
reflows to fill the freed space once.

#### A column beside a bar the host keeps

`collapsible="column"` is for a navigation in two bars (SB-CS-6): an icon bar that never collapses,
owned by the host, and this sidebar as the second level beside it. The bar is what stays on the
page, so the sidebar needs neither an icon rail nor a way back of its own:

- **Collapsed, the column narrows to nothing.** It takes the icon rail's motion (the column closes
  while the content fades), with a collapsed width of zero. There is no rail layout: `rail` stays
  `false` in every slot scope and in the context, so rows never switch to their icon form.
- **The host owns the toggle.** The sidebar renders no collapse trigger, no expand button and no
  edge preview: nothing appears on hover. The host flips `v-model:open` from its own control (a
  button in the bar, a shortcut); `shortcut` still works when the host wants Ctrl+B / Cmd+B here.
- **The drag is one continuous gesture** (with `resizable`). Above the minimum the sidebar resizes.
  Below it the column keeps following the pointer, the panel holds the minimum width (it does not
  reflow) and is covered by the closing edge, and its opacity tracks how far the column has been
  pulled. Past the collapse threshold the model flips, and a release collapses; a release before
  it springs back to the minimum. Nothing jumps at the threshold: the column, the panel width and
  the opacity are the same function of the pointer on both sides of it.
- **A separator stays on the collapsed edge** (with `resizable`). The root clips everything at zero
  width, so this separator is a sibling of the root, `var(--spacing-xs)` wide at the inline start of
  the root's positioned ancestor: give the sidebar a `relative` wrapper. Dragging it pulls the
  sidebar back out, tracking the pointer; a press without a drag, or `ArrowRight`, expands it. It
  shows the accent line on hover and focus, and nothing else.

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

| Model           | Type             | Default | Emits          | Notes                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------- | ---------------- | ------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open`  | `boolean`        | `true`  | `update:open`  | Whether the rail is in the layout. `false` collapses it: out of the layout (`collapsible` `true` / `'offcanvas'`), down to its icon rail (`'icon'`) or to a column of zero width (`'column'`) — by the trigger, the drag crossing the snap boundary, the keyboard nudge, or a double-click on the handle. Same name as shadcn's Sidebar `open`; the layouts that compose it call the same state `navigationOpen`. |
| `v-model:width` | `number \| null` | `null`  | `update:width` | The sized width in px, already clamped to the token bounds and emitted continuously during a drag. `null` means _not sized yet_: the sidebar seeds it from its own natural width on mount, after which the gesture owns it. px is the model's native unit because it is the outcome of a pointer gesture; the **bounds** come from tokens (`minWidthToken` / `maxWidthToken`).                                    |

Every model is inert unless `resizable` or `collapsible` is set. With neither, no inline width is
applied and the host's own `class="w-[280px]"` governs exactly as before. The models are declared
with `defineModel`, so their `update:*` events are not hand-declared.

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
- `data-state="closed"` on the root while the rail is collapsed (out of the layout, or down to the icon rail), `data-state="open"` otherwise
- `data-rail` on the root, the panel and the `secondary` region while `collapsible="icon"` and
  collapsed; the rail stays in the layout with a `var(--size-14)` content column beside its 1px
  border, is **not** `inert` or `aria-hidden`, renders no edge affordance, and its footer
  trigger becomes `__expand` (`Expand sidebar`, `medium` in the rail). Menu rows inside it
  carry `data-rail` too: labels become screen-reader-only and move into a `Tooltip`, tags and group
  labels step aside, rows without an icon and inline sub-menus are hidden. `data-rail` lags the
  model on a collapse: it is set once the column has finished narrowing, so the full layout fades
  out before the rail layout takes its place, and it is cleared at once on an expand.
- `data-collapsing` on the root and the panel while an icon rail narrows, before `data-rail` lands,
  and while a column (`collapsible="column"`) narrows to nothing: internal only (see Motion &
  Animations); not a documented consumer styling hook.
- Column (`collapsible="column"`): collapsed, the root is `data-state="closed"`, `inert` and zero
  wide, with no trailing border once the column has closed; it never carries `data-rail`. No
  `__collapse`, `__expand` button or footer band is rendered. With `resizable`, `__expand-handle` is a
  `role="separator"` on the collapsed edge, a sibling of the root, rendered only while collapsed.
- `data-entering` on the panel while the layout that just took over (the rail after a collapse, the
  full layout after an expand) fades in: internal only; not a documented consumer styling hook.
- `data-resizing` on the root and on the handle while a pointer drag is in flight
- `data-preview` on the collapsed edge zone while it is showing the rail's preview sliver
- `data-state` / `data-resizing` / `data-preview` are **reported state, not the motion
  driver**: the collapse/expand animation itself runs off the panel's own `data-state` (see
  Motion & Animations), so these attributes exist for consumer styling hooks and for tests, not
  because the component's own CSS depends on them for that transition.
- `data-hydrated` on the root once Vue has mounted: internal only (switches the native
  `resize: horizontal` pre-hydration fallback back off in favor of the JS-driven handle); not a
  documented consumer styling hook.
- `data-settled` on the root and on the panel two frames after mount: internal only (gates the
  rail's motion off until then, so a state restored at mount lands in place; see Motion &
  Animations); not a documented consumer styling hook.
- `data-leaving` on the root while an off-canvas rail's panel slides out, before the width drops:
  internal only (see Motion & Animations); not a documented consumer styling hook.
- `data-state="closed"` on the panel (`__panel`) whenever the rail is collapsed (`!open`), **including
  during a drag**, `data-state="open"` otherwise; absent when the rail can neither collapse nor resize.
  It is the motion driver; the root's `data-state` is the committed, reported state (gated on
  `!resizing`, like `inert`).
- Region testids derived from the root: `__panel` (the fixed-width inner panel), `__header`, `__nav`, `__scroll`, `__secondary`, `__footer`, `__collapse` (the
  trigger), `__handle` (the drag separator), `__expand-zone` (the collapsed
  off-canvas edge), `__expand` (the expand button, in the zone or the icon rail's footer) and
  `__expand-handle` (the separator on a collapsed column's edge)
- A collapsed offcanvas rail carries `inert`, which also removes it from the accessibility tree, so it holds no tab stops while it is out; an icon rail keeps its rows reachable
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, `shortcut` does nothing: Ctrl+B / Cmd+B is not bound and `aria-keyshortcuts` is dropped; the toggle buttons and the resize handle's arrow keys keep working.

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

| Trigger                                                                                        | Animation / Transition                                                                                                                                                                                               | Mechanism                                                                                                                                                                                                                                                      | Reduced-motion fallback                                                            |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| rail expands                                                                                   | `width` and `min-width` take the sized values in one step (the page reflows once), then the panel slides in: `translate` -100% → 0, `opacity` → 1                                                                    | root `has-[>div[data-state=closed]]:` off; panel base classes `duration-moderate-02` · `ease-expressive-entrance`                                                                                                                                              | `motion-reduce:transition-none motion-reduce:translate-none`                       |
| rail collapses                                                                                 | the panel slides out inside the held width (`translate` 0 → -100%, `opacity` → floor), then `width` and `min-width` drop to 0 in one step (the page reflows once)                                                    | `useSidebarLeave` sets `data-leaving` on the root for the slide (until the panel's `translate` ends, 400 ms at most); `not-data-[leaving]:has-[>div[data-state=closed]]:` holds the zero width back; panel `ease-productive-exit` (same duration)              | no hold: the width drops at once                                                   |
| state restored at mount (a host seeding its persisted `open` / `width` in its own `onMounted`) | none — the restored rail lands in place                                                                                                                                                                              | `not-data-[settled]:transition-none` on the root **and the panel**: `data-settled` is set two frames after mount, so the first frame paints the restored state with motion off and the second gives every later change a rendered style to tween from          | —                                                                                  |
| drag in flight                                                                                 | none — width tracks the pointer frame for frame; the panel's `translate` + `opacity` track the **pull progress** (`next / min`), so the pull is legible below the minimum where the rail itself can no longer narrow | `data-resizing` forces `transition-none` on the root **and the panel**; the panel's `translate`/`opacity` come from an inline style for the length of the drag                                                                                                 | —                                                                                  |
| icon rail collapses (`collapsible="icon"`)                                                     | the full layout fades out (`opacity` 1 → 0) while the column narrows (`grid-template-columns` sized → rail), then the rail layout takes over and fades in (`animate-fade-in`)                                        | root `grid` with `transition-[grid-template-columns]` · `duration-moderate-02` · `ease-productive-exit`; `useSidebarRailMotion` sets `data-collapsing` until the root's own `transitionend` (or the duration plus 48 ms), then `data-rail` and `data-entering` | `motion-reduce:transition-none motion-reduce:animate-none`: the rail lands at once |
| icon rail expands                                                                              | the rail layout leaves at once, the column widens (`grid-template-columns` rail → sized) and the full layout fades in (`animate-fade-in`); a click on the resize handle expands without the fade                     | `data-rail` cleared with the model; root `ease-productive-entrance`; `data-entering` on the panel for the duration                                                                                                                                             | `motion-reduce:transition-none motion-reduce:animate-none`                         |
| icon rail dragged open from the handle                                                         | none — the column tracks the pointer between the rail width and the minimum, and the full layout's `opacity` tracks how far it has been pulled; release below the minimum settles back to the rail                   | inline `grid-template-columns` and `opacity` with `transition: none` for the length of the drag (a press that moves under 3px is a click, not a drag)                                                                                                          | —                                                                                  |
| column collapses (`collapsible="column"`)                                                      | the content fades out (`opacity` 1 → 0) while the column narrows (`grid-template-columns` sized → 0); the trailing border drops once it has closed                                                                   | the icon rail's track and classes with a zero target; `data-collapsing` until the root's own `transitionend` (or the duration plus 48 ms), then `data-[state=closed]:not-data-[collapsing]:border-e-0`                                                         | `motion-reduce:transition-none`: the column closes at once                         |
| column expands                                                                                 | the column widens (`grid-template-columns` 0 → sized) and the content fades in (`animate-fade-in`)                                                                                                                   | root `ease-productive-entrance`; `data-entering` on the panel for the duration                                                                                                                                                                                 | `motion-reduce:transition-none motion-reduce:animate-none`                         |
| column dragged below the minimum, or pulled out from the collapsed edge                        | none — the column tracks the pointer between zero and the minimum, the panel holds the minimum width, and its `opacity` tracks how far the column is open; the same values on both sides of the collapse threshold   | inline `grid-template-columns`, panel `width` and `opacity` with `transition: none` for the length of the drag                                                                                                                                                 | —                                                                                  |
| column released below the minimum                                                              | the column finishes to zero (past the threshold) or springs back to the minimum (before it), from where the pull left it                                                                                             | the inline values are cleared on release, so the root's and the panel's own transitions take over                                                                                                                                                              | `motion-reduce:transition-none`                                                    |
| collapsed edge affordance appears / leaves                                                     | `animate-fade-in` / `animate-fade-out`                                                                                                                                                                               | Vue `<Transition>`                                                                                                                                                                                                                                             | `motion-reduce:animate-none`                                                       |
| collapsed rail previews / retracts                                                             | `width` 0 ↔ `--size-10` (the panel does not move — the sliver is surface only)                                                                                                                                       | JS-computed inline `transition` (`duration['moderate-02']` · `curve['expressive-entrance']`) while entering; the sliver snaps back the instant the inline style is cleared on leave                                                                            | `prefers-reduced-motion` short-circuit while entering                              |
| preview zone widens to the sliver                                                              | `width` `--size-6` ↔ `--size-10`, snapped (the zone is an invisible hit area, so no layout property animates)                                                                                                        | pure CSS `hover:` / `focus-within:` on the zone itself — no JS, no transition                                                                                                                                                                                  | —                                                                                  |
| expand affordance rides the sliver in                                                          | `translate` `calc(-1 * --size-10)` ↔ 0, `opacity` 0 ↔ 1                                                                                                                                                              | pure CSS `group-hover:` / `group-focus-within:` — no JS                                                                                                                                                                                                        | `motion-reduce:transition-none motion-reduce:translate-none`                       |
| rail trailing-edge line on hover / focus / drag / preview                                      | `transition-opacity`                                                                                                                                                                                                 | Tailwind default (see note)                                                                                                                                                                                                                                    | `motion-reduce:transition-none`                                                    |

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

- Landmarks: the root is the `<nav>` landmark, named by `ariaLabel` (default `Sidebar`), so the header (brand, workspace switcher), the scrolling navigation, the footer (account, collapse) and the resize handle all sit inside one landmark and axe's `region` rule finds nothing outside it (F12-KF-3); the scroll region inside it (`__nav`) is a plain `div`. While an `offcanvas` rail is collapsed, the strip that brings it back is a `<nav>` with the same name (the rail itself is `inert` then, so only one is in the accessibility tree). The sidebar never adds an unnamed or duplicate `complementary` landmark.
- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
  The **scroll viewport is not a tab stop** (`tabindex="-1"` on the built-in `ScrollArea`): a scroll
  region needs one only when nothing inside it is focusable, and this one holds a `SidebarMenu` of rows,
  so `Tab` reaches the first row directly instead of the box around it.
  The region also keeps `var(--spacing-2xs)` of padding (and the same as `scroll-padding`) inside
  the clip, because the first row's focus ring (`ring-2` over `ring-offset-2`) reaches 4 px past the
  row and a viewport flush against it would cut the ring off.
  The **drag handle is a focusable `role="separator"`** with an inset focus ring (`focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ring-color)`), inset because the rail clips anything drawn past its edge, so the gesture has a keyboard equivalent:
  `ArrowLeft` / `ArrowRight` nudge the width, `ArrowLeft` past the snap boundary collapses, and
  `ArrowRight` from the collapsed splitter brings the rail back. Pointer-wise that same collapsed
  splitter is click-to-restore as well as drag-to-size, so the edge is never a drag-only control.
  The same holds for an icon rail: a click on its handle expands the sidebar, and a press that
  moves less than 3px counts as that click, not as a drag.
  Right-to-left: the rail sits on the inline start, so in an `rtl` subtree the keys and the drag
  mirror (`ArrowLeft` and a leftward drag widen it, `ArrowRight` narrows it), the expand affordance
  slides in from the right, and its tooltip opens on the left.
- **Shortcut** (`shortcut`): Ctrl+B / Cmd+B toggles `open` from anywhere on the page, except
  while focus is in an input, a textarea, a select or a contenteditable host, and not when another
  handler already called `preventDefault`. The collapse and expand triggers announce it with
  `aria-keyshortcuts="Control+B Meta+B"`.
- **Icon rail** (`collapsible="icon"`): every row keeps its label as its accessible name (visually
  hidden, not removed) and shows it in a `Tooltip` on hover and focus, opening toward the inline
  end (`right`, `left` under `rtl`). Activating a drill row in the rail expands the sidebar first.
- **Column** (`collapsible="column"`): the collapsed sidebar is `inert`, and the host's own toggle
  is the control that brings it back, so it carries the name and `aria-expanded`. With `resizable`
  the separator on the collapsed edge is focusable, named `Expand sidebar by dragging`, reports
  `aria-valuenow="0"`, and expands on `ArrowRight` or a press, so the pull is never drag-only.
- ARIA: root uses appropriate roles (`button`, `dialog`, `status`, etc.) per sub-component. Each
  separator is named (`resizeAriaLabel` / `expandAriaLabel`) because a bare separator announces
  nothing about what it sizes; the collapse trigger is named by `collapseAriaLabel`.
- A focusable `role="separator"` is a **window splitter**, so both separators report their position:
  `aria-valuenow` (the sized width in px, `0` while collapsed), `aria-valuemin="0"` and
  `aria-valuemax` (the resolved `maxWidthToken`). `aria-valuemin` is `0` rather than the minimum
  width token because collapsed is a real position of this splitter: the rail never rests between
  1 px and the minimum, and reporting the token bound would put the collapsed position outside the
  range the control announces. Without these, `axe` reports `aria-required-attr` and a screen reader
  announces a separator carrying no information at all.
- A **collapsed rail carries `inert`**, which also removes it from the accessibility tree: the content is still mounted so its width
  can animate, and it must not be reachable while it is out of the layout. That is why the control
  that brings it back is a sibling of the rail rather than inside it.
- The collapsed state that drives the motion is a `data-state` attribute on the panel, not a form
  control, so the rail holds no hidden input for a screen reader or a form to find; the one control
  is the `IconButton` trigger.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states; the width /
  transform / opacity transition is dropped entirely under `prefers-reduced-motion`.
- Touch target ≥40×40 px where the control is interactive. The drag handle is a **justified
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
- The drag and the arrow keys mirror (`logicalArrowKey`); the expand affordance slides in from the
  right, and every tooltip (the expand button, the icon-rail rows) opens on the left.
- The collapse / expand glyphs (`az-panel-left-close` / `az-panel-left-open`, a framed side panel
  with a chevron toward where it moves) are directional icons: `@aziontech/ui/styles` mirrors them
  under `dir="rtl"`, so the chevron still points to the inline start when collapsing.

## Responsive

- The sidebar is a column of an app shell; below `md` the shell hides it or turns it into a drawer
  (`app-layout` / `console-layout` own that, not the sidebar). Call `measure()` when it is revealed
  after mount.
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
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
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
