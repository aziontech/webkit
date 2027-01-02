---
name: file-token-group
category: input
structure: monolithic
status: implemented
spec_version: 8
template: 2
checksum: 15dc432bb3fdb50d2e5fb31011563361583d9530aaf583f45ffd41b46aeb5b23
created: 2026-11-11
last_updated: 2026-12-28
---

# FileTokenGroup — Component Spec

## Purpose

Use FileTokenGroup for the files picked in a form field, before and during upload; a transfer that runs in the background while the person keeps working is an UploadProgress.

The files a person picked for upload, shown as removable tokens before or while they upload: each token names the file with a glyph for its type, its size and, when asked, its last-modified date, carries a progress bar while it uploads and its own error or warning line when it cannot be sent. It pairs with `file-dropzone` (which receives the files) and with a Browse files button: the product keeps the list, the group renders it and reports which token was removed.

## When to use

- Under a `FileDropzone` or a Browse files button in a form, to show what will be uploaded and let the person drop a file before submitting.
- In an upload dialog, to show each file's progress and the files that were refused (too large, wrong type) with the reason.
- Read-only, in a review step, to list the attachments that will be sent.

## When NOT to use

- A running transfer that should follow the person around the console: use `upload-progress`.
- Files already stored in a bucket or a repository: use `table` (the file browser block).
- Free-text tags or labels: use `tag-editor` or `chip`.

## Related

- `file-dropzone`: receives dropped files; the group lists them.
- `upload-progress`: the floating card for transfers that keep running after the dialog closes. Split: FileTokenGroup lists the files picked in a form, before and while they are sent, and dies with the form; UploadProgress tracks transfers that outlive the dialog, with Cancel and Try again. Both draw a file row with a progress bar; when a transfer must survive navigation, hand it to UploadProgress instead of keeping the token.
- `chip`: a removable label without file details.

## Best practices

- Keep the refused files in the list with their error, so the person sees why and can remove them; do not drop them silently.
- Write each error as the reason and the limit (`Larger than 300 MB`), not as a code.
- Use `limit` when more than five files are common, so the form below stays in view.
- Remove the file from your list on `remove`; the group moves focus to the next token for you.

## Usage

```vue
<script setup>
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import { ref } from 'vue'

  const items = ref([
    { file: { name: 'logo.svg', size: 4210, type: 'image/svg+xml' } },
    { file: { name: 'backup.tar', size: 412000000 }, error: 'Larger than 300 MB' }
  ])
</script>

<template>
  <FileTokenGroup
    :items="items"
    @remove="(_event, { index }) => items.splice(index, 1)"
  />
</template>
```

## Props

| Prop                   | Type                         | Default      | Required | JSDoc                                                                                                    |
| ---------------------- | ---------------------------- | ------------ | -------- | -------------------------------------------------------------------------------------------------------- |
| `items`                | `FileTokenGroupItem[]`       | `[]`         | false    | The files, in order; each with its optional upload state, error and warning.                             |
| `orientation`          | `'vertical' \| 'horizontal'` | `'vertical'` | false    | Vertical stacks full-width tokens; horizontal wraps compact tokens in rows. Same name as `field`'s axis. |
| `limit`                | `number`                     | `0`          | false    | Shows this many tokens and a Show more toggle for the rest. 0 shows them all.                            |
| `showFileSize`         | `boolean`                    | `true`       | false    | Shows the size beside the name, formatted for the locale.                                                |
| `showFileLastModified` | `boolean`                    | `false`      | false    | Shows the last-modified date, formatted for the locale.                                                  |
| `readonly`             | `boolean`                    | `false`      | false    | Hides the remove buttons; the list is for reading only.                                                  |
| `ariaLabel`            | `string`                     | `''`         | false    | Accessible name of the list. Empty uses the locale catalog (`Files`).                                    |

**Booleans that default to true.** `showFileSize` defaults to `true`: the size is what tells two files apart and what an upload limit is checked against. Inverting it would break every consumer, so it is recorded as an exception to props.md's default-false rule.

Types (`FileTokenGroupOrientation`): `FileTokenGroupFile = { name: string; webkitRelativePath?: string; size?: number; type?: string; lastModified?: number }`; `FileTokenGroupItem = { file: File | FileTokenGroupFile; loading?: boolean; progress?: number; error?: string; warning?: string }`. `progress` is 0–100; `loading` without `progress` shows an indeterminate bar.

## Events

| Event    | Payload                                                                     | Notes                                                                                                                             |
| -------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `remove` | `(event: MouseEvent, payload: { index: number; item: FileTokenGroupItem })` | The remove button of the token at `index` was pressed. The parent removes it from `items`. Same name as Chip and AttributeEditor. |

## Slots

_none_

## States

- Root `data-orientation`: `vertical` | `horizontal`; `data-readonly` when read-only.
- Token `data-status`: `idle` | `loading` | `warning` | `error` (error wins over warning, both over loading).
- Show more toggle: `aria-expanded` `true` | `false`.
- A file with a `webkitRelativePath` (picked with a folder picker or dropped as a folder on `FileDropzone directories`) is named by that path (`site/css/main.css`) in the token, its title, the remove button and the progress bar; otherwise by `name`.

## Motion & Animations

| Trigger         | Animation / Transition                                        | Token                                           | Reduced-motion fallback         |
| --------------- | ------------------------------------------------------------- | ----------------------------------------------- | ------------------------------- |
| token hover     | `transition-colors duration-fast-02 ease-productive-entrance` | duration `fast-02`, curve `productive-entrance` | `motion-reduce:transition-none` |
| progress change | inherited from `progress` (`transition-all`)                  | duration `moderate-02`                          | inherited                       |

## Tokens

| Region        | Token                                                                                  |
| ------------- | -------------------------------------------------------------------------------------- |
| token surface | `var(--bg-surface)`, border `var(--border-default)`, radius `var(--shape-control)`     |
| error token   | border `var(--danger-border)`, text `var(--text-danger)`, icon `var(--danger-mark)`    |
| warning token | border `var(--warning-border)`, text `var(--text-default)`, icon `var(--warning-mark)` |
| name / meta   | `var(--text-default)` / `var(--text-muted)`                                            |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- The root is a `ul` (`role="list"`) named by `ariaLabel` or the catalog; each token is a `li`.
- Each remove button is an `IconButton` named `Remove <file name>`, and `Cancel upload of <file name>` while the file uploads (the same `remove` event); its `aria-describedby` points at the token's error or warning line, so the reason is read with it.
- Keyboard map: Tab reaches each remove button and the Show more toggle in order; Enter or Space removes. After a removal focus moves to the remove button now at the same index, else the previous one, else the list itself (`tabindex="-1"`).
- An error or warning is shown as text with an icon, never by colour alone (WCAG 1.4.1); the uploading bar is a `progressbar` named `Uploading <file name>`, and the meta line states the amount as text beside the size (`242.5 kB · 64%`, or `Uploading…` while the progress is unknown), so a stuck upload reads apart from a moving one.
- Contrast: name and meta ≥ 4.5:1 on `--bg-surface` in both themes; the danger border ≥ 3:1.

## Internationalization

| Key                        | English source                                                | Override prop |
| -------------------------- | ------------------------------------------------------------- | ------------- |
| `fileTokenGroup.label`     | Files                                                         | `ariaLabel`   |
| `fileTokenGroup.remove`    | Remove {name}                                                 | —             |
| `fileTokenGroup.uploading` | Uploading {name}                                              | —             |
| `fileTokenGroup.modified`  | Modified {date}                                               | —             |
| `fileTokenGroup.showMore`  | `Show {count} more file` / `Show {count} more files` (plural) | —             |
| `fileTokenGroup.showLess`  | Show fewer files                                              | —             |

- Formatting: sizes with `formatFileSize`, dates with `formatDate` (`dateStyle: 'medium'`), both from `useLocale`.

## Right-to-left

- Layout: logical utilities only (`ms-auto`, `ps-`, `text-start`); the remove button sits at the inline end.
- Icons: file glyphs and the cross are not mirrored.
- Keyboard: Tab order follows the reading order.
- User data: file names render in `<bdi>` so a Latin name keeps its order inside rtl text.

## Responsive

- Container queries: none; vertical tokens fill their container, horizontal tokens are at most `--container-3xs` wide and wrap.
- Narrow: names truncate with an ellipsis and keep the full name in `title`.
- Touch: the remove button is a small `IconButton` (32 px), 44 px hit area on `pointer: coarse` through the button.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: see `.size-limit.json` entry `file-token-group`.
- Runtime budget: 200 tokens render in < 30 ms; use `limit` beyond that.
- Heavy parts: none.

## Examples

- Default: four files, one refused with its error and one with a warning.
- Uploading: justified: tokens with determinate and indeterminate progress.
- Horizontal: justified: the wrapping layout with `limit`.
- Readonly: `readonly` with no remove buttons (state example for the `readonly` prop).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
