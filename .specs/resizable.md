---
name: resizable
category: layout
structure: composition
status: implemented
spec_version: 10
checksum: 12acc5752b7e7e14344b24484c085645440d7a21a9f812728237c6445f56528a
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit
created: 2026-08-16
last_updated: 2026-12-29
---

# Resizable — Component Spec

## Purpose

A group of adjacent regions whose shared edges the reader can drag. It is the layout primitive behind a workspace (an editor with a terminal under it and a preview beside it) where every region is content the reader is working in and the split between them is theirs to set.

It exists because `Sidebar` was being used for both jobs. `Sidebar` is the app's NAVIGATION rail: it collapses to icons, it hides, it is the thing you leave to go somewhere. A terminal, a preview and a code editor are not places you navigate to (they are the work) and dressing two of them as navigation rails made a screen with three "sidebars" and one document, on an axis `Sidebar` does not even have (it has no horizontal edge, so a terminal under an editor had to hand-roll its own splitter). This component owns the EDGE; `Sidebar` goes back to owning navigation.

## When to use

- Two or more content regions share an edge the reader should be able to move (editor + terminal, editor + preview, list + detail).
- The split is a working preference the reader sets many times in a session, not a one-time layout decision.
- A region has to shrink to nothing and come back without losing its state (an editor's undo history, a scroll position).
- The layout needs a horizontal edge (one region above another) which no other component in the package provides.

## When NOT to use

- The panel is the app's navigation rail: use `sidebar`, which owns the icon rail, the collapse and the nav semantics.
- The content is a temporary overlay over the page: use `drawer` (a panel that comes and goes) or `dialog`.
- The regions have a fixed relationship the reader should not change: use plain flex/grid layout with the layout tokens.
- The panel is one scrolling region with no movable edge: use `scroll-area`.

## Related

- `sidebar`: the navigation rail. Collapses to icons, hides, and carries nav semantics; reach for it when the panel is how the reader gets somewhere, not what they work in.
- `scroll-area`: one region that scrolls. A pane usually contains one.
- `drawer`: a panel that arrives over the page and leaves; a resizable pane is always there.

## Best practices

- Give exactly ONE pane in a group no `basis`. That pane absorbs the remaining space, so the group always fills its container and the reader never sees a gap or a scrollbar they did not cause.
- Put the `basis` on the pane whose size the reader cares about (the terminal's height, the preview's width) and let the document be the flexible one.
- Keep the pane's own state alive when it is collapsed: collapse renders it at zero length and makes it `inert`, it does not unmount it. A code editor that loses its undo history when the reader drags an edge shut has lost the reader's work.
- Give every handle an `ariaLabel` naming the edge it moves ("Resize the terminal"), never the generic default: a screen with three handles otherwise reads as three identical controls.
- A control that reopens a collapsed pane belongs OUTSIDE that pane, in the surrounding chrome. A control that only exists inside the thing it hides cannot bring it back.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Resizable from '@aziontech/ui/resizable'

  const previewWidth = ref(480)
  const previewOpen = ref(true)
</script>

<template>
  <Resizable orientation="horizontal">
    <Resizable.Pane>
      <p>The document — no basis, so it takes whatever is left.</p>
    </Resizable.Pane>

    <Resizable.Handle aria-label="Resize the preview" />

    <Resizable.Pane
      v-model:basis="previewWidth"
      v-model:open="previewOpen"
      collapsible
      :min="280"
      :max="720"
    >
      <p>The preview — sized, and the pane the handle beside it moves.</p>
    </Resizable.Pane>
  </Resizable>
</template>
```

Tree-shaking alternative: the standalone root and each sub-component from its own entry:

```vue
<script setup>
  import Resizable from '@aziontech/ui/resizable-root'
  import ResizableHandle from '@aziontech/ui/resizable-handle'
  import ResizablePane from '@aziontech/ui/resizable-pane'
</script>
```

## Sub-components

- `resizable-pane/resizable-pane.vue`: one region of the group. Sized along the axis by `basis`, or flexible when `basis` is absent.
- `resizable-handle/resizable-handle.vue`: the movable edge between two panes. A focusable `separator` that publishes its value, so the split is settable without a pointer.

Neither part is an overlay, so neither is named `Trigger` or `Content` (the pane's `data-state` only mirrors its `open` model): the names come from this component's own anatomy: a group of PANES divided by HANDLES.

`resizable-pane` props:

- `basis`: `number`, default unset. The pane length in pixels along the group axis, two-way through `v-model:basis`. Leave unset for the pane that absorbs the remaining space.
- `min`: `number`, default `96`. Smallest length in pixels a drag may set. On the flexible pane it is also the length the group keeps for it (at most half the group) before the sized panes give way.
- `max`: `number`, default `720`. Largest length in pixels a drag may set.
- `open`: `boolean`, default `true`. Whether the pane is shown at its length; `false` renders it at zero length. Two-way through `v-model:open`. The pane stays mounted, so its content keeps its state.
- `collapsible`: `boolean`, default `false`. Whether dragging past the minimum collapses the pane instead of stopping at it.
- `ariaLabel`: `string`, default `''`. Accessible name for the region.

`resizable-handle` props:

- `ariaLabel`: `string`, default `''`. Accessible name of the separator; name the edge it moves. Empty uses the locale catalog (`Resize panel` in English).
- `disabled`: `boolean`, default `false`. Disables the drag and the keyboard nudge, and removes the separator from the tab order.

`resizable-pane` events: `update:basis` (`number`) on every step of a drag and on a
keyboard nudge, and `update:open` (`boolean`) when a drag past the minimum or `Enter` on the
handle collapses the pane, or a drag back out restores it. Each is the `v-model` half of the props above.

`resizable-handle` emits nothing: it drives the pane beside it through the group's
context, so a consumer never wires one part to the other.

The root provides that context (`injection-key.ts`, `ResizableInjectionKey = Symbol('Resizable')`).
`index.ts` builds the compound with `Object.assign` and exports `useResizableContext`
(`composables/use-resizable-context.ts`, throws outside `<Resizable>`) with the `ResizableContext`
and `ResizablePaneApi` types, so an app can write its own context-aware part (`CODE_QUALITY.md` § 3.5).

## Props

The table below is the ROOT's surface. Each sub-component's own props are documented in
the Sub-components section above, beside the part that takes them.

| Prop          | Type                         | Default        | Required | JSDoc                                                                                      |
| ------------- | ---------------------------- | -------------- | -------- | ------------------------------------------------------------------------------------------ |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | false    | Axis the panes are laid out on; horizontal places them side by side, vertical stacks them. |
| `ariaLabel`   | `string`                     | `''`           | false    | Accessible name for the group as a whole.                                                  |

## Events

| Event | Payload | Notes |
| ----- | ------- | ----- |

The root emits nothing. The state a group holds is each pane's own length, so it is the
PANE that owns the two-way values (see Sub-components) and the root only carries the axis.

## Slots

| Slot      | Scope | Notes                                                                                                          |
| --------- | ----- | -------------------------------------------------------------------------------------------------------------- |
| `default` | —     | On the root, the panes and handles in the order they appear. On a pane, its content. The handle takes no slot. |

## States

- Visual states: `default`; `hover`, `focus-visible`, dragging (`data-resizing`) and `disabled` on the handle
- `data-orientation`: `horizontal` | `vertical`: on the root, and mirrored onto every pane and handle so each part styles itself off one fact.
- `data-state` is `closed` while the pane is collapsed (`open` false) and `open` otherwise
- `data-resizing` on the handle while a drag is in flight
- `data-disabled` mirrors the handle's `disabled` prop
- Reflow: the group clips on its main axis (`overflow-x-clip` / `overflow-y-clip`), so the hit area of a handle at the edge (a collapsed end pane) never adds overflow.

## Motion & Animations

| Trigger                         | Animation / Transition                                        | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| handle hover/focus state change | `transition-colors duration-fast-02 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

A drag itself is deliberately NOT animated. Direct manipulation has to track the pointer exactly; interpolating the pane's length behind the cursor reads as the panel resisting, and the two drift further apart the faster the reader moves.

## Tokens

| Region                         | Token (TOKENS.md)       |
| ------------------------------ | ----------------------- |
| handle rail                    | `var(--border-default)` |
| handle rail (hover)            | `var(--border-strong)`  |
| handle rail (focus / resizing) | `var(--accent)`         |
| handle thickness               | `var(--spacing-2xs)`    |
| focus ring                     | `var(--ring-color)`     |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-ring-offset`
- Keyboard map: `Tab` focuses each handle; `ArrowLeft`/`ArrowRight` move a handle in a horizontal group and `ArrowUp`/`ArrowDown` in a vertical one, one 24px step per press from the pane's rendered length (a sized pane the group squeezes below its `basis` moves at the first press), ten steps with `Shift`; `Home` sets the pane to its minimum, `End` to its maximum; `Enter` toggles a collapsible pane. On a collapsed pane only the growing arrow opens it; the shrinking arrow does nothing.
- Single clicks (WCAG 2.5.7): a click on the handle, or `Space` on it, opens the [handle menu](./dropdown-menu.md) (`<testid>__menu`) with Wider and Narrower (Taller and Shorter between stacked panes) for the pane it moves, 48 px a click, plus Collapse or Expand when that pane is `collapsible`. A `disabled` handle opens nothing. Tests: `src/test/drag-by-click.test.ts`.
- ARIA: the handle is `role="separator"` with `aria-orientation` (the PERPENDICULAR of the group's axis: a separator between two side-by-side panes is itself vertical), `aria-valuenow` / `aria-valuemin` / `aria-valuemax` published from the pane it moves (a collapsible pane's range starts at `0`, and a collapsed pane reports `0`, so the collapsed position is inside the range), `aria-valuetext` saying the value with its unit from the locale catalog (`resizable.pixels`, `{value} pixels`, the only sizing mode a pane has, since `basis`, `min` and `max` are pixels; `resizable.collapsed`, `Collapsed`, for a collapsed pane; in `en`, `es` and `pt-BR`), `aria-controls` pointing at that pane's `id` (the consumer's `id`, else a generated one; set after mount, once the pane registers), `aria-label` from `ariaLabel`, and `aria-disabled` when disabled. Each pane is `role="group"` with its `ariaLabel`; a collapsed pane is `inert`, so its content leaves the Tab order and the accessibility tree while it stays mounted. Tests: `resizable.test.ts` › points aria-controls at the pane it moves; says the value with its unit in aria-valuetext.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state
- `motion-reduce:transition-none` on the handle's colour transition
- Touch target: the handle draws a `--spacing-2xs` rail and extends its hit area to 20px across the axis with a pseudo-element (44px under a coarse pointer), so the edge is grabbable without drawing a thick bar.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the grip is symmetric and does not mirror.
- Keyboard: on a horizontal group `ArrowLeft`/`ArrowRight` nudge the handle toward the start/end panel, swapped under `dir="rtl"` (`useDirection(handleEl)`), so `ArrowRight` always moves the handle right on screen.
- Pointer: the drag delta is inverted on horizontal groups under `rtl`, because the first panel sits on the right.
- User data: none.

## Responsive

- Narrow group: the flexible pane keeps `min(min, 50%)` of the group's axis, and a sized pane shrinks below its `basis` when the group is too small to hold both, so a fixed-pixel pane never crushes its neighbour to a sliver. The `basis` value itself is unchanged; the pane returns to it when the group grows again.
- Phones: below the `md` width a horizontal group shows two panes at under half a phone each; set `orientation="vertical"` there so the panes stack (the console-layout `FillPage` example switches on a `(max-width: 767px)` media query).
- Touch: the handle's hit area is 20px across the axis, 44px under a coarse pointer; dragging works with any pointer.
- Container queries: none; the orientation is a prop, decided by the consumer.

## Examples

- Default: `orientation="horizontal"`, the default: side-by-side panes divided by a vertical rail.
- Collapsed: the state example for `collapsible` + `v-model:open`, showing a pane at zero length and the control outside it that brings it back.
- Disabled: the state example for the handle's `disabled` prop.
- Vertical: `orientation="vertical"`, panes stacked with the rail running across. The orientation is this component's only axis.

There is no `Sizes` example: the component has no `size` prop, because a pane's length is data the reader sets rather than a token the author picks.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
