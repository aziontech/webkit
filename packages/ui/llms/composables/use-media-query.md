# useMediaQuery

> Follows a CSS media query, with a value for the server render.

Composable `@aziontech/ui/use-media-query`. The signatures and option tables below are read from its typed source.

```ts
import { useMediaQuery } from '@aziontech/ui/use-media-query'
```

## `useMediaQuery`

```ts
function useMediaQuery(query: MaybeRefOrGetter<string>, serverValue = false): Readonly<Ref<boolean>>
```
