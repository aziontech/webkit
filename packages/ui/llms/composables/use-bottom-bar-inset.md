# useBottomBarInset

Composable `@aziontech/ui/use-bottom-bar-inset`. The signatures and option tables below are read from its typed source, [`src/composables/use-bottom-bar-inset/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-bottom-bar-inset/index.ts).

```ts
import { useBottomBarInset } from '@aziontech/ui/use-bottom-bar-inset'
import type { UseBottomBarInsetReturn } from '@aziontech/ui/use-bottom-bar-inset'
```

## `useBottomBarInset`

```ts
function useBottomBarInset(element: Ref<HTMLElement | null | undefined>): UseBottomBarInsetReturn
```

## `UseBottomBarInsetReturn`

What `useBottomBarInset` returns.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `measure` | `() => void` | yes | Measures the bar again, as after a layout change no resize reports. |
| `stop` | `() => void` | yes | Withdraws the bar's height. |
