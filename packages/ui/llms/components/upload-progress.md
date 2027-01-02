---
title: "Upload Progress"
description: "Use UploadProgress for a floating card that tracks a background transfer while the person keeps working; the files picked in a form field are a FileTokenGroup, and one measurable task in place is a Progress."
import: "@aziontech/ui/upload-progress"
structure: monolithic
stability: ga
url: https://design.azion.run/components/upload-progress
md_url: https://design.azion.run/components/upload-progress.md
json_url: https://design.azion.run/components/upload-progress.json
---

# Upload Progress

> Use UploadProgress for a floating card that tracks a background transfer while the person keeps working; the files picked in a form field are a FileTokenGroup, and one measurable task in place is a Progress. A card that follows a file transfer to its end while the person keeps working: uploading files into a bucket, moving objects between folders or deleting them. Its header says what is happening and how far it got (`Uploading 2 of 5 files`) over one overall bar; below it each file has its own bar, its state and a Cancel or Try again button. When every file has finished the header turns into the outcome (`5 files uploaded`, or `4 files uploaded, 1 failed` with Try failed again) and the card can be closed. It floats at the inline-end bottom corner by default, so it survives route changes in the console shell.

- Import: `import UploadProgress from '@aziontech/ui/upload-progress'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [upload-progress.json](upload-progress.json)

## Usage

```vue
<script setup>
  import UploadProgress from '@aziontech/ui/upload-progress'

  const items = [
    { id: '1', name: 'logo.svg', size: 4210, status: 'success' },
    { id: '2', name: 'app.js', size: 248320, status: 'running', progress: 64 },
    { id: '3', name: 'styles.css', size: 52100, status: 'pending' }
  ]
</script>

<template>
  <UploadProgress
    :items="items"
    @cancel="(event, id) => {}"
  />
</template>
```

## When to use

- A bucket upload that keeps running after the upload dialog closes.
- A move or delete of many objects that takes more than a second or two.
- Any batch of file transfers where the person should be able to cancel one file, or retry the ones that failed.

## When not to use

- The files picked in a form before it is submitted: use `file-token-group`.
- A single action with no per-file parts (a deploy, a build): use the async-submit toast (`toast` with Edit and Redeploy).
- Progress of a page load or a determinate step inside a form: use `progress`.

## Do

- Keep the card until the person closes it when anything failed; close it yourself a few seconds after a clean finish if you like.
- Send `error` as the reason (`Connection lost`, `Larger than 300 MB`), not a status code; without it the row reads `Failed`.
- Update `progress` no more than a few times a second; the bars animate between values.
- Report the outcome with a toast only when the card is not in view (for example, after the person collapsed it and left the page).

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `collapsed` was removed: use v-model:open, inverted: open = !collapsed.
- `expanded` is now `open`.

## Related

- [file-token-group](file-token-group.md): the files picked for upload, before the transfer starts.
- [progress](progress.md): the bar used for the overall and per-file progress.
- [toast](toast.md): reports the outcome of a single async action.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `UploadProgressItem[]` | `[]` | The files in the transfer, in order, with their state and progress. |
| `operation` | `'upload' \| 'move' \| 'delete'` | `'upload'` | What the transfer does; picks the header wording and the glyph. |
| `title` | `string` | `''` | Overrides the header text. Empty builds it from the operation and the counts. |
| `floating` | `boolean` | `true` | Fixes the card to the inline-end bottom corner of the viewport; false renders it in the flow. |
| `cancelable` | `boolean` | `true` | Shows Cancel on running and waiting files and Cancel all in the footer. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `cancel` | `(event: MouseEvent, id?: string)` | Cancel on one file (its `id`) or Cancel all (no `id`). The parent stops the transfer. |
| `retry` | `(event: MouseEvent, id?: string)` | Try again on one failed file (its `id`) or Try failed again (no `id`). |
| `close` | `(event: MouseEvent)` | Close was pressed; offered only once every file has finished. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `actions` | — | Buttons for the finished transfer beside Close (for example `Open folder`). Shown when done. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` (resolves to `true`) | `update:open` | Shows the file list; `false` hides it and keeps the header and overall bar. While it is unbound the card starts open. |

## States

- Root `data-status`: `running` (some file pending or running, or no file yet: an empty `items` list is a transfer that has not started, never a finished one) | `success` (all finished, none failed, at least one succeeded) | `canceled` (all finished and every file canceled: a neutral mark and the header `Canceled`, never a success) | `error` (all finished, at least one error).
- The overall percentage is the average over every file: a succeeded or canceled file counts as 100, a running or failed one as its last `progress` (0 when unknown), so a failure never moves the bar forward.
- Root `data-floating` when floating; `data-state="open|closed"` for the file list.
- Floating, the card moves to the opposite block edge, on the same side, when keyboard focus lands on a control under it, and comes back once nothing is under its own place (`yieldToFocus`, shared with `Toast`). It stays where it is for a mouse or touch, while focus is inside it, and behind an open dialog. When neither block edge clears the control, it moves to the opposite inline side; when there is no room there either (a phone), the page scrolls the control clear.
- Row `data-status`: `pending` | `running` | `success` | `error` | `canceled`.

## Accessibility

- The card is a `section` named by the catalog (`File transfers`), a region landmark that screen-reader users can jump to.
- Each change of the header text is spoken through the page announcer (`useAnnouncer`), so each file finishing and the final outcome are announced; percentages are not announced.
- The overall bar is a `progressbar` named by the header text; each row bar is named `<file> progress`.
- Keyboard map: Tab reaches the collapse toggle (`aria-expanded`, `aria-controls` the list) and Close once finished, then each row's Cancel or Try again, then Cancel all or Try failed again and the `actions` buttons. After Close the card unmounts in the parent; the parent returns focus to the control that started the transfer. When the focused button goes away because its file or the transfer changed (Cancel, Try again, Cancel all, Try failed again), focus moves to the button that replaced it in the row, else to the collapse toggle.
- Focus not obscured (WCAG 2.4.11, and 2.4.12): the floating card never stays over the control that has keyboard focus; it moves without taking focus.
- State is never colour alone: rows carry a status word (`Waiting`, `Done`, `Canceled`) or the error text (`Failed` when `error` is empty; `error` shows only while the row's status is `error`), and an `OutcomeIcon` in the header when finished.

## Right-to-left

- Icons: the chevron of the collapse toggle points up or down and is not mirrored; status glyphs are not mirrored.
- Keyboard: Tab order follows the reading order.
- User data: file names render in `<bdi>`.

## Responsive

- Container queries: none. Floating, the card is `--container-xs` wide and capped to the viewport minus the gutters; below 640 px it spans the viewport width minus the gutters.
- Narrow: names truncate with an ellipsis and keep the full name in `title`; the list scrolls inside a capped height.
- Touch: buttons are `IconButton` and `Button` small (32 px).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `uploadProgress.label` | File transfers | — |
| `uploadProgress.uploading` | `Uploading {done} of {count} file(s)` (plural) | `title` |
| `uploadProgress.moving` | `Moving {done} of {count} file(s)` (plural) | `title` |
| `uploadProgress.deleting` | `Deleting {done} of {count} file(s)` (plural) | `title` |
| `uploadProgress.uploaded` | `{count} file(s) uploaded` (plural) | `title` |
| `uploadProgress.moved` | `{count} file(s) moved` (plural) | `title` |
| `uploadProgress.deleted` | `{count} file(s) deleted` (plural) | `title` |
| `uploadProgress.failed` | `{count} failed` (plural) | — |
| `uploadProgress.itemFailed` | Failed | — |
| `uploadProgress.queued` | Waiting | — |
| `uploadProgress.done` | Done | — |
| `uploadProgress.canceled` | Canceled | — |
| `uploadProgress.cancelAll` | Cancel all | — |
| `uploadProgress.cancelItem` | Cancel {name} | — |
| `uploadProgress.retryItem` | Try {name} again | — |
| `uploadProgress.retryFailed` | Try failed again | — |
| `uploadProgress.close` | Close | — |
| `uploadProgress.expand` | Show files | — |
| `uploadProgress.collapse` | Hide files | — |
| `uploadProgress.itemProgress` | {name} progress | — |
| `uploadProgress.outcomeWithFailures` | {outcome}, {failures} | — |

- Formatting: sizes with `formatFileSize`, percentages with `formatNumber` (`style: 'percent'`), plural rules with `Intl.PluralRules`, all from `useLocale`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Types

#### Default

An upload into a bucket, the default `operation`. Use it while files transfer: the header counts finished files over one overall bar, each file has its size, state and bar, and Cancel stops one file or, in the footer, all of them. Start upload replays the transfer. By default the panel floats at the bottom end of the screen; these examples set `floating` to `false` to draw it in the page.

File: `examples/upload-progress/default.vue`

#### Move

`operation="move"` for files moving between folders: the header says Moving and the glyph is a pair of arrows.

File: `examples/upload-progress/move.vue`

#### Delete

`operation="delete"` for files being deleted: the header says Deleting and the glyph is a trash can.

File: `examples/upload-progress/delete.vue`

### States

#### Finished

Use it once every file has finished and one failed: the header states the outcome beside a danger mark, the failed row says why and offers Try again, Try failed again retries them all, and the `actions` slot adds Open folder beside Close.

File: `examples/upload-progress/finished.vue`

#### Collapsed

`v-model:open` set to `false` hides the file list so only the header and the overall bar show. Use it to keep a long transfer out of the way; the toggle opens the list again.

File: `examples/upload-progress/collapsed.vue`
