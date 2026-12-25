# Log Viewer examples

> Every example of [Log Viewer](../log-viewer.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

A deploy or request log to read and search: `LogViewer.Header` over `LogViewer.Content`. Search filters the lines and highlights the matches in the body; with no `levels` set, the header offers the `warn` toggle alone, with its count, while the log has a warning.

File: `examples/log-viewer/default.vue`

## States

### Loading

While the log loads: `loading` makes `LogViewer.Content` replace the log body with a centered spinner and the `loadingLabel` text, in the same box as Empty and Error.

File: `examples/log-viewer/loading.vue`

### Empty

A log with no lines yet shows the package empty state ("No log lines yet.").

File: `examples/log-viewer/empty.vue`

### No match

A search that matches nothing shows "No line matches …" with a Clear search action, instead of the empty state.

File: `examples/log-viewer/no-match.vue`

### Error

A log that failed to load shows a danger state with the message in place of the lines, never the empty state, in the same box as Loading and Empty. Try again shows because the page listens to `retry`; here it loads the lines.

File: `examples/log-viewer/error.vue`

### Disabled

A log that stays readable while its controls are off: `disabled` locks the search, the level toggles and the copy control.

File: `examples/log-viewer/disabled.vue`

## Layout

### Borderless

A log inside a surface that already frames it, such as an accordion panel, a drawer or a card: `:bordered="false"` drops the shell’s own outline and corner radius so it sits flush. Internal dividers (the header and footer edges) stay. Left on, the two frames would nest and read as a box inside a box.

File: `examples/log-viewer/borderless.vue`

### With footer

A log that ends with a summary and an action: `LogViewer.Footer` closes the shell below the scrolling body.

File: `examples/log-viewer/with-footer.vue`

## Behavior

### Levels

A log whose lines carry a level, such as a function’s test run: each line has a `level` and its run offset in `time`, and `levels` on the root puts one toggle per level in the header with the count of lines at that level. Pressing a toggle filters the log to that level (`v-model:level`); pressing it again shows every level. The line count and the toggles share one size and font, and on a phone the strip scrolls sideways instead of wrapping; `warn` and `error` rows are tinted and keep the level in text.

File: `examples/log-viewer/levels.vue`

## Compositions

### Step logs

A deploy log split into its steps, the way GitHub Actions, Vercel and Netlify show a run. Still `LogViewer`, not a separate component: `LogViewer.Steps` makes each step a collapsible row with its status, title and time, and holds its description and its own log inside (Phased), or shows every line in one log (Complete). The `header` slot holds the title, the outcome and the time; `open-step` opens Build. For a wizard’s progress use `Stepper`, for request spans use `Trace`.

File: `examples/log-viewer/step-logs.vue`

### Step logs running

The same step logs mid-run: done steps, the running step with its spinner and shimmering description, and pending steps waiting to start. `progress` draws the flush bar valued by the share of steps done, and `:view-switch="false"` keeps the Phased / Complete switch out until the run settles.

File: `examples/log-viewer/step-logs-running.vue`

### Step logs error

The same step logs after a failure: the failed step opens on its own with the reason in danger text, and the step after it is skipped. `#step-meta` adds a Skipped mark inside the skipped step, and `#step-empty` says why it never ran.

File: `examples/log-viewer/step-logs-error.vue`
