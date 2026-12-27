# useEntryFocus

> Moves focus when a page or panel opens, unless that would open the on-screen keyboard.

Composable `@aziontech/ui/use-entry-focus`. The signatures and option tables below are read from its typed source.

```ts
import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
import type { UseEntryFocusReturn } from '@aziontech/ui/use-entry-focus'
```

## `useEntryFocus`

```ts
function useEntryFocus(focus?: () => void): UseEntryFocusReturn
```

## `UseEntryFocusReturn`

What `useEntryFocus` returns.

| Field | Type | Description |
| --- | --- | --- |
| `focusUnlessTouch` | `(focus: () => void) => void` | **Required.** Runs a focus the reader did not ask for, unless it would open the on-screen keyboard. |
