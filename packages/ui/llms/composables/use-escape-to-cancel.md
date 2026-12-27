# useEscapeToCancel

> Runs a page's cancel action on `Esc`, unless an open overlay or field takes the key.

Composable `@aziontech/ui/use-escape-to-cancel`. The signatures and option tables below are read from its typed source.

```ts
import { useEscapeToCancel } from '@aziontech/ui/use-escape-to-cancel'
import type { UseEscapeToCancelOptions } from '@aziontech/ui/use-escape-to-cancel'
```

## `useEscapeToCancel`

```ts
function useEscapeToCancel(onEscape: (event: globalThis.KeyboardEvent) => void, options: UseEscapeToCancelOptions = {}): void
```

## `UseEscapeToCancelOptions`

Options of `useEscapeToCancel`.

| Field | Type | Description |
| --- | --- | --- |
| `enabled` | `MaybeRefOrGetter<boolean>` | Turns the shortcut off (for example while the create request is in flight). |
