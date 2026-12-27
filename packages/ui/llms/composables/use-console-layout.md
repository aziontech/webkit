# useConsoleLayout

> Reads and drives the state of the `ConsoleLayout` a component is rendered in.

Composable `@aziontech/ui/use-console-layout`. The signatures and option tables below are read from its typed source.

```ts
import { useConsoleLayout } from '@aziontech/ui/use-console-layout'
import type { UseConsoleLayoutOptions, UseConsoleLayoutReturn } from '@aziontech/ui/use-console-layout'
```

## `useConsoleLayout`

```ts
function useConsoleLayout<Optional extends boolean = false>(options: UseConsoleLayoutOptions<Optional> = {}): UseConsoleLayoutReturn<Optional>
```

## `UseConsoleLayoutOptions<Optional extends boolean = boolean>`

Options of `useConsoleLayout`.

| Field | Type | Description |
| --- | --- | --- |
| `optional` | `Optional` | Returns null outside a ConsoleLayout instead of throwing, for a page body that also renders standalone. |

## `UseConsoleLayoutReturn<Optional extends boolean = false>`

The context, or null when `optional` is true and no ConsoleLayout is above the caller.

```ts
type UseConsoleLayoutReturn<Optional extends boolean = false> = Optional extends true ? ConsoleLayoutContext | null : ConsoleLayoutContext
```
