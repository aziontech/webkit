# useFocusTrap

> Keeps the keyboard focus inside an open overlay.

Composable `@aziontech/ui/use-focus-trap`. The signatures and option tables below are read from its typed source.

```ts
import { useFocusTrap } from '@aziontech/ui/use-focus-trap'
import type { UseFocusTrapOptions } from '@aziontech/ui/use-focus-trap'
```

## `useFocusTrap`

```ts
function useFocusTrap(containerEl: MaybeRefOrGetter<HTMLElement | null | undefined>, active: MaybeRefOrGetter<boolean>, isTop: MaybeRefOrGetter<boolean> = true, options: UseFocusTrapOptions = {}): void
```

## `UseFocusTrapOptions`

Options of `useFocusTrap`.

| Field | Type | Description |
| --- | --- | --- |
| `initialFocus` | `'first' \| 'field'` | What takes focus when the trap turns on, after an element marked `data-autofocus`: the first tabbable element, or the first form field (falling back to the first tabbable element when there is none). On a touch screen a text field is passed over for the container, so the on-screen keyboard waits for the reader's tap. |
