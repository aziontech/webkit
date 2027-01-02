# useRouterLinks

> Opens the plain links of components and page content through the app's router.

Composable `@aziontech/ui/use-router-links`. The signatures and option tables below are read from its typed source.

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

| Field | Type | Description |
| --- | --- | --- |
| `stop` | `() => void` | **Required.** Stops following links through the router. |

## `RouterLinksRouter`

A router that can open an in-app path; vue-router's `Router` fits.

| Field | Type | Description |
| --- | --- | --- |
| `push` | `(to: string) => unknown` | **Required.** Opens the path. |
