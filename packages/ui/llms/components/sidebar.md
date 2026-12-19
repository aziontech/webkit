---
title: Sidebar
description: "Helps users move between views or sections."
import: "@aziontech/ui/sidebar"
structure: composition
stability: ga
url: https://design.azion.run/components/sidebar
md_url: https://design.azion.run/components/sidebar.md
json_url: https://design.azion.run/components/sidebar.json
---

# Sidebar

> Helps users move between views or sections. Composable application sidebar with optional header and footer regions; navigation content scrolls inside a built-in `ScrollArea`. It also owns **the rail gesture**: sizing the sidebar by dragging its trailing edge, and collapsing it out of the layout entirely. That belongs here rather than in each shell: the interaction is not a small one (a pointer drag that crosses the collapse boundary continuously, a keyboard equivalent, token-derived bounds, a phase-aware transition, and an affordance that brings a collapsed rail back), and every app that has a sidebar wants the same one. Two shells re-implementing it is how the two drift apart. Both halves are **opt-in and independent**: `resizable` adds the drag, `collapsible` adds the collapse trigger and the edge affordance. `collapsible="icon"` collapses to an **icon rail** instead of leaving the layout, `collapsible="column"` narrows the sidebar to nothing beside a bar its host keeps, and `shortcut` adds the Ctrl+B / Cmd+B toggle. With neither set the component renders exactly as it always has, with the host owning the width: every existing consumer is unaffected.

- Import (dot notation): `import Sidebar from '@aziontech/ui/sidebar'`
- Root only (tree-shakeable): `import SidebarRoot from '@aziontech/ui/sidebar-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [sidebar.json](sidebar.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Examples](#examples)

## Usage

Navigation is a `SidebarMenu` in the default slot. It owns no shell, fills the width the sidebar gives it, and adds no outer margin, so the sidebar keeps the regions and the scrolling, and the menu keeps the rows, the groups, the nesting and the drill levels.

Two details are what make the pair correct, and neither costs more than one attribute:

- **`role="presentation"` on the `SidebarMenu`.** `Sidebar` already renders the `<nav>` landmark; without this the menu adds a second one, duplicating it in the landmark list. The menu drops its `aria-label` along with the role, so the sidebar's `ariaLabel` remains the one name for the region: nothing else to unset.
- **Nothing to wire for focus rings.** The sidebar hands its own surface down as `--sidebar-menu-ring-offset` / `--sidebar-menu-item-ring-offset`, so every row's focus ring is offset against the sidebar fill rather than the page canvas.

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
        
      </SidebarHeader>
    </template>

    <Menu role="presentation">
      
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

Turn the gesture on and the sidebar owns its own width: `v-model:width` is the sized width in px (`null` until the sidebar measures its own natural width on mount, after which the drag owns it), and `v-model:open` is whether it is in the layout at all. Persist both in the consuming app: they are the user's choice, and a shell that remounts per route would otherwise lose them on every navigation.

The collapse trigger renders **at the bottom**, in the footer region, trailing whatever the footer slot holds, so the profile block and the trigger read as one row, which is the arrangement a console rail wants. That is why the trigger belongs to the component and not to the footer content: it must survive whatever the consumer puts there, and it must go inert with the rail when the rail collapses. The footer region becomes a centred flex row when `collapsible` is set, and the slot content takes `min-w-0 flex-1`.

The **band** (the separator and the space above it) then belongs to that row rather than to the footer content, which is what makes the line run the full width of the region _past_ the trigger instead of stopping short of it, and what keeps the trigger on the content's line instead of half a padding above it. `SidebarFooter` drops its own `border-t` / top padding whenever it is inside a collapsible sidebar for that reason, and **any other footer content must not add its own top padding** either.

Both icon-only controls (the collapse trigger and the expand button) carry a **`Tooltip`** whose text is the same string as their accessible name, so a pointer user gets the label a screen reader already had, and the two cannot drift.

#### The collapsed rail previews itself

A collapsed rail leaves nothing on the page, so the way back has to be discoverable without being visible at rest. Resting the pointer in the leading-edge zone (or landing focus in it) **animates the rail back in to `--size-10`** and morphs the page beside it on the same frames, so the way back is something the user _sees happen_ rather than a 2 px line they have to find and trust. Leaving the zone carries the sliver out again on the exit curve.

Six things make it hold together:

- **The zone grows with the sliver.** It is `--size-6` at rest and `--size-10` while previewing, so it always spans exactly what it opened. A fixed narrow zone would end where the sliver begins and flicker the preview on and off as the pointer crossed that seam. Both widths come from the **fixed** `--size-*` scale, never `--spacing-lg`/`xl`/`2xl`, which are breakpoint-responsive: an `--spacing-xl` zone is 48 px on desktop, far more of the page's leading edge than a hit target should claim.
- **The sliver shows the rail's surface, not its content.** The panel stays parked off the leading edge and only the rail's own fill and padding come in. A `--size-10` window onto a panel laid out for its committed width would cut every row mid-glyph: icons sit at 28–44 px, so 40 px clips all of them, and a chopped column reads as a rendering fault rather than an invitation.
- **The button sits after the line, not on the sliver.** The line marks the edge; the button is what you reach for beyond it. It is placed at the zone's `left-full`, and because the zone's width _is_ the sliver's width, `100%` tracks that trailing edge frame for frame with no transition of its own. Its leading `--spacing-2xs` is **padding inside the container, never a margin**: the container has to stay flush against the zone so the two boxes touch. A gap there belongs to neither, and a pointer crossing it fires `pointerleave`: retracting the sliver out from under the very button it was travelling to.
- **The affordance moves with the sliver, it does not appear on top of it.** The button is parked `--size-10` past the leading edge and shares the rail's own `transition` string, so the two are one movement rather than two that overlap. That timing has to be inline: the rail's `duration['moderate-02']` / `curve['expressive-entrance']` live in `presets/transitions.ts` as JS values, and `duration-*` / `ease-*` utilities only resolve steps the theme registers as CSS variables (`duration-fast-02` is not one, and silently emits nothing).
- **The accent line marks the rail's own trailing edge, in every state.** It lives inside the rail rather than in the zone, so it is the same mark whether the rail is sized, being dragged, or previewing, and it travels with that edge by construction. A line drawn on the zone's leading edge instead would be left standing at the page edge the sliver had just moved away from: pointing at nothing.
- **Clicking the splitter brings the rail back.** The preview has already shown what is behind that edge; making the user travel to a button to accept it is a step the gesture does not need. So the collapsed edge is one control with two readings: press and pull to size the rail, press and release to restore it, and it wears **`cursor: col-resize`** in both, the same splitter cursor as the expanded rail's handle. (It was `grab`/`grabbing`, which promised picking the rail up and moving it; what the pointer is on is a splitter.) The click sits on the `role="separator"` element itself, not on the zone wrapper: a bare `div` with a click handler and no key handler fails `vuejs-accessibility/click-events-have-key-events`, and the separator already answers `ArrowRight`. A collapsible-only rail therefore has no click target: without `resizable` there is no splitter, and keeps the expand button as its affordance. A drag is told from a click by `TAP_SLOP` (3 px): the browser fires `click` after every `pointerup`, so without that guard a pull the user aborted below the commit threshold would be answered by expanding the rail anyway : the opposite of what they did.
- **A preview is not a restore.** The rail stays `inert` throughout, so the sliver itself is never the thing that is clicked: the click lands on the splitter zone in front of it. The button and the drag remain, so the preview is additive to the affordance rather than a replacement for it: it costs a keyboard user nothing and gives a pointer user the whole edge as the target.

A collapsed rail also **drops its trailing border**: `width: 0` still paints a border, so without this the only trace of a fully collapsed rail would be a 1 px line down the page.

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
          
        </SidebarFooter>
      </template>
    </Sidebar>

    <main class="min-w-0 flex-1"></main>
  </div>
</template>
```

The page beside it needs nothing: the sidebar's width changes in one step and a `flex-1` sibling reflows to fill the freed space once.

#### A column beside a bar the host keeps

`collapsible="column"` is for a navigation in two bars: an icon bar that never collapses, owned by the host, and this sidebar as the second level beside it. The bar is what stays on the page, so the sidebar needs neither an icon rail nor a way back of its own:

- **Collapsed, the column narrows to nothing.** It takes the icon rail's motion (the column closes while the content fades), with a collapsed width of zero. There is no rail layout: `rail` stays `false` in every slot scope and in the context, so rows never switch to their icon form.
- **The host owns the toggle.** The sidebar renders no collapse trigger, no expand button and no edge preview: nothing appears on hover. The host flips `v-model:open` from its own control (a button in the bar, a shortcut); `shortcut` still works when the host wants Ctrl+B / Cmd+B here.
- **The drag is one continuous gesture** (with `resizable`). Above the minimum the sidebar resizes. Below it the column keeps following the pointer, the panel holds the minimum width (it does not reflow) and is covered by the closing edge, and its opacity tracks how far the column has been pulled. Past the collapse threshold the model flips, and a release collapses; a release before it springs back to the minimum. Nothing jumps at the threshold: the column, the panel width and the opacity are the same function of the pointer on both sides of it.
- **A separator stays on the collapsed edge** (with `resizable`). The root clips everything at zero width, so this separator is a sibling of the root, `var(--spacing-xs)` wide at the inline start of the root's positioned ancestor: give the sidebar a `relative` wrapper. Dragging it pulls the sidebar back out, tracking the pointer; a press without a drag, or `ArrowRight`, expands it. It shows the accent line on hover and focus, and nothing else.

## When to use

- Use Sidebar only when not using ConsoleLayout, which already renders the rail; put a SidebarMenu inside it.
- The persistent navigation column of an app shell, with an optional header (brand, workspace switcher) and footer (profile, settings) around a scrolling `SidebarMenu`.
- The user should be able to resize the rail by dragging its trailing edge (`resizable`) or take it out of the layout and bring it back (`collapsible`).
- Wide work surfaces where the navigation should shrink to its icons rather than disappear (`collapsible="icon"`), so a destination stays one click away.
- The second level of a two-bar navigation, beside an icon bar that never collapses (`collapsible="column"`): the bar holds the toggle, the sidebar only narrows away and comes back.
- The rail's size or collapsed state must survive navigation or reloads: bind `v-model:width` and `v-model:open` and persist them in the app.

## When not to use

- Adjacent work areas the reader resizes (editor beside a preview, a terminal under it): use `resizable`.
- Horizontal top-level navigation with dropdown panels: use `navigation-menu`.
- A temporary panel that slides over the page: use `drawer`.

## Do

- Put a `SidebarMenu` with `role="presentation"` in the default slot; the sidebar already renders the `nav` landmark and its `aria-label` (default `'Sidebar'`) names the region.
- Group the rows with `SidebarMenu.Group`; the sidebar has no group part of its own.
- Without `resizable` or `collapsible`, size the rail with a width class on the root; with either set, the sidebar owns the width and clamps it between `min-width-token` and `max-width-token`.
- When the sidebar is revealed after mount (for example leaving a mobile layout where it was hidden), call the exposed `measure()` so the rail does not keep a zero width.
- Keep the profile block in the `footer` slot; with `collapsible`, the collapse trigger renders in the same footer row.
- With `collapsible="icon"`, give every top-level `SidebarMenu.Item` and drill `SidebarMenu.SubTrigger` an icon: rows without one (and inline sub-menus) step aside in the rail. Use the `{ rail }` slot scope to compact header and footer content (an avatar without the name).
- Turn on `shortcut` for one sidebar per page only; Ctrl+B / Cmd+B is a page-wide key.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `collapsed` was removed: use v-model:open, inverted: open = !collapsed.

## Related

- [sidebar-menu](sidebar-menu.md): the navigation rows, groups and drill levels that go in the sidebar's default slot.
- [resizable](resizable.md): draggable splits between content regions; the sidebar's rail gesture is for navigation only.
- [app-header](app-header.md): the top bar that usually sits above the sidebar in an app shell.
- [console-layout](console-layout.md): the console layout template that composes the header, the sidebar and the page.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the navigation landmark. Empty uses the locale catalog (`Sidebar`). |
| `resizable` | `boolean` | `false` | Adds the drag handle on the trailing edge; dragging past the minimum collapses the rail. |
| `collapsible` | `boolean \| SidebarCollapsible` | `false` | How the sidebar collapses. `true` or `'offcanvas'` takes it out of the layout (with the edge affordance that brings it back) and `'icon'` keeps an icon rail, both with a collapse trigger. `'column'` narrows it to nothing with no trigger of its own: the host toggles it. |
| `shortcut` | `boolean` | `false` | Lets Ctrl+B / Cmd+B toggle `open` while the sidebar is collapsible. Ignored while focus is in an editable field. |
| `minWidthToken` | `string` | `'--container-3xs'` | Theme container token the sized width is clamped up to, read off the document at runtime. |
| `maxWidthToken` | `string` | `'--container-sm'` | Theme container token the sized width is clamped down to, read off the document at runtime. |
| `collapseAriaLabel` | `string` | `''` | Accessible name for the collapse trigger. Empty uses the locale catalog (`Collapse sidebar`). |
| `expandAriaLabel` | `string` | `''` | Accessible name for the control and the grab bar that bring a collapsed rail back. Empty uses the locale catalog (`Expand sidebar`). |
| `resizeAriaLabel` | `string` | `''` | Accessible name for the drag handle separator. Empty uses the locale catalog (`Resize sidebar`). |

Two-way values (`v-model:open`, `v-model:width`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { rail: boolean } | The navigation. `rail` is true while the sidebar is collapsed to its icon rail. |
| `header` | { rail: boolean } | Named slot. Use `rail` to compact the content in the icon rail. |
| `secondary` | { rail: boolean } | Named slot. Pinned content between the navigation and the footer band, such as plan usage and announcements. It does not scroll with the navigation, so keep it short; use `rail` to swap it for a compact control in the icon rail. |
| `footer` | { rail: boolean } | Named slot. The collapse trigger renders after this content in the same row, under one full-width separator, so a profile block and the trigger read as one footer. In the icon rail the row stacks and the trigger becomes the expand button. |

The compound `@aziontech/ui/sidebar` (its `index.ts`) attaches every part for dot-notation: `Sidebar.Header`, `Sidebar.Footer`, and `@aziontech/ui/sidebar-root` is the standalone, tree-shakeable root with nothing attached. The flat sub-component paths below keep working.

`Sidebar` does not import `SidebarMenu` and `SidebarMenu` does not import `Sidebar`. Two things pass between them: the ring-offset surface below, and the sidebar context (`SidebarInjectionKey`, read with `inject(…, null)` so a `SidebarMenu` outside a sidebar is unaffected), which tells the menu rows whether the sidebar is an icon rail, which side their tooltips open on, the `Tooltip` component to wrap a rail row in (handed down so `SidebarMenu` bundles no tooltip of its own), and how to expand it.

`./sidebar` also exports `useSidebarContext` and the `SidebarContext` type, so an app can write its own rail-aware part; the composable throws outside `<Sidebar>`.

### Sidebar.Header

Import: `import SidebarHeader from '@aziontech/ui/sidebar-header'`

Public sub-component `sidebar-header`.

### Sidebar.Footer

Import: `import SidebarFooter from '@aziontech/ui/sidebar-footer'`

Public sub-component `sidebar-footer`.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `true` | `update:open` | Whether the rail is in the layout. `false` collapses it: out of the layout (`collapsible` `true` / `'offcanvas'`), down to its icon rail (`'icon'`) or to a column of zero width (`'column'`) — by the trigger, the drag crossing the snap boundary, the keyboard nudge, or a double-click on the handle. Same name as shadcn's Sidebar `open`; the layouts that compose it call the same state `navigationOpen`. |
| `v-model:width` | `number \| null` | `null` | `update:width` | The sized width in px, already clamped to the token bounds and emitted continuously during a drag. `null` means _not sized yet_: the sidebar seeds it from its own natural width on mount, after which the gesture owns it. px is the model's native unit because it is the outcome of a pointer gesture; the **bounds** come from tokens (`minWidthToken` / `maxWidthToken`). |

Every model is inert unless `resizable` or `collapsible` is set. With neither, no inline width is applied and the host's own `class="w-[280px]"` governs exactly as before. The models are declared with `defineModel`, so their `update:*` events are not hand-declared.

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- `data-state="closed"` on the root while the rail is collapsed (out of the layout, or down to the icon rail), `data-state="open"` otherwise
- `data-rail` on the root, the panel and the `secondary` region while `collapsible="icon"` and collapsed; the rail stays in the layout with a `var(--size-14)` content column beside its 1px border, is **not** `inert` or `aria-hidden`, renders no edge affordance, and its footer trigger becomes `__expand` (`Expand sidebar`, `medium` in the rail). Menu rows inside it carry `data-rail` too: labels become screen-reader-only and move into a `Tooltip`, tags and group labels step aside, rows without an icon and inline sub-menus are hidden. `data-rail` lags the model on a collapse: it is set once the column has finished narrowing, so the full layout fades out before the rail layout takes its place, and it is cleared at once on an expand.
- `data-collapsing` on the root and the panel while an icon rail narrows, before `data-rail` lands, and while a column (`collapsible="column"`) narrows to nothing: internal only; not a documented consumer styling hook.
- Column (`collapsible="column"`): collapsed, the root is `data-state="closed"`, `inert` and zero wide, with no trailing border once the column has closed; it never carries `data-rail`. No `__collapse`, `__expand` button or footer band is rendered. With `resizable`, `__expand-handle` is a `role="separator"` on the collapsed edge, a sibling of the root, rendered only while collapsed.
- `data-entering` on the panel while the layout that just took over (the rail after a collapse, the full layout after an expand) fades in: internal only; not a documented consumer styling hook.
- `data-resizing` on the root and on the handle while a pointer drag is in flight
- `data-preview` on the collapsed edge zone while it is showing the rail's preview sliver
- `data-state` / `data-resizing` / `data-preview` are **reported state, not the motion driver**: the collapse/expand animation itself runs off the panel's own `data-state`, so these attributes exist for consumer styling hooks and for tests, not because the component's own CSS depends on them for that transition.
- `data-hydrated` on the root once Vue has mounted: internal only (switches the native `resize: horizontal` pre-hydration fallback back off in favor of the JS-driven handle); not a documented consumer styling hook.
- `data-settled` on the root and on the panel two frames after mount: internal only (gates the rail's motion off until then, so a state restored at mount lands in place; see Motion & Animations); not a documented consumer styling hook.
- `data-leaving` on the root while an off-canvas rail's panel slides out, before the width drops: internal only; not a documented consumer styling hook.
- `data-state="closed"` on the panel (`__panel`) whenever the rail is collapsed (`!open`), **including during a drag**, `data-state="open"` otherwise; absent when the rail can neither collapse nor resize. It is the motion driver; the root's `data-state` is the committed, reported state (gated on `!resizing`, like `inert`).
- Region testids derived from the root: `__panel` (the fixed-width inner panel), `__header`, `__nav`, `__scroll`, `__secondary`, `__footer`, `__collapse` (the trigger), `__handle` (the drag separator), `__expand-zone` (the collapsed off-canvas edge), `__expand` (the expand button, in the zone or the icon rail's footer) and `__expand-handle` (the separator on a collapsed column's edge)
- A collapsed offcanvas rail carries `inert`, which also removes it from the accessibility tree, so it holds no tab stops while it is out; an icon rail keeps its rows reachable
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, `shortcut` does nothing: Ctrl+B / Cmd+B is not bound and `aria-keyshortcuts` is dropped; the toggle buttons and the resize handle's arrow keys keep working.

## Accessibility

- Landmarks: the root is the `<nav>` landmark, named by `ariaLabel` (default `Sidebar`), so the header (brand, workspace switcher), the scrolling navigation, the footer (account, collapse) and the resize handle all sit inside one landmark and axe's `region` rule finds nothing outside it; the scroll region inside it (`__nav`) is a plain `div`. While an `offcanvas` rail is collapsed, the strip that brings it back is a `<nav>` with the same name (the rail itself is `inert` then, so only one is in the accessibility tree). The sidebar never adds an unnamed or duplicate `complementary` landmark.
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable. The **scroll viewport is not a tab stop** (`tabindex="-1"` on the built-in `ScrollArea`): a scroll region needs one only when nothing inside it is focusable, and this one holds a `SidebarMenu` of rows, so `Tab` reaches the first row directly instead of the box around it. The region also keeps `var(--spacing-2xs)` of padding (and the same as `scroll-padding`) inside the clip, because the first row's focus ring (`ring-2` over `ring-offset-2`) reaches 4 px past the row and a viewport flush against it would cut the ring off. The **drag handle is a focusable `role="separator"`** with an inset focus ring (`focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ring-color)`), inset because the rail clips anything drawn past its edge, so the gesture has a keyboard equivalent: `ArrowLeft` / `ArrowRight` nudge the width, `ArrowLeft` past the snap boundary collapses, and `ArrowRight` from the collapsed splitter brings the rail back. Pointer-wise that same collapsed splitter is click-to-restore as well as drag-to-size, so the edge is never a drag-only control. The same holds for an icon rail: a click on its handle expands the sidebar, and a press that moves less than 3px counts as that click, not as a drag. Right-to-left: the rail sits on the inline start, so in an `rtl` subtree the keys and the drag mirror (`ArrowLeft` and a leftward drag widen it, `ArrowRight` narrows it), the expand affordance slides in from the right, and its tooltip opens on the left.
- **Shortcut** (`shortcut`): Ctrl+B / Cmd+B toggles `open` from anywhere on the page, except while focus is in an input, a textarea, a select or a contenteditable host, and not when another handler already called `preventDefault`. The collapse and expand triggers announce it with `aria-keyshortcuts="Control+B Meta+B"`.
- **Icon rail** (`collapsible="icon"`): every row keeps its label as its accessible name (visually hidden, not removed) and shows it in a `Tooltip` on hover and focus, opening toward the inline end (`right`, `left` under `rtl`). Activating a drill row in the rail expands the sidebar first.
- **Column** (`collapsible="column"`): the collapsed sidebar is `inert`, and the host's own toggle is the control that brings it back, so it carries the name and `aria-expanded`. With `resizable` the separator on the collapsed edge is focusable, named `Expand sidebar by dragging`, reports `aria-valuenow="0"`, and expands on `ArrowRight` or a press, so the pull is never drag-only.
- ARIA: root uses appropriate roles (`button`, `dialog`, `status`, etc.) per sub-component. Each separator is named (`resizeAriaLabel` / `expandAriaLabel`) because a bare separator announces nothing about what it sizes; the collapse trigger is named by `collapseAriaLabel`.
- A focusable `role="separator"` is a **window splitter**, so both separators report their position: `aria-valuenow` (the sized width in px, `0` while collapsed), `aria-valuemin="0"` and `aria-valuemax` (the resolved `maxWidthToken`). `aria-valuemin` is `0` rather than the minimum width token because collapsed is a real position of this splitter: the rail never rests between 1 px and the minimum, and reporting the token bound would put the collapsed position outside the range the control announces. Without these, `axe` reports `aria-required-attr` and a screen reader announces a separator carrying no information at all.
- A **collapsed rail carries `inert`**, which also removes it from the accessibility tree: the content is still mounted so its width can animate, and it must not be reachable while it is out of the layout. That is why the control that brings it back is a sibling of the rail rather than inside it.
- The collapsed state that drives the motion is a `data-state` attribute on the panel, not a form control, so the rail holds no hidden input for a screen reader or a form to find; the one control is the `IconButton` trigger.

## Right-to-left

- The sidebar sits on the inline start; logical utilities (`border-e`, `start-0`, `ps-`/`pe-`) mirror it under `dir="rtl"`.
- The drag and the arrow keys mirror (`logicalArrowKey`); the expand affordance slides in from the right, and every tooltip (the expand button, the icon-rail rows) opens on the left.
- The collapse / expand glyphs (`az-panel-left-close` / `az-panel-left-open`, a framed side panel with a chevron toward where it moves) are directional icons: `@aziontech/ui/styles` mirrors them under `dir="rtl"`, so the chevron still points to the inline start when collapsing.

## Responsive

- The sidebar is a column of an app shell; below `md` the shell hides it or turns it into a drawer (`app-layout` / `console-layout` own that, not the sidebar). Call `measure()` when it is revealed after mount.
- The icon rail is a fixed `var(--size-14)` column at every width; resizing is suspended while it is collapsed and the drag from the rail grows it back past the minimum.
- A column (`collapsible="column"`) is zero wide while collapsed at every width; in a drawer the host turns the mode off (`collapsible` `false`), as it does for the other modes.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the navigation rail of a console: a header whose `SearchTrigger` opens a ⌘K palette, grouped navigation composed with `SidebarMenu`, and a footer carrying the account identity and its menu. The navigation scrolls inside the built-in `ScrollArea` while the header and footer stay put. `SidebarMenu` takes `role="presentation"` because the sidebar is already the `<nav>` landmark; it drops its accessible name with the role, so the region has exactly one name. Expand "Functions" for a level that opens in place behind the indent rail; activate "Settings" for a drill level that replaces the menu.

File: `examples/sidebar/default.vue`

### Content

#### With secondary

Use the `secondary` slot for content that must stay in view however long the menu is, such as a usage card with a progress bar and an upgrade action: it is pinned between the navigation and the footer band and does not scroll with the navigation. The slot receives `{ rail }`: in the icon rail the card gives way to one button whose tooltip carries the same figure. Collapse the sidebar (Ctrl+B or Cmd+B) to see the column narrow while the full layout fades out and the rail fades in.

File: `examples/sidebar/with-secondary.vue`

### Behavior

#### Resizable

Use `resizable` with `collapsible` when the reader should size the rail or hide it. Drag the trailing edge to size it between `--container-3xs` and `--container-sm`; keep pulling past the minimum and it drops out of the layout, keeping the width it had for when it comes back. The handle is a focusable separator that reports its position, so arrows nudge it and `ArrowLeft` past the boundary collapses; double-click does too. The collapse trigger sits at the bottom, trailing the account row so the two read as one footer. While collapsed the rail is `inert` and `aria-hidden` (it stays mounted so its width can animate), which is exactly why the way back is a sibling. Collapse it, then rest the pointer on the left edge: the rail previews itself back in to `--size-10` and the page morphs with it, with the grab bar and the expand button on top of the sliver. The zone grows to the sliver so it never slips out from under the pointer, and the sliver stays `inert`: it shows you the way back, the button takes it. The rail sits in `AppLayout`: when the layout is narrower than 768px it moves into a navigation drawer that the header's menu button opens, with the gesture off.

File: `examples/sidebar/resizable.vue`

#### Icon rail

Use `collapsible="icon"` when a collapsed sidebar should stay in the layout as a `--size-14` icon rail instead of leaving it. Each row keeps its icon, its label moves into a `Tooltip` on hover and focus (and stays the accessible name), group labels and rows without an icon step aside, and the footer trigger turns into the expand button. `shortcut` lets Ctrl+B or Cmd+B toggle the rail; the slots receive `{ rail }` so the footer drops the account name while collapsed. The rail sits in `AppLayout`: when the layout is narrower than 768px it moves into a navigation drawer that the header's menu button opens, with the gesture off.

File: `examples/sidebar/icon-rail.vue`

#### Column

Use `collapsible="column"` when the sidebar is the second level beside a bar its host keeps: collapsed, its column narrows to nothing while the content fades, and it renders no trigger and no edge preview of its own, so the host toggles `v-model:open` (here a button in the bar). With `resizable`, dragging the edge below the minimum keeps following the pointer while the content fades, past the threshold a release collapses it, and a separator stays on the collapsed edge: drag it to pull the sidebar back out, or press it, or `ArrowRight` on it, to expand. Give the sidebar a positioned wrapper (`relative`), which is where that separator sits.

File: `examples/sidebar/column.vue`
