# Sidebar API

> The sections of [Sidebar](../sidebar.md) this page holds in full: how it works, props, events and slots, the API of each part, Right-to-left, Responsive, v-model, States, Accessibility.

## Overview

That belongs here rather than in each shell: the interaction is not a small one (a pointer drag that crosses the collapse boundary continuously, a keyboard equivalent, token-derived bounds, a phase-aware transition, and an affordance that brings a collapsed rail back), and every app that has a sidebar wants the same one. Two shells re-implementing it is how the two drift apart. Both halves are **opt-in and independent**: `resizable` adds the drag, `collapsible` adds the collapse trigger and the edge affordance. `collapsible="icon"` collapses to an **icon rail** instead of leaving the layout, `collapsible="column"` narrows the sidebar to nothing beside a bar its host keeps, and `shortcut` adds the Ctrl+B / Cmd+B toggle. With neither set the component renders exactly as it always has, with the host owning the width: every existing consumer is unaffected.

## Props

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

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | { rail: boolean } | The navigation. `rail` is true while the sidebar is collapsed to its icon rail. |
| `header` | { rail: boolean } | Named slot. Use `rail` to compact the content in the icon rail. |
| `secondary` | { rail: boolean } | Named slot. Pinned content between the navigation and the footer band, such as plan usage and announcements. It does not scroll with the navigation, so keep it short; use `rail` to swap it for a compact control in the icon rail. |
| `footer` | { rail: boolean } | Named slot. The collapse trigger renders after this content in the same row, under one full-width separator, so a profile block and the trigger read as one footer. In the icon rail the row stacks and the trigger becomes the expand button. |

The compound `@aziontech/ui/sidebar` (its `index.ts`) attaches every part for dot-notation: `Sidebar.Header`, `Sidebar.Footer`, and `@aziontech/ui/sidebar-root` is the standalone, tree-shakeable root with nothing attached. The flat sub-component paths below keep working.

`Sidebar` does not import `SidebarMenu` and `SidebarMenu` does not import `Sidebar`. Two things pass between them: the ring-offset surface below, and the sidebar context (`SidebarInjectionKey`, read with `inject(…, null)` so a `SidebarMenu` outside a sidebar is unaffected), which tells the menu rows whether the sidebar is an icon rail, which side their tooltips open on, the `Tooltip` component to wrap a rail row in (handed down so `SidebarMenu` bundles no tooltip of its own), and how to expand it.

`./sidebar` also exports `useSidebarContext` and the `SidebarContext` type, so an app can write its own rail-aware part; the composable throws outside `<Sidebar>`.

## Sidebar.Header

Import: `import SidebarHeader from '@aziontech/ui/sidebar-header'`

Public sub-component `sidebar-header`.

## Sidebar.Footer

Import: `import SidebarFooter from '@aziontech/ui/sidebar-footer'`

Public sub-component `sidebar-footer`.

## Right-to-left

- The sidebar sits on the inline start; logical utilities (`border-e`, `start-0`, `ps-`/`pe-`) mirror it under `dir="rtl"`.
- The drag and the arrow keys mirror (`logicalArrowKey`); the expand affordance slides in from the right, and every tooltip (the expand button, the icon-rail rows) opens on the left.
- The collapse / expand glyphs (`az-panel-left-close` / `az-panel-left-open`, a framed side panel with a chevron toward where it moves) are directional icons: `@aziontech/ui/styles` mirrors them under `dir="rtl"`, so the chevron still points to the inline start when collapsing.

## Responsive

- The sidebar is a column of an app shell; below `md` the shell hides it or turns it into a drawer (`app-layout` / `console-layout` own that, not the sidebar). Call `measure()` when it is revealed after mount.
- The icon rail is a fixed `var(--size-14)` column at every width; resizing is suspended while it is collapsed and the drag from the rail grows it back past the minimum.
- A column (`collapsible="column"`) is zero wide while collapsed at every width; in a drawer the host turns the mode off (`collapsible` `false`), as it does for the other modes.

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
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable. The **scroll viewport is not a tab stop** (`tabindex="-1"` on the built-in `ScrollArea`): a scroll region needs one only when nothing inside it is focusable, and this one holds a `SidebarMenu` of rows, so `Tab` reaches the first row directly instead of the box around it. The region also keeps `var(--spacing-2xs)` of padding (and the same as `scroll-padding`) inside the clip, because the first row's focus ring (`ring-2` over `ring-offset-2`) reaches 4 px past the row and a viewport flush against it would cut the ring off. The **drag handle is a focusable `role="separator"`** with an inset focus ring (`focus-ring-inset`), inset because the rail clips anything drawn past its edge, so the gesture has a keyboard equivalent: `ArrowLeft` / `ArrowRight` nudge the width, `ArrowLeft` past the snap boundary collapses, and `ArrowRight` from the collapsed splitter brings the rail back. Pointer-wise that same collapsed splitter is click-to-restore as well as drag-to-size, so the edge is never a drag-only control. The same holds for an icon rail: a click on its handle expands the sidebar, and a press that moves less than 3px counts as that click, not as a drag. Right-to-left: the rail sits on the inline start, so in an `rtl` subtree the keys and the drag mirror (`ArrowLeft` and a leftward drag widen it, `ArrowRight` narrows it), the expand affordance slides in from the right, and its tooltip opens on the left.
- **Shortcut** (`shortcut`): Ctrl+B / Cmd+B toggles `open` from anywhere on the page, except while focus is in an input, a textarea, a select or a contenteditable host, and not when another handler already called `preventDefault`. The collapse and expand triggers announce it with `aria-keyshortcuts="Control+B Meta+B"`.
- **Icon rail** (`collapsible="icon"`): every row keeps its label as its accessible name (visually hidden, not removed) and shows it in a `Tooltip` on hover and focus, opening toward the inline end (`right`, `left` under `rtl`). Activating a drill row in the rail expands the sidebar first.
- **Column** (`collapsible="column"`): the collapsed sidebar is `inert`, and the host's own toggle is the control that brings it back, so it carries the name and `aria-expanded`. With `resizable` the separator on the collapsed edge is focusable, named `Expand sidebar by dragging`, reports `aria-valuenow="0"`, and expands on `ArrowRight` or a press, so the pull is never drag-only.
- ARIA: root uses appropriate roles (`button`, `dialog`, `status`, etc.) per sub-component. Each separator is named (`resizeAriaLabel` / `expandAriaLabel`) because a bare separator announces nothing about what it sizes; the collapse trigger is named by `collapseAriaLabel`.
- A focusable `role="separator"` is a **window splitter**, so both separators report their position: `aria-valuenow` (the sized width in px, `0` while collapsed), `aria-valuemin="0"` and `aria-valuemax` (the resolved `maxWidthToken`). `aria-valuemin` is `0` rather than the minimum width token because collapsed is a real position of this splitter: the rail never rests between 1 px and the minimum, and reporting the token bound would put the collapsed position outside the range the control announces. Without these, `axe` reports `aria-required-attr` and a screen reader announces a separator carrying no information at all.
- A **collapsed rail carries `inert`**, which also removes it from the accessibility tree: the content is still mounted so its width can animate, and it must not be reachable while it is out of the layout. That is why the control that brings it back is a sibling of the rail rather than inside it.
- The collapsed state that drives the motion is a `data-state` attribute on the panel, not a form control, so the rail holds no hidden input for a screen reader or a form to find; the one control is the `IconButton` trigger.
