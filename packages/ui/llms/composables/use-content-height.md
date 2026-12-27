# useContentHeight

> Measures the height of a box's content, so the box can ease from one height to the next.

Composable `@aziontech/ui/use-content-height`. The signatures and option tables below are read from its typed source.

```ts
import { useContentHeight } from '@aziontech/ui/use-content-height'
import type { UseContentHeightReturn } from '@aziontech/ui/use-content-height'
```

## `useContentHeight`

```ts
function useContentHeight(contentEl: MaybeRefOrGetter<HTMLElement | null>): UseContentHeightReturn
```

## `UseContentHeightReturn`

| Field | Type | Description |
| --- | --- | --- |
| `height` | `Readonly<Ref<number>>` | **Required.** The content's measured height in pixels; 0 before the first measure. |
| `resizing` | `Readonly<Ref<boolean>>` | **Required.** The height changed after the first measure and the container is easing to it. |
| `onTransitionend` | `() => void` | **Required.** Bind to the container's transitionend: the resize is over. |
