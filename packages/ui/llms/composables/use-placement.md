# usePlacement

> Places a panel next to its trigger on a side and alignment, and flips it when there is no room.

Composable `@aziontech/ui/use-placement`. The signatures and option tables below are read from its typed source.

```ts
import { usePlacement, usePanelStyleWriter, getClippingBoundary, widenToFit, computePlacement } from '@aziontech/ui/use-placement'
import type { UsePlacementOptions, UsePlacementReturn, Align, CollisionPadding, ComputePlacementInput, ComputePlacementResult, PhysicalSide, Rect, Side, Size } from '@aziontech/ui/use-placement'
```

## `usePlacement`

```ts
function usePlacement(options: UsePlacementOptions): UsePlacementReturn
```

## `UsePlacementOptions`

| Field | Type | Description |
| --- | --- | --- |
| `triggerRef` | `MaybeRefOrGetter<globalThis.HTMLElement \| null>` | **Required.**  |
| `panelRef` | `MaybeRefOrGetter<globalThis.HTMLElement \| null>` | **Required.**  |
| `isOpen` | `MaybeRefOrGetter<boolean>` | **Required.**  |
| `side` | `MaybeRefOrGetter<Side \| 'auto'>` | **Required.**  |
| `align` | `MaybeRefOrGetter<Align>` | Alignment along the anchor edge. Defaults to `'center'`. |
| `sideOffset` | `MaybeRefOrGetter<number>` | Gap between trigger and panel, in px. Defaults to 4. |
| `alignOffset` | `MaybeRefOrGetter<number>` | Shift along the alignment axis, in px. Defaults to 0. |
| `collisionPadding` | `CollisionPadding` | Distance kept from the boundary edges, in px. Defaults to 8. |
| `flip` | `boolean` | Flip to the opposite side when the panel does not fit. Defaults to true. |
| `autoSides` | `Side[]` |  |
| `dir` | `MaybeRefOrGetter<Direction \| undefined>` | Text direction that resolves `start`/`end`; read from the trigger's nearest `dir` when omitted. |
| `zIndex` | `number` | Stacking order of the panel. Defaults to 1100. |
| `onDismiss` | `() => void` | When provided, a scroll that moves the trigger dismisses the panel through this callback (the panel is anchored once and does not follow the page): the scrolled node must be the document or an ancestor of the trigger, and the trigger must have moved more than 1px from where the panel was last anchored. Scrolls inside the panel, of unrelated scrollers, and scroll events that leave the trigger in place are ignored. When omitted, a scroll repositions the panel. Resize always repositions. |
| `matchTriggerWidth` | `boolean` | Lock the panel width to the trigger width (list boxes anchored under a field). Defaults to false. |

## `UsePlacementReturn`

| Field | Type | Description |
| --- | --- | --- |
| `resolvedSide` | `Readonly<Ref<Side>>` | **Required.** Side the panel landed on, after flipping. |
| `resolvedAlign` | `Readonly<Ref<Align>>` | **Required.** Alignment the panel landed on. |
| `panelStyle` | `Readonly<Ref<Record<string, string>>>` | **Required.**  |
| `anchored` | `Readonly<Ref<boolean>>` | **Required.** True one frame after the opening placements landed, so only re-anchors transition. |
| `updatePosition` | `() => void` | **Required.**  |

## `usePanelStyleWriter`

```ts
function usePanelStyleWriter(panelRef: MaybeRefOrGetter<globalThis.HTMLElement | null>, panelStyle: MaybeRefOrGetter<PanelStyle>): void
```

## `getClippingBoundary`

```ts
function getClippingBoundary(trigger: globalThis.Element, viewport: Size): Rect
```

## `widenToFit`

```ts
function widenToFit(boundary: Rect, panel: Size, viewport: Size): Rect
```

## `computePlacement`

```ts
function computePlacement(input: ComputePlacementInput): ComputePlacementResult
```

## `Align`

Alignment of the panel along the anchor edge; `start` and `end` follow the text direction on `top`/`bottom`.

```ts
type Align = 'start' | 'center' | 'end'
```

## `CollisionPadding`

Distance kept from the boundary edges: both axes, or one inset per axis.

```ts
type CollisionPadding = number | { x: number; y: number }
```

## `ComputePlacementInput`

| Field | Type | Description |
| --- | --- | --- |
| `triggerRect` | `Rect` | **Required.** The anchor, in viewport pixels. |
| `panelSize` | `Size` | **Required.** The panel's natural (unconstrained) size, in viewport pixels. |
| `boundary` | `Rect` | **Required.** The area the panel must stay inside: the clipping ancestors intersected with the viewport. |
| `side` | `Side \| 'auto'` | **Required.** Preferred side, or `'auto'` for the first of `autoSides` that fits. |
| `align` | `Align` | Alignment along the anchor edge. Defaults to `'center'`. |
| `dir` | `Direction` | Text direction that resolves `start`/`end`. Defaults to `'ltr'`. |
| `autoSides` | `Side[]` | Candidates tried in order when `side === 'auto'`. |
| `flip` | `boolean` | **Required.** Flip an explicit side to the opposite one when it does not fit. |
| `sideOffset` | `number` | **Required.** Gap between trigger and panel along the main axis. |
| `collisionPadding` | `CollisionPadding` | **Required.** Minimum distance kept from the boundary edges, together or per axis. |
| `alignOffset` | `number` | Shift along the alignment axis, in px, away from the aligned edge (towards the inline end for `center`). |
| `matchTriggerWidth` | `boolean` | Vertical sides only: the panel spans exactly the trigger, so it is never shifted or capped across. |

## `ComputePlacementResult`

| Field | Type | Description |
| --- | --- | --- |
| `side` | `Side` | **Required.** Resolved side after flipping, in the logical vocabulary. |
| `align` | `Align` | **Required.** Resolved alignment, in the logical vocabulary. |
| `physicalSide` | `PhysicalSide` | **Required.** The screen side the panel landed on. |
| `origin` | `string` | **Required.** CSS transform origin facing the anchor. |
| `top` | `number` | **Required.**  |
| `left` | `number` | **Required.**  |
| `width` | `number` | **Required.** Final panel size after shrinking; equals the natural size when nothing was capped. |
| `height` | `number` | **Required.**  |
| `maxWidth` | `number \| null` | **Required.** Cap to apply on the panel, or `null` when the natural size fits. |
| `maxHeight` | `number \| null` | **Required.**  |

## `PhysicalSide`

A screen side, after `start`/`end` resolved against the text direction.

```ts
type PhysicalSide = 'top' | 'right' | 'bottom' | 'left'
```

## `Rect`

Viewport-space rectangle (the shape `getBoundingClientRect()` returns).

| Field | Type | Description |
| --- | --- | --- |
| `top` | `number` | **Required.**  |
| `left` | `number` | **Required.**  |
| `right` | `number` | **Required.**  |
| `bottom` | `number` | **Required.**  |
| `width` | `number` | **Required.**  |
| `height` | `number` | **Required.**  |

## `Side`

Side of the anchor the panel opens on; `start` and `end` follow the text direction.

```ts
type Side = 'top' | 'bottom' | 'start' | 'end'
```

## `Size`

| Field | Type | Description |
| --- | --- | --- |
| `width` | `number` | **Required.**  |
| `height` | `number` | **Required.**  |
