# useFilePicker

> Opens the system file or folder picker from a click and returns the chosen files.

Composable `@aziontech/ui/use-file-picker`. The signatures and option tables below are read from its typed source.

```ts
import { useFilePicker } from '@aziontech/ui/use-file-picker'
import type { UseFilePickerOptions, UseFilePickerReturn } from '@aziontech/ui/use-file-picker'
```

## `useFilePicker`

```ts
function useFilePicker(options: UseFilePickerOptions = {}): UseFilePickerReturn
```

## `UseFilePickerOptions`

| Field | Type | Description |
| --- | --- | --- |
| `accept` | `MaybeRefOrGetter<string>` | Comma-separated file filter in the native accept syntax (extensions, MIME types, type wildcards). Empty accepts every file. |
| `multiple` | `MaybeRefOrGetter<boolean>` | Lets the person pick more than one file. |
| `directory` | `MaybeRefOrGetter<boolean>` | Picks a folder: every file inside it is returned, each with its `webkitRelativePath`. |

## `UseFilePickerReturn`

| Field | Type | Description |
| --- | --- | --- |
| `open` | `() => Promise<File[]>` | **Required.** Opens the system file picker; resolves with the chosen files, or an empty list when the person cancels. Call it from a click handler. |
