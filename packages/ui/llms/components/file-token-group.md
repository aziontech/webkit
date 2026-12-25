---
title: "File Token Group"
description: "Use FileTokenGroup for the files picked in a form field, before and during upload; a transfer that runs in the background while the person keeps working is an UploadProgress."
import: "@aziontech/ui/file-token-group"
structure: monolithic
stability: ga
url: https://design.azion.run/components/file-token-group
md_url: https://design.azion.run/components/file-token-group.md
json_url: https://design.azion.run/components/file-token-group.json
---

# File Token Group

> Use FileTokenGroup for the files picked in a form field, before and during upload; a transfer that runs in the background while the person keeps working is an UploadProgress. The files a person picked for upload, shown as removable tokens before or while they upload: each token names the file with a glyph for its type, its size and, when asked, its last-modified date, carries a progress bar while it uploads and its own error or warning line when it cannot be sent. It pairs with `file-dropzone` (which receives the files) and with a Browse files button: the product keeps the list, the group renders it and reports which token was removed. Taken from Cloudscape's file token group; the Console Kit and the design sample list files by hand.

- Import: `import FileTokenGroup from '@aziontech/ui/file-token-group'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [file-token-group.json](file-token-group.json)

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

## When to use

- Under a `FileDropzone` or a Browse files button in a form, to show what will be uploaded and let the person drop a file before submitting.
- In an upload dialog, to show each file's progress and the files that were refused (too large, wrong type) with the reason.
- Read-only, in a review step, to list the attachments that will be sent.

## When not to use

- A running transfer that should follow the person around the console: use `upload-progress`.
- Files already stored in a bucket or a repository: use `table` (the file browser block).
- Free-text tags or labels: use `tag-editor` or `chip`.

## Do

- Keep the refused files in the list with their error, so the person sees why and can remove them; do not drop them silently.
- Write each error as the reason and the limit (`Larger than 300 MB`), not as a code.
- Use `limit` when more than five files are common, so the form below stays in view.
- Remove the file from your list on `remove`; the group moves focus to the next token for you.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `alignment` is now `orientation`.

## Related

- [file-dropzone](file-dropzone.md): receives dropped files; the group lists them.
- [upload-progress](upload-progress.md): the floating card for transfers that keep running after the dialog closes. Split: FileTokenGroup lists the files picked in a form, before and while they are sent, and dies with the form; UploadProgress tracks transfers that outlive the dialog, with Cancel and Try again. Both draw a file row with a progress bar; when a transfer must survive navigation, hand it to UploadProgress instead of keeping the token.
- [chip](chip.md): a removable label without file details.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `FileTokenGroupItem[]` | `[]` | The files, in order; each with its optional upload state, error and warning. |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | Vertical stacks full-width tokens; horizontal wraps compact tokens in rows. Same name as `field`'s axis. |
| `limit` | `number` | `0` | Shows this many tokens and a Show more toggle for the rest. 0 shows them all. |
| `showFileSize` | `boolean` | `true` | Shows the size beside the name, formatted for the locale. |
| `showFileLastModified` | `boolean` | `false` | Shows the last-modified date, formatted for the locale. |
| `readonly` | `boolean` | `false` | Hides the remove buttons; the list is for reading only. |
| `ariaLabel` | `string` | `''` | Accessible name of the list. Empty uses the locale catalog (`Files`). |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `remove` | `(event: MouseEvent, payload: { index: number; item: FileTokenGroupItem })` | The remove button of the token at `index` was pressed. The parent removes it from `items`. Same name as Chip and AttributeEditor. |

## States

- Root `data-orientation`: `vertical` | `horizontal`; `data-readonly` when read-only.
- Token `data-status`: `idle` | `loading` | `warning` | `error` (error wins over warning, both over loading).
- Show more toggle: `aria-expanded` `true` | `false`.
- A file with a `webkitRelativePath` (picked with a folder picker or dropped as a folder on `FileDropzone directories`) is named by that path (`site/css/main.css`) in the token, its title, the remove button and the progress bar; otherwise by `name`.

## Accessibility

- The root is a `ul` (`role="list"`) named by `ariaLabel` or the catalog; each token is a `li`.
- Each remove button is an `IconButton` named `Remove <file name>`, and `Cancel upload of <file name>` while the file uploads (the same `remove` event); its `aria-describedby` points at the token's error or warning line, so the reason is read with it.
- Keyboard map: Tab reaches each remove button and the Show more toggle in order; Enter or Space removes. After a removal focus moves to the remove button now at the same index, else the previous one, else the list itself (`tabindex="-1"`).
- An error or warning is shown as text with an icon, never by colour alone (WCAG 1.4.1); the uploading bar is a `progressbar` named `Uploading <file name>`, and the meta line states the amount as text beside the size (`242.5 kB · 64%`, or `Uploading…` while the progress is unknown), so a stuck upload reads apart from a moving one.

## Right-to-left

- Icons: file glyphs and the cross are not mirrored.
- Keyboard: Tab order follows the reading order.
- User data: file names render in `<bdi>` so a Latin name keeps its order inside rtl text.

## Responsive

- Container queries: none; vertical tokens fill their container, horizontal tokens are at most `--container-3xs` wide and wrap.
- Narrow: names truncate with an ellipsis and keep the full name in `title`.
- Touch: the remove button is a small `IconButton` (32 px), 44 px hit area on `pointer: coarse` through the button.
- Reflow: no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `fileTokenGroup.label` | Files | `ariaLabel` |
| `fileTokenGroup.remove` | Remove {name} | — |
| `fileTokenGroup.uploading` | Uploading {name} | — |
| `fileTokenGroup.modified` | Modified {date} | — |
| `fileTokenGroup.showMore` | `Show {count} more file` / `Show {count} more files` (plural) | — |
| `fileTokenGroup.showLess` | Show fewer files | — |

- Formatting: sizes with `formatFileSize`, dates with `formatDate` (`dateStyle: 'medium'`), both from `useLocale`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it under a `FileDropzone` with a Browse files button to list the files a person picked: dropped or picked files join the list as tokens with a type glyph and size, a file over 300 MB stays in the list with its error, an empty file carries a warning, and each token's remove button takes it out.

File: `examples/file-token-group/default.vue`

### States

#### Uploading

Use it while the files upload: a determinate bar on the file with a known progress, an indeterminate bar on the one still starting, a finished file with its last-modified date, and a refused one with its reason.

File: `examples/file-token-group/uploading.vue`

#### Readonly

Use it for files that were already sent, such as a request's attachments. `readonly` hides the remove buttons, so the files read as a list.

File: `examples/file-token-group/readonly.vue`

### Layout

#### Horizontal

Use it where vertical space is short, such as under a message composer. `orientation="horizontal"` wraps compact tokens in rows; `limit` shows three and a Show more toggle for the rest.

File: `examples/file-token-group/horizontal.vue`
