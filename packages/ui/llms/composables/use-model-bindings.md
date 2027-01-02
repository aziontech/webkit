# useModelBindings

> Forwards several `v-model` values to a child component as one bindings object.

Composable `@aziontech/ui/use-model-bindings`. The signatures and option tables below are read from its typed source.

```ts
import { useModelBindings } from '@aziontech/ui/use-model-bindings'
import type { UseModelBindingsValue } from '@aziontech/ui/use-model-bindings'
```

## `useModelBindings`

```ts
function useModelBindings<T extends Record<string, Ref>>(models: T): ComputedRef<UseModelBindingsValue<T>>
```

## `UseModelBindingsValue<T extends Record<string, Ref>>`

```ts
type UseModelBindingsValue<T extends Record<string, Ref>> = { [K in keyof T & string]: T[K]['value'] } & { [K in keyof T & string as `onUpdate:${K}`]: (value: T[K]['value']) => void }
```
