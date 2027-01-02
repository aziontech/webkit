# Log Viewer API

> The sections of [Log Viewer](../log-viewer.md) this page holds in full: the API of each part.

LogViewer ships its sub-components attached to the root (`LogViewer.Header`, `LogViewer.Content`, `LogViewer.Footer`, `LogViewer.Steps`, via `index.ts`) and individually importable (each from its own `@aziontech/ui/log-viewer-*` entry); every sub-component reads the root's shared state through the injected context, so the consumer wires nothing. `./log-viewer` exports `useLogViewerContext` (it throws outside `LogViewer`) and the `LogViewerContext` type, so an app can write its own context-aware part. The root carries `data-slot="log-viewer"`.

## LogViewer.Content

Import: `import LogViewerContent from '@aziontech/ui/log-viewer-content'`

Scrollable log body with per-`type` line rendering (from the `sm` breakpoint every line wraps inside its panel, the parts of `folder` and `framework-version` lines included; below it the body scrolls sideways), search highlighting, `ScrollArea`'s `fade` on the log body (the edges that still have lines beyond them fade out), and, when no `LogViewer.Header` is composed, the copy-to-clipboard control (a `CopyButton` pinned top-right in a column of its own beside the log body, so no line runs under it, shown when `copyable` is set; while it shows, `data-copyable` keeps the body at least as tall as the button and its two insets, so a one-line log never pushes the button onto the frame's bottom rule). Its loading, failed, empty and no-match states are the shared part `ListState` (`size="medium"`, test id `log-viewer-content__state`), which takes the place of the log body: `loading` shows its loading row with the `loadingLabel` text; `error` shows its failed state (Could not load the logs, the message under it) with a Try again button that emits `retry`, shown while the page listens to it; an empty log shows its empty state ("No log lines yet.", `az az-align-left`); a search or a level filter that leaves no line shows its no-match state (no adornment): "No line matches “query”" with a secondary small Clear search button for a search (it moves focus to the header's search field, or to the log body when no header has one), "No log lines match the current filters." for a level filter. Slot: `empty` (replaces the empty state of an empty log, not the no-match state).

## LogViewer.Footer

Import: `import LogViewerFooter from '@aziontech/ui/log-viewer-footer'`

Optional footer region for actions (download, follow live, pagination). Slot: `default`.

## LogViewer.Steps

Import: `import LogViewerSteps from '@aziontech/ui/log-viewer-steps'`

A run with known steps, standalone (it renders its own `LogViewer` per step and needs no parent `LogViewer`). An optional toolbar row (`__toolbar`, shown when the `header` slot is filled or `viewSwitch` is on) holds the `header` slot at the start and, with `viewSwitch`, a `ToggleGroup` (`__view-switch`, named `Log view`) switching **Phased** and **Complete** at the end. Phased renders an `Accordion` (`type="single"`, collapsible) with one item per step (`__step`, `data-status`): the trigger shows the status glyph (success: a success check; error: a danger cross; skipped: a muted minus; running: a `Spinner`; pending: a dashed circle), the status in words for assistive technology (`sr-only`), the title and the duration, all on one line, and nothing else, so a closed step is never cut (a long title wraps); the panel opens with the summary row (`__step-summary`, left out when it has nothing to show): the description in full (danger text on error, a shimmer while running) and the `step-meta` slot beside it, then a borderless `LogViewer` + `LogViewer.Content` over the step's lines, loading with `Waiting to start…` while the step is pending, and the `step-empty` slot in place of the empty state (a skipped step defaults to `Never ran.`). Complete renders every step's lines as one borderless `LogViewer` (`__complete`; line ids are prefixed with the step id). With `progress`, a flush, small, flat `Progress` (`__progress`, named `Run progress`) sits on the bottom edge; its value is the share of steps that succeeded. Props: `steps?: LogViewerStep[]` (default `[]`), `copyable?: boolean` (default `true`, forwarded to each log), `viewSwitch?: boolean` (default `true`), `progress?: boolean` (default `false`). Models: `v-model:view` (`LogViewerStepsView` = `'phased' | 'complete'`, default `'phased'`), `v-model:open-step` (`string`, the id of the open step; unbound, the running step opens, else the one in error, else none). Slots: `header`, `step-meta({ step })`, `step-empty({ step })`. Test ids: `log-viewer-steps` (a consumer `data-testid` wins) and `__toolbar`, `__view-switch`, `__step`, `__step-summary`, `__complete`, `__progress` under it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `LogViewerStep[]` | `[]` | The steps of the run, in order, each with its own log lines. |
| `copyable` | `boolean` | `true` | Shows the copy control on each step's log and on the complete log. |
| `viewSwitch` | `boolean` | `true` | Shows the Phased or Complete switch at the end of the toolbar row. |
| `progress` | `boolean` | `false` | Shows a flush progress bar on the bottom edge, valued by the share of steps done. |
| `view` | `'phased' \| 'complete'` | `'phased'` | Two-way value (`v-model:view`). |
| `openStep` | `string \| undefined` | `undefined` | Two-way value (`v-model:openStep`). |

## LogViewer.Header

Import: `import LogViewerHeader from '@aziontech/ui/log-viewer-header'`

Default 48px toolbar: line count, the level filter and a search field. The level filter is one toggle per entry of `levels` (a dot in the level colour, the level name, its line count); with `levels` empty it offers the `warn` toggle alone while the log has a warning line, so the warnings shortcut is the same control, never a second one. The level the log is filtered to always has its toggle, even when the log has no line of it or `levels` leaves it out, so the filter can always be cleared; when such a toggle goes away on that press, focus moves to the search field. Every toggle is the same native button: 28 px tall (`h-7`, the height of the small search and copy controls) with a 44 px hit area on coarse pointers, `.text-label-sm`, the count in tabular numbers; the line count uses the same font. The line count and the toggles sit on one row that scrolls sideways (no visible scrollbar) when it does not fit, so a phone never wraps them into a second row. When `copyable` is set and the log is neither loading nor in error, the copy control (a `CopyButton`, `__copy` under the root test id) sits at the end of the `end` row, beside the search, so the log body keeps its full width on a phone. While `loading`, the line count gives way to a `Skeleton` (`__line-count-loading`) in a box one label line tall, so the toolbar keeps its height, the level filter is hidden and the search is disabled, so the toolbar never describes lines the reader cannot see. Slots: `start`, `end`, `search`.
