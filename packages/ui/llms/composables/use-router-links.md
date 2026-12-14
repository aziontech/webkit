# useRouterLinks

Composable `@aziontech/ui/use-router-links`. The signatures and option tables below are read from its typed source, [`src/composables/use-router-links/index.ts`](https://github.com/aziontech/webkit/blob/main/packages/ui/src/composables/use-router-links/index.ts).

```ts
import { useRouterLinks } from '@aziontech/ui/use-router-links'
import type { UseRouterLinksReturn, RouterLinksRouter } from '@aziontech/ui/use-router-links'
```

## `useRouterLinks`

```ts
function useRouterLinks(router?: RouterLinksRouter): UseRouterLinksReturn
```

## `UseRouterLinksReturn`

What `useRouterLinks` returns.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `stop` | `() => void` | yes | Stops following links through the router. |

## `RouterLinksRouter`

A router that can open an in-app path; vue-router's `Router` fits.

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `push` | `(to: string) => unknown` | yes | Opens the path. |
