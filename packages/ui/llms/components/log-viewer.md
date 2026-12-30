---
title: "Log Viewer"
description: "Composition-based terminal log viewer for CI/deploy output."
import: "@aziontech/ui/log-viewer"
structure: composition
stability: ga
url: https://design.azion.run/components/log-viewer
md_url: https://design.azion.run/components/log-viewer.md
json_url: https://design.azion.run/components/log-viewer.json
---

# Log Viewer

> Composition-based terminal log viewer for CI/deploy output. **LogViewer** is the root shell and context provider; **`LogViewer.Header`**, **`LogViewer.Content`**, and **`LogViewer.Footer`** are composed as children so teams can reorder, omit, or replace the toolbar and footer without forking the log renderer. **`LogViewer.Steps`** shows a run with known steps (build, deploy, provisioning) as a pipeline: one collapsible step per phase, each with its own log, a Phased or Complete switch and an optional flush progress bar. Use LogViewer for build, deploy or runtime log lines, and LogViewer.Steps when the run has named steps; for code the person reads or copies use CodeBlock, and for code the person edits use CodeEditor.

- Import (dot notation): `import LogViewer from '@aziontech/ui/log-viewer'`
- Root only (tree-shakeable): `import LogViewerRoot from '@aziontech/ui/log-viewer-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [log-viewer.json](log-viewer.json)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import LogViewer from '@aziontech/ui/log-viewer'

  const lines = [
    {
      id: '1',
      time: '13:47:33',
      type: 'text',
      level: 'info',
      message: 'Deploy started successfully!'
    },
    { id: '2', time: '13:47:41', type: 'success', level: 'info', message: 'Build finished' },
    {
      id: '3',
      time: '13:47:42',
      type: 'text',
      level: 'warn',
      message: 'Bundle larger than recommended'
    }
  ]
  const search = ref('')
  const level = ref('')
</script>

<template>
  <LogViewer
    :lines="lines"
    :levels="['info', 'warn']"
    v-model:search="search"
    v-model:level="level"
  >
    <LogViewer.Header />
    <LogViewer.Content />
  </LogViewer>
</template>
```

`@aziontech/ui/log-viewer` is the compound (the root with `Header`, `Content`, `Footer` and `Steps` attached). For tree-shaking, import the root alone from `@aziontech/ui/log-viewer-root` and each part from `@aziontech/ui/log-viewer-header`, `log-viewer-content`, `log-viewer-footer` and `log-viewer-steps`.

```vue
<script setup>
  import LogViewer from '@aziontech/ui/log-viewer'

  const steps = [
    { id: 'build', title: 'Build', status: 'success', duration: '9s', lines: buildLines },
    { id: 'publish', title: 'Publish', status: 'running', lines: publishLines }
  ]
</script>

<template>
  <LogViewer.Steps
    :steps="steps"
    progress
  >
    <template #header>Deployment logs</template>
  </LogViewer.Steps>
</template>
```

## When to use

- Showing build, deploy or CI output as timestamped lines the reader can search, filter to warnings, and copy.
- A log shell whose toolbar and footer vary by screen: compose `LogViewerHeader`, `LogViewerContent` and `LogViewerFooter` in the order you need, or drop the ones you don't.
- A run log with levels (`debug`, `info`, `warn`, `error`), such as what a function printed during a test run: set `level` on each line and `levels` on the root, and the header filters by level with a count per level.
- A log that is still loading from the server: set `loading` to show the `ListState` loading row with `loading-label` in place of the body.
- A build or deploy run with known steps: `LogViewer.Steps` with one entry per step; every deploy-log block composes it instead of rebuilding the pipeline.

## When not to use

- Static, read-only code or configuration snippets: use `code-block`.
- An animated terminal session on a marketing page: use `cli-terminal-section`.
- Rows of structured records with columns, sorting or paging: use `table`.
- The steps of a form or setup the person moves through (no log under each step): use `stepper`.
- The timed spans of one request or invocation: use `trace`.
- In a docs Markdown page or the site's page JSON. LogViewer is app-only (rule `azion-ui-content-channels`): it views a live run log (search, level filter, follow), so it has no `DocMarkdown` tag and no page JSON entry. A docs page or the site shows sample output as a code fence or `CodeBlock`.

## Do

- Give every line a stable `id` and a `type` (`text`, `folder`, `framework-version`, `success`); the type drives the line's rendering. A warning is a `text` line with `level: 'warn'`; `level` drives the level toggles; the `warn` toggle is the warnings shortcut.
- For a run log, give each line a `level` and put the run offset (`120 ms`, `1.24 s`) in `time`; pass the levels the run can print as `levels` so every level is offered even when it has no line yet. Bind `v-model:level` when the app needs the chosen level.
- Bind `v-model:search` and `v-model:level` when the app needs the filter state; otherwise leave them unbound and the header manages them.
- Set `:bordered="false"` when the log sits inside a surface that already frames it (an accordion panel, a drawer).
- The copy control hides while `loading` or in error, and stays in place but disabled while `disabled` or when there is nothing to copy; listen to `@copy` for the copied text instead of reading the clipboard.
- Use the header's `start` / `end` / `search` slots and the footer's default slot to add actions, rather than rebuilding the toolbar.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `border` is now `bordered`.
- `showCopy` is now `copyable`.
- `warningsOnly` was removed: bind v-model:level and set it to 'warn' to show only warnings; a line with type: 'warning' becomes type: 'text' with level: 'warn'.
- On `LogViewer.Header`: Slot `#left` is now `#start`.
- On `LogViewer.Header`: Slot `#right` is now `#end`.

## Related

- [code-block](code-block.md): highlighted source code with a copy action, not a stream of typed log lines.
- [cli-terminal-section](cli-terminal-section.md): marketing band that plays a scripted terminal session.
- [stepper](stepper.md): the steps of a wizard the person moves through; `LogViewer.Steps` is the steps of a run that a machine moves through, each with its log.
- [trace](trace.md): the spans of one request on a time axis, not log lines.
- [list-state](list-state.md): the shared loading, failed, empty and no-match states LogViewer.Content renders in place of the log body.
- `create/create-deploy-success`: the post-deploy screen that embeds `log-viewer` for the build log.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `lines` | `LogViewerLine[]` | `[]` | Log entries; filtered in LogViewerContent by search and level. |
| `bordered` | `boolean` | `true` | Draw the outer card border and corner radius around the log shell. On by default; set `:bordered="false"` to render the shell flush inside a surface that already frames it (an accordion panel, a drawer). Internal dividers (header/footer edges) are unaffected. |
| `searchPlaceholder` | `string` | `''` | Placeholder for the default header search field. Empty uses the locale catalog (`Find in logs`). |
| `copyable` | `boolean` | `true` | Shows the copy-to-clipboard control: a CopyButton at the end of LogViewerHeader, or pinned top-right beside the log body when no header is composed. |
| `disabled` | `boolean` | `false` | Disables toolbar controls in LogViewerHeader. |
| `loading` | `boolean` | `false` | Replaces the LogViewerContent log body with the ListState loading row. |
| `loadingLabel` | `string` | `''` | Text of the ListState loading row while `loading`. Empty uses the locale catalog (`Loading…`). |
| `levels` | `LogViewerLineLevel[]` | `[]` | Levels the header offers as filter toggles, each with its line count; a level with no line is still offered. Empty offers only the `warn` toggle, while the log has a warning line. |
| `error` | `string` | `''` | Message of a load that failed, shown in a danger state in place of the log body, never as empty. Empty shows the log. |

Two-way values (`v-model:search`, `v-model:level`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, value: string)` | Fires after a successful copy; payload is the copied plain text. |
| `retry` | `(event: MouseEvent)` | The Try again action of the failed state was pressed. Listening to it shows the action. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Sub-components (LogViewerHeader, LogViewerContent, LogViewerFooter) composed in the desired order. |

### Parts

Props, events and slots of each part: [log-viewer/api.md](log-viewer/api.md).

- `LogViewer.Content`: `@aziontech/ui/log-viewer-content`
- `LogViewer.Footer`: `@aziontech/ui/log-viewer-footer`
- `LogViewer.Steps`: `@aziontech/ui/log-viewer-steps`
- `LogViewer.Header`: `@aziontech/ui/log-viewer-header`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:search` | `string` | `''` | `update:search` | Two-way search query; filters LogViewerContent and highlights matches. |
| `v-model:level` | `LogViewerLineLevel \| ''` | `''` | `update:level` | The level the log is filtered to; empty shows every level. A level toggle sets it and pressing the active one clears it. |

## States

- Visual states: `default`, `hover` (per log line), `focus-visible`, `disabled`, `loading`, `error`, `empty`
- `data-disabled` / `data-level` / `data-loading` / `data-error` / `data-bordered` on the LogViewer root
- `level` is the one severity axis: the level toggles read and write `level`; the warnings shortcut is the `warn` level toggle (it sets and clears `v-model:level`), offered alone when `levels` is empty and kept while it is pressed
- `error` state: LogViewerContent renders the ListState failed state with the message in place of the log body; copy is hidden
- Load states: loading, empty and a failed load keep one box. Each of the three bodies is at least `--log-viewer-state-height` tall (15 rem by default; `LogViewer.Steps` sets it to `0` on its step logs, so a pending or skipped step stays compact), and the header keeps its height while loading, so nothing moves when the lines land or fail; a loaded log keeps its own height. Loading, failed, empty and no match all render through `ListState`, which announces each change through `useAnnouncer`. `loading` draws its loading row with `loadingLabel`. Empty is its empty state (No log lines yet.). A failed load (`error`, `data-error`) is never shown as empty: its failed state (Could not load the logs, the `error` message under it) with a secondary small Try again button that emits `retry`, shown while the app listens to it, in the same shape and box as the empty one. Not enough data: one line is still a log, so there is no separate state. No match: a search with no result is the no-match state (No line matches “query”) with Clear search in its `no-match-actions`, and a level filter with no result says No log lines match the current filters.
- `empty` state: the ListState empty state
- `loading` state: LogViewerContent renders the ListState loading row + `loadingLabel` in place of the log body
- Log line `data-type` reflects `line.type` and `data-level` reflects `line.level`; `warn` rows take the warning tint, `error` rows the danger tint and danger text
- Level toggles carry `data-level` and `data-active` (the chosen level); every toggle shows the count of lines at its level in the whole log
- Long logs: above 300 visible lines `LogViewerContent` mounts lines in chunks of 100 as they scroll near view (unmounted chunks keep an estimated 24 px per line), so a 10,000-line log mounts within its runtime budget. Search, the level filter, the line count and copy work on every line, mounted or not.

## Accessibility

- LogViewerContent carries a visually hidden `role="log"` region (`aria-live="polite"`) that holds only the lines appended to `lines` since the last update (filtered by the current search and level). The scrolling log body is not a live region, so the lines already present at mount and the chunks that mount on scroll are never announced; replacing `lines` with a different log clears the region.
- The level filter is a `role="group"` named `Log levels`; each toggle is a button with `aria-pressed` named with its level and line count (`warn, 3 lines`), the level also in visible text, so the state is never colour only.
- The copy control (a CopyButton in LogViewerHeader, or in LogViewerContent when no header is composed) uses `aria-label="Copy logs"` at rest, switching to `"Copied logs"` after a successful copy. Without a header it sits at the top inline end of the content in a column of its own, so no line runs under it.
- The loading, failed, empty and no-match states are `ListState`, which announces each change through the page's one polite announcer (`useAnnouncer`); the spinner is `aria-hidden` and the `loadingLabel` text conveys status.
- LogViewer.Steps: each step is an `Accordion` item (a button with `aria-expanded`); the status glyph is `aria-hidden` and the status is in the trigger's text (`sr-only`), so it is never colour or shape only; the view switch is a named `ToggleGroup`; the progress bar is a `progressbar` named `Run progress`.

## Right-to-left

- Icons: none mirror.
- Isolation: the log body renders `dir="ltr"` (log output is code, so a line opens at its start and scrolls the same way in a right-to-left page); timestamps and level labels render `dir="ltr"`; each message and each step summary renders `dir="auto"`, so a line in another script keeps its own direction and an English summary keeps its start and number order.

## Responsive

- Container queries: none; the header stacks below `sm` and sits in one 48 px row from `sm`; the left group (line count, level toggles) stays on one row and scrolls sideways when it does not fit.
- Narrow: log lines stop wrapping and the body scrolls horizontally inside the ScrollArea; the page never does.
- Overscroll: the log body holds the axes it can scroll (`ScrollArea`), so it does not bounce at its edges.
- Touch: level toggles keep their 28 px look and get a 44 px hit area on `pointer: coarse`; line hover is decoration only.
- Reflow: no horizontal page scroll at 320 px; the log body scrolls in both axes inside its frame.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `logViewer.searchPlaceholder` | Find in logs | `searchPlaceholder` |
| `logViewer.search` | Search logs | — |
| `logViewer.loading` | Loading… | `loadingLabel` |
| `logViewer.lines` | {count} line / {count} lines (plural) | — |
| `logViewer.gzip` | gzip: | — |
| `logViewer.empty` | No log lines match the current filters. | — |
| `logViewer.noLines` | No log lines yet. | `empty` slot |
| `logViewer.noMatch` | No line matches “{query}”. | — |
| `logViewer.errorTitle` | Could not load the logs | — |
| `logViewer.clearSearch` | Clear search | — |
| `logViewer.copy` | Copy logs | — |
| `logViewer.copied` | Copied logs | — |
| `logViewer.levels` | Log levels | — |
| `logViewer.levelCount` | {level}, {count} line / {level}, {count} lines (plural) | — |
| `logViewer.stepsView` | Log view | — |
| `logViewer.stepsPhased` | Phased | — |
| `logViewer.stepsComplete` | Complete | — |
| `logViewer.stepsProgress` | Run progress | — |
| `logViewer.stepsWaiting` | Waiting to start… | — |
| `logViewer.stepsNeverRan` | Never ran. | `step-empty` slot |
| `logViewer.stepDone` | Done | — |
| `logViewer.stepFailed` | Failed | — |
| `logViewer.stepSkipped` | Skipped | — |
| `logViewer.stepRunning` | Running | — |
| `logViewer.stepPending` | Not started | — |

- Formatting: counts go through the plural rules of the active locale. Level names (`debug`, `info`, `warn`, `error`) are log tokens and stay untranslated, as they appear in the log itself.

## Examples

12 examples: Default, Loading, Empty, No match, Error, Disabled, Borderless, With footer, Levels, Step logs, Step logs running, Step logs error. Each one with its summary and code: [log-viewer/examples.md](log-viewer/examples.md).
