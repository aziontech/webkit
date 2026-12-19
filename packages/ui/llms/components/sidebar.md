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

> Helps users move between views or sections. Composable application sidebar with optional header and footer regions; navigation content scrolls inside a built-in `ScrollArea`. It also owns **the rail gesture**: sizing the sidebar by dragging its trailing edge, and collapsing it out of the layout entirely.

- Import (dot notation): `import Sidebar from '@aziontech/ui/sidebar'`
- Root only (tree-shakeable): `import SidebarRoot from '@aziontech/ui/sidebar-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [sidebar.json](sidebar.json)

How it works, in full: [sidebar/api.md](sidebar/api.md#overview).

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

Props, events and slots, with their types and defaults: [sidebar/api.md](sidebar/api.md).

- Props: `ariaLabel`, `resizable`, `collapsible`, `shortcut`, `minWidthToken`, `maxWidthToken`, `collapseAriaLabel`, `expandAriaLabel`, `resizeAriaLabel`, `open`, `width`
- Slots: `default`, `header`, `secondary`, `footer`

### Parts

- `Sidebar.Header`: `@aziontech/ui/sidebar-header`
- `Sidebar.Footer`: `@aziontech/ui/sidebar-footer`

## v-model

In full on the API page: [sidebar/api.md](sidebar/api.md#v-model).

## States

In full on the API page: [sidebar/api.md](sidebar/api.md#states).

## Accessibility

In full on the API page: [sidebar/api.md](sidebar/api.md#accessibility).

## Right-to-left

In full on the API page: [sidebar/api.md](sidebar/api.md#right-to-left).

## Responsive

In full on the API page: [sidebar/api.md](sidebar/api.md#responsive).

## Examples

5 examples: Default, With secondary, Resizable, Icon rail, Column. Each one with its summary and code: [sidebar/examples.md](sidebar/examples.md).
