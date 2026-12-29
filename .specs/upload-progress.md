---
name: upload-progress
category: feedback
structure: monolithic
status: implemented
spec_version: 10
template: 2
checksum: deacead2cec5826dc8d9b38bf081bc7fd06b93daf9f36c0add556d690b757644
created: 2026-11-11
last_updated: 2026-12-29
---

# UploadProgress — Component Spec

## Purpose

Use UploadProgress for a floating card that tracks a background transfer while the person keeps working; the files picked in a form field are a FileTokenGroup, and one measurable task in place is a Progress.

A card that follows a file transfer to its end while the person keeps working: uploading files into a bucket, moving objects between folders or deleting them. Its header says what is happening and how far it got (`Uploading 2 of 5 files`) over one overall bar; below it each file has its own bar, its state and a Cancel or Try again button. When every file has finished the header turns into the outcome (`5 files uploaded`, or `4 files uploaded, 1 failed` with Try failed again) and the card can be closed. It floats at the inline-end bottom corner by default, so it survives route changes in the console shell.

## When to use

- A bucket upload that keeps running after the upload dialog closes.
- A move or delete of many objects that takes more than a second or two.
- Any batch of file transfers where the person should be able to cancel one file, or retry the ones that failed.

## When NOT to use

- The files picked in a form before it is submitted: use `file-token-group`.
- A single action with no per-file parts (a deploy, a build): use the async-submit toast (`toast` with Edit and Redeploy).
- Progress of a page load or a determinate step inside a form: use `progress`.

## Related

- `file-token-group`: the files picked for upload, before the transfer starts.
- `progress`: the bar used for the overall and per-file progress.
- `toast`: reports the outcome of a single async action.

## Best practices

- Keep the card until the person closes it when anything failed; close it yourself a few seconds after a clean finish if you like.
- Send `error` as the reason (`Connection lost`, `Larger than 300 MB`), not a status code; without it the row reads `Failed`.
- Update `progress` no more than a few times a second; the bars animate between values.
- Report the outcome with a toast only when the card is not in view (for example, after the person collapsed it and left the page).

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

## Props

| Prop         | Type                             | Default    | Required | JSDoc                                                                                         |
| ------------ | -------------------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------- |
| `items`      | `UploadProgressItem[]`           | `[]`       | false    | The files in the transfer, in order, with their state and progress.                           |
| `operation`  | `'upload' \| 'move' \| 'delete'` | `'upload'` | false    | What the transfer does; picks the header wording and the glyph.                               |
| `title`      | `string`                         | `''`       | false    | Overrides the header text. Empty builds it from the operation and the counts.                 |
| `floating`   | `boolean`                        | `true`     | false    | Fixes the card to the inline-end bottom corner of the viewport; false renders it in the flow. |
| `cancelable` | `boolean`                        | `true`     | false    | Shows Cancel on running and waiting files and Cancel all in the footer.                       |

Types: `UploadProgressStatus = 'pending' | 'running' | 'success' | 'error' | 'canceled'`; `UploadProgressItem = { id: string; name: string; size?: number; progress?: number; status: UploadProgressStatus; error?: string }`. `progress` is 0–100; a value outside that range is clamped to it, and a running file without it shows an indeterminate bar.

## v-model

| Model          | Type      | Default                          | Emits         | Notes                                                                                                                 |
| -------------- | --------- | -------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` (resolves to `true`) | `update:open` | Shows the file list; `false` hides it and keeps the header and overall bar. While it is unbound the card starts open. |

## Events

| Event    | Payload                            | Notes                                                                                 |
| -------- | ---------------------------------- | ------------------------------------------------------------------------------------- |
| `cancel` | `(event: MouseEvent, id?: string)` | Cancel on one file (its `id`) or Cancel all (no `id`). The parent stops the transfer. |
| `retry`  | `(event: MouseEvent, id?: string)` | Try again on one failed file (its `id`) or Try failed again (no `id`).                |
| `close`  | `(event: MouseEvent)`              | Close was pressed; offered only once every file has finished.                         |

## Slots

| Slot      | Scope | Notes                                                                                        |
| --------- | ----- | -------------------------------------------------------------------------------------------- |
| `actions` | —     | Buttons for the finished transfer beside Close (for example `Open folder`). Shown when done. |

## States

- Root `data-status`: `running` (some file pending or running, or no file yet: an empty `items` list is a transfer that has not started, never a finished one) | `success` (all finished, none failed, at least one succeeded) | `canceled` (all finished and every file canceled: a neutral mark and the header `Canceled`, never a success) | `error` (all finished, at least one error).
- The overall percentage is the average over every file: a succeeded or canceled file counts as 100, a running or failed one as its last `progress` (0 when unknown), so a failure never moves the bar forward.
- Root `data-floating` when floating; `data-state="open|closed"` for the file list.
- Floating, the card moves to the opposite block edge, on the same side, when keyboard focus lands on a control under it, and comes back once nothing is under its own place (`yieldToFocus`, shared with `Toast`). It stays where it is for a mouse or touch, while focus is inside it, and behind an open dialog. When neither block edge clears the control, it moves to the opposite inline side; when there is no room there either (a phone), the page scrolls the control clear. Test: `src/test/floating-yields-to-focus.test.ts`.
- Row `data-status`: `pending` | `running` | `success` | `error` | `canceled`.

## Motion & Animations

| Trigger        | Animation / Transition                                                                                                       | Token                  | Reduced-motion fallback      |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------------------- |
| card appears   | `animate-fade-in` (in place; the consumer that unmounts the card owns its exit, with a Vue `<Transition>` that fades it out) | `fade-in`              | `motion-reduce:animate-none` |
| card makes way for the focused control, and comes back | `transition-transform` (`translate` to the opposite block edge) | `duration-moderate-02` · `ease-productive-entrance` | `motion-reduce:transition-none` |
| progress moves | inherited from `progress` (`transition-all`)                                                                                 | duration `moderate-02` | inherited                    |
| finished mark  | `OutcomeIcon` `animated`                                                                                                     | as in `outcome-icon`   | static under reduced motion  |

## Tokens

| Region      | Token                                                                                                             |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| card        | `var(--bg-surface-raised)`, border `var(--border-default)`, radius `var(--shape-card)`, shadow `var(--shadow-sm)` |
| header text | `var(--text-default)`; counts and sizes `var(--text-muted)`                                                       |
| row error   | text `var(--text-danger)`, icon `var(--danger-mark)`                                                              |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- The card is a `section` named by the catalog (`File transfers`), a region landmark that screen-reader users can jump to.
- Each change of the header text is spoken through the page announcer (`useAnnouncer`), so each file finishing and the final outcome are announced; percentages are not announced.
- The overall bar is a `progressbar` named by the header text; each row bar is named `<file> progress`.
- Keyboard map: Tab reaches the collapse toggle (`aria-expanded`, `aria-controls` the list) and Close once finished, then each row's Cancel or Try again, then Cancel all or Try failed again and the `actions` buttons. After Close the card unmounts in the parent; the parent returns focus to the control that started the transfer. When the focused button goes away because its file or the transfer changed (Cancel, Try again, Cancel all, Try failed again), focus moves to the button that replaced it in the row, else to the collapse toggle.
- Focus not obscured (WCAG 2.4.11, and 2.4.12): the floating card never stays over the control that has keyboard focus; it moves without taking focus.
- State is never colour alone: rows carry a status word (`Waiting`, `Done`, `Canceled`) or the error text (`Failed` when `error` is empty; `error` shows only while the row's status is `error`), and an `OutcomeIcon` in the header when finished.
- Contrast: text ≥ 4.5:1 on `--bg-surface-raised` in both themes.

## Internationalization

| Key                                  | English source                                 | Override prop |
| ------------------------------------ | ---------------------------------------------- | ------------- |
| `uploadProgress.label`               | File transfers                                 | —             |
| `uploadProgress.uploading`           | `Uploading {done} of {count} file(s)` (plural) | `title`       |
| `uploadProgress.moving`              | `Moving {done} of {count} file(s)` (plural)    | `title`       |
| `uploadProgress.deleting`            | `Deleting {done} of {count} file(s)` (plural)  | `title`       |
| `uploadProgress.uploaded`            | `{count} file(s) uploaded` (plural)            | `title`       |
| `uploadProgress.moved`               | `{count} file(s) moved` (plural)               | `title`       |
| `uploadProgress.deleted`             | `{count} file(s) deleted` (plural)             | `title`       |
| `uploadProgress.failed`              | `{count} failed` (plural)                      | —             |
| `uploadProgress.itemFailed`          | Failed                                         | —             |
| `uploadProgress.queued`              | Waiting                                        | —             |
| `uploadProgress.done`                | Done                                           | —             |
| `uploadProgress.canceled`            | Canceled                                       | —             |
| `uploadProgress.cancelAll`           | Cancel all                                     | —             |
| `uploadProgress.cancelItem`          | Cancel {name}                                  | —             |
| `uploadProgress.retryItem`           | Try {name} again                               | —             |
| `uploadProgress.retryFailed`         | Try failed again                               | —             |
| `uploadProgress.close`               | Close                                          | —             |
| `uploadProgress.expand`              | Show files                                     | —             |
| `uploadProgress.collapse`            | Hide files                                     | —             |
| `uploadProgress.itemProgress`        | {name} progress                                | —             |
| `uploadProgress.outcomeWithFailures` | {outcome}, {failures}                          | —             |

- Formatting: sizes with `formatFileSize`, percentages with `formatNumber` (`style: 'percent'`), plural rules with `Intl.PluralRules`, all from `useLocale`.

## Right-to-left

- Layout: logical utilities only; the floating card anchors at `end-*`, so it sits at the bottom left under rtl.
- Icons: the chevron of the collapse toggle points up or down and is not mirrored; status glyphs are not mirrored.
- Keyboard: Tab order follows the reading order.
- User data: file names render in `<bdi>`.

## Responsive

- Container queries: none. Floating, the card is `--container-xs` wide and capped to the viewport minus the gutters; below 640 px it spans the viewport width minus the gutters.
- Narrow: names truncate with an ellipsis and keep the full name in `title`; the list scrolls inside a capped height.
- Touch: buttons are `IconButton` and `Button` small (32 px).
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: see `.size-limit.json` entry `upload-progress`.
- Runtime budget: `upload-progress-1k` in `perf-budgets.json` (mount 1k rows, then one progress tick on every row), measured by `src/test/performance.test.ts`.
- Heavy parts: the file list. Above 300 files it mounts in chunks of 100 rows (`use-lazy-chunks`): the first chunk renders, the rest are height-estimated placeholders that mount as they scroll into view.

## Examples

- Default: an upload in progress: one done, one running, one waiting.
- Move: justified: a move operation rendered in the flow (`floating=false`), collapsed.
- Delete: `operation="delete"` for files being deleted: the header says Deleting and the glyph is a trash can.
- Finished: justified: the failed outcome with Try failed again and an `actions` slot button.
- Collapsed: `v-model:open` set to `false` hides the file list so only the header and the overall bar show.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
