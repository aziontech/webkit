# useUnsavedChanges

> Tells whether a form differs from its saved values, and saves, discards or asks before the page closes.

Composable `@aziontech/ui/use-unsaved-changes`. The signatures and option tables below are read from its typed source.

```ts
import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
import type { UseUnsavedChangesOptions, UseUnsavedChangesReturn, UnsavedChangesDialogProps } from '@aziontech/ui/use-unsaved-changes'
```

## `useUnsavedChanges`

```ts
function useUnsavedChanges<T>(source: MaybeRefOrGetter<T>, options: UseUnsavedChangesOptions<T> = {}): UseUnsavedChangesReturn<T>
```

## `UseUnsavedChangesOptions<T>`

Options of `useUnsavedChanges`.

| Field | Type | Description |
| --- | --- | --- |
| `savable` | `MaybeRefOrGetter<boolean>` | Offers Save changes in the leave dialog; needs `onSave`. Defaults to true when `onSave` is set. |
| `onSave` | `() => unknown` | Saves the form from the leave dialog. The page leaves when it resolves and the form is clean. |
| `onDiscard` | `(baseline: T) => void` | Called by `discard()` with a copy of the baseline when the source is a getter, not a ref. |
| `enabled` | `MaybeRefOrGetter<boolean>` | Turns the guards off (for example while a successful save navigates away). |
| `beforeUnload` | `boolean` | Asks the browser to confirm a reload or a tab close while dirty. |

## `UseUnsavedChangesReturn<T>`

What `useUnsavedChanges` returns.

| Field | Type | Description |
| --- | --- | --- |
| `isDirty` | `ComputedRef<boolean>` | **Required.** True while the source differs from the baseline. |
| `baseline` | `Readonly<Ref<T>>` | **Required.** The last committed value. |
| `saving` | `Readonly<Ref<boolean>>` | **Required.** True while `onSave` runs from the leave dialog. |
| `commit` | `(next?: T) => void` | **Required.** Makes the current value (or `next`) the new baseline, after a save. |
| `discard` | `() => T` | **Required.** Puts the baseline back into the source and returns a copy of it. |
| `confirmLeave` | `() => Promise<boolean>` | **Required.** Resolves true when the page may leave: at once when clean, after the dialog when dirty. |
| `savable` | `ComputedRef<boolean>` | **Required.** Whether Save changes is offered in the dialog. |
| `dialogProps` | `ComputedRef<UnsavedChangesDialogProps>` | **Required.** `ConfirmDialog` props: open state, built-in title and description. |
| `labels` | `ComputedRef<{ keepEditing: string; discard: string; save: string }>` | **Required.** Built-in labels for the dialog actions. |
| `keepEditing` | `() => void` | **Required.** Closes the dialog and stays on the page. |
| `discardAndLeave` | `() => void` | **Required.** Discards the changes and leaves. |
| `saveAndLeave` | `() => Promise<void>` | **Required.** Runs `onSave`, then leaves when the form is clean. |

## `UnsavedChangesDialogProps`

Props for `ConfirmDialog`, bound with `v-bind`.

| Field | Type | Description |
| --- | --- | --- |
| `open` | `boolean` | **Required.**  |
| `title` | `string` | **Required.**  |
| `description` | `string` | **Required.**  |
| `variant` | `'danger' \| 'primary'` | **Required.**  |
| `size` | `'small' \| 'medium'` | **Required.**  |
| `loading` | `boolean` | **Required.**  |
| `onUpdate:open` | `(open: boolean) => void` | **Required.**  |
