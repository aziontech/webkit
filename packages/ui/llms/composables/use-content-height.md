# useContentHeight

Composable `@aziontech/ui/use-content-height`. The signatures and option tables below are read from its typed source, [`src/composables/use-content-height/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-content-height/index.ts).

```ts
import { useContentHeight } from '@aziontech/ui/use-content-height'
import type { UseContentHeightReturn } from '@aziontech/ui/use-content-height'
```

## `useContentHeight`

```ts
function useContentHeight(contentEl: MaybeRefOrGetter<HTMLElement | null>): UseContentHeightReturn
```

## `UseContentHeightReturn`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `height` | `Readonly<Ref<number>>` | yes | The content's measured height in pixels; 0 before the first measure. |
| `resizing` | `Readonly<Ref<boolean>>` | yes | The height changed after the first measure and the container is easing to it. |
| `onTransitionend` | `() => void` | yes | Bind to the container's transitionend: the resize is over. |
