# useEnterFrom

Composable `@aziontech/ui/use-enter-from`. The signatures and option tables below are read from its typed source, [`src/composables/use-enter-from/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-enter-from/index.ts).

```ts
import { useEnterFrom } from '@aziontech/ui/use-enter-from'
import type { UseEnterFromReturn, EnterFrom } from '@aziontech/ui/use-enter-from'
```

## `useEnterFrom`

```ts
function useEnterFrom<T>(order: MaybeRefOrGetter<readonly T[]>, active: MaybeRefOrGetter<T>): UseEnterFromReturn
```

## `UseEnterFromReturn`

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `enterFrom` | `Readonly<Ref<EnterFrom \| null>>` | yes | The edge the content of the current item enters from; null before the first change, or when either item is not in the order. |

## `EnterFrom`

The edge new content enters from: `end` for a later item, `start` for an earlier one.

```ts
type EnterFrom = 'start' | 'end'
```
