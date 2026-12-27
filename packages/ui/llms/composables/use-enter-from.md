# useEnterFrom

> Says which edge new content enters from when the active item of an ordered list changes.

Composable `@aziontech/ui/use-enter-from`. The signatures and option tables below are read from its typed source.

```ts
import { useEnterFrom } from '@aziontech/ui/use-enter-from'
import type { UseEnterFromReturn, EnterFrom } from '@aziontech/ui/use-enter-from'
```

## `useEnterFrom`

```ts
function useEnterFrom<T>(order: MaybeRefOrGetter<readonly T[]>, active: MaybeRefOrGetter<T>): UseEnterFromReturn
```

## `UseEnterFromReturn`

| Field | Type | Description |
| --- | --- | --- |
| `enterFrom` | `Readonly<Ref<EnterFrom \| null>>` | **Required.** The edge the content of the current item enters from; null before the first change, or when either item is not in the order. |

## `EnterFrom`

The edge new content enters from: `end` for a later item, `start` for an earlier one.

```ts
type EnterFrom = 'start' | 'end'
```
