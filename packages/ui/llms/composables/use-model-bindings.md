# useModelBindings

Composable `@aziontech/ui/use-model-bindings`. The signatures and option tables below are read from its typed source, [`src/composables/use-model-bindings/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-model-bindings/index.ts).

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
