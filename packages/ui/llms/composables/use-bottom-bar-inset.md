# useBottomBarInset

> Publishes the height of a bar fixed to the bottom edge, so toasts and content stay clear of it.

Composable `@aziontech/ui/use-bottom-bar-inset`. The signatures and option tables below are read from its typed source.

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

| Field | Type | Description |
| --- | --- | --- |
| `measure` | `() => void` | **Required.** Measures the bar again, as after a layout change no resize reports. |
| `stop` | `() => void` | **Required.** Withdraws the bar's height. |
