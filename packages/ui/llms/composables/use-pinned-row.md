# usePinnedRow

> Slides a row sideways as the page scrolls, while its band stays pinned.

Composable `@aziontech/ui/use-pinned-row`. The signatures and option tables below are read from its typed source.

```ts
import { usePinnedRow } from '@aziontech/ui/use-pinned-row'
import type { UsePinnedRowReturn, PinnedRowElements } from '@aziontech/ui/use-pinned-row'
```

## `usePinnedRow`

```ts
function usePinnedRow(elements: PinnedRowElements, enabled: MaybeRefOrGetter<boolean>): UsePinnedRowReturn
```

## `UsePinnedRowReturn`

What a pinned row exposes to its band.

| Field | Type | Description |
| --- | --- | --- |
| `runwayHeight` | `Readonly<Ref<string>>` | **Required.** Height the runway takes so the page scroll covers the row's overflow; empty when not pinned. |
| `shift` | `ComputedRef<string \| undefined>` | **Required.** The row's `translate` value for the current scroll; undefined at rest. |

## `PinnedRowElements`

The elements a pinned row is measured from.

| Field | Type | Description |
| --- | --- | --- |
| `runway` | `MaybeRefOrGetter<HTMLElement \| null>` | **Required.** The tall box the page scrolls through while the band stays pinned. |
| `pinned` | `MaybeRefOrGetter<HTMLElement \| null>` | **Required.** The band that sticks under the header. |
| `viewport` | `MaybeRefOrGetter<HTMLElement \| null>` | **Required.** The clipping window of the row. |
| `track` | `MaybeRefOrGetter<HTMLElement \| null>` | **Required.** The row that slides sideways. |
