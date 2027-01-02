# useControllable

> Holds a value that the parent may control through a prop or leave to the component.

Composable `@aziontech/ui/use-controllable`. The signatures and option tables below are read from its typed source.

```ts
import { useControllable } from '@aziontech/ui/use-controllable'
import type { UseControllableOptions, UseControllableReturn } from '@aziontech/ui/use-controllable'
```

## `useControllable`

```ts
function useControllable<T>({ prop, defaultProp, onChange }: UseControllableOptions<T>): UseControllableReturn<T>
```

## `UseControllableOptions<T>`

| Field | Type | Description |
| --- | --- | --- |
| `prop` | `MaybeRefOrGetter<T \| undefined>` | **Required.**  |
| `defaultProp` | `T` | **Required.**  |
| `onChange` | `(next: T) => void` | **Required.**  |

## `UseControllableReturn<T>`

```ts
type UseControllableReturn<T> = ComputedRef<T> & { set: (next: T) => void }
```
