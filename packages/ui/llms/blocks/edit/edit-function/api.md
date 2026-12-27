# EditFunction API (`edit/edit-function`)

> The sections of [EditFunction](../edit-function.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page tabs — `PageTabs`, `Tabs` (required)

A full-bleed `PageTabs` with Code and Settings as `Tabs.Trigger`s. Each tab keeps its state when the user switches away, so unsaved code survives a visit to Settings. When the app already draws the function's tabs (its page owns `PageTabs`, each tab a route that sets `v-model:tab`), pass `:page-tabs="false"`: the body renders alone, without the bar and its hidden `h1`, so the page never shows two tab bars.

### B. Editor toolbar — `ToggleGroup`, `Button` (required)

A thin bar above the editor with a `ToggleGroup` labeled Editor document that switches between the Source and Arguments documents (Source, not Code, so it never repeats the Code tab above it), and a muted line describing the active one, e.g. the runtime for Source. In TestRun a secondary medium Run test `Button` with a play icon sits at the inline end; it shows its loading state while the run is in flight and reopens the Test run pane if the user collapsed it.

### C. Code document — `CodeEditor`, `FieldError` (required)

A `CodeEditor` with `fill` and `pad-line-numbers` takes the pane: zero-padded line numbers (01, 02…), Tab indents, and Escape then Tab leaves it. It passes `:loader="loadMonaco"`, the loader from the `code-editor` spec: it sets `MonacoEnvironment.getWorker` with the editor, JSON and TypeScript workers (`monaco-editor/editor/editor.worker?worker` and `monaco-editor/languages/features/<json|typescript>/<name>.worker?worker`) and returns `import('monaco-editor')`, so Monaco is code-split, themed from the tokens and has its language services; the plain editor stays the server and no-JavaScript fallback. In TypeScript the loader returns `Promise<CodeEditorMonacoModule>` (exported by `@aziontech/ui/code-editor`) and casts the imported module to it, because `CodeEditorMonacoModule` does not yet accept the module type of monaco-editor 0.57; the `?worker` imports type-check through the Vite client types that create-vue's `env.d.ts` references. The app installs `monaco-editor` (0.56 or later). An empty document on Save shows an invalid `FieldError` under the editor, cleared on the next keystroke.

### D. Test run — `ResizableRoot`, `ResizablePane` (optional)

Variant TestRun only: it renders the block and fills its `editor-actions` and `code-panel` slots, adding `ResizableHandle`, `StatusIndicator`, `CopyButton`, `KeyValueList`, `Trace`, `LogViewer` and `LogViewerContent` to the page.

In TestRun the Code document becomes a vertical `ResizableRoot`: the editor is the flexible pane, and the Test run pane under it has a `basis`, a minimum and a maximum height and collapses past its minimum, so the editor can take the whole height back. The pane scrolls on its own and reads top to bottom like `detail/detail-invocations`. Below `md` the split is dropped: the handle hides, the editor keeps 60% of the screen height and the pane takes its full content height, so the editor and the whole result read in one scroll instead of a pane the user must find a scroll in:

1. The heading Test run, a `StatusIndicator` (Completed, or Running with its loading dot), the run ID in code type with a `CopyButton`.
2. The request that triggered the run and one line on its outcome (the status code and what happened).
3. A four-column `KeyValueList` of Started, Duration, Data center and Memory, in skeletons while the run is in flight.
4. Trace: one sentence on how to read it, then the `Trace` waterfall bound with `v-model:selected-key`, so the selected span's details (service, start, duration, share, attributes) open under it. While running, a status line says the trace appears when the run finishes.
5. Logs: a `LogViewer` with `LogViewerContent` on the same clock as the trace, `copyable`, and its loading state while running.

### E. Arguments document — `CodeEditor`, `FieldError` (required)

The Arguments document is one `CodeEditor` filling the pane (`language="json"`, `path="args.json"`, `fill`, `pad-line-numbers`, the same `loadMonaco`), named "Default arguments, as JSON" and described by its error, holding `service.defaultArgs` as formatted JSON: the API's `default_args` object, `{}` for none. The muted toolbar line reads "The arguments every instance starts with, as a JSON object." Save parses it: text that is not a JSON object (invalid JSON, an array, a number) shows an invalid `FieldError` under the editor, "Enter a JSON object, such as { "quality": 80 }, or {} for none.", switches to the Arguments document and moves focus there; the error clears on the next keystroke. An empty document saves as `{}`. There is no field builder: the argument shape is the code's contract, not a schema the console invents.

### F. Settings tab — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `RadioGroup`, `Switch`, `FieldError` (required)

The form column with four `SettingsGroup`s: General (Name, required on Save), Runtime (a read-only `Input` with a lock glyph, because it cannot change after creation), Execution environment (On request or At the gateway as `RadioGroup` choice cards (`variant="card"`)) and Status (Active as a `Switch`). See `skills/azion-ui-form`.

### G. Save bar — `SaveBar`, `Button`, `Alert` (required)

A `SaveBar` slides up on the first change to code, arguments or settings, with an outlined Discard and a primary Save, both medium. If Save finds Name empty, it switches to the Settings tab and moves focus to Name; an empty Code document takes focus on the Code tab. Save emits `submit` with the values and the page sets `saving`. While the save runs, Save shows its loading state, Discard and the Settings fields are disabled, and both editors turn read-only; when `saving` ends with no `saveError`, a success toast says "image-optimizer saved." (unless `notify` is false, for a page that raises its own) and the bar leaves. A failed save (`saveError` set) keeps the bar and every change, and puts a small danger `Alert` with the message in its leading region ("Not saved. You are offline; check your connection and save again."); Save retries, and Discard emits `discard` so the page clears the error. The dirty state comes from `useLeaveGuard` (`@aziontech/ui/use-leave-guard`): it registers the editor with the app-wide route guard the app installs once with `installLeaveGuard(router)`, so any route change (the breadcrumb, the rail, a back button, an in-app link, which `ConsoleLayout` already sends through the router) first opens the `Unsaved changes` `ConfirmDialog` (Keep editing or Discard changes), and it asks the browser to confirm a reload or a tab close. The block intercepts no link itself. After a successful save the page that navigates away wraps it in `leaveWithoutAsking`.

The `save-bar` slot replaces the bar, e.g. with a version lifecycle bar (Save draft, Save and build, Deploy) when the function is versioned. It receives `dirty`, `saving`, `error`, `save` (validates and emits `submit`, as Save does) and `discard` (restores the saved service and emits `discard`); left empty, the unsaved-changes bar above renders.

### H. Load states — `Skeleton`, `Alert`, `EmptyState` (required)

While the service loads (`loading`), the `PageTabs` stay so the page keeps its frame, and the open tab is held by skeletons shaped like what is coming: on Code, the toolbar's document switch and a column of code lines with a line-number gutter; on Settings, two settings groups in the form column. Each skeleton is a `role="status"` region named "Loading the source code" or "Loading the settings" with `aria-busy`. No `CodeEditor` mounts (Monaco loads only once there is code to show), no save bar can rise, and the sample never shows.

A failed load (`error`) fails by status, read with `resourceErrorKind` from `@aziontech/ui/utils/resource-error`, in the form column instead of the tab:

- **No access** (401, 403): a small bordered `EmptyState` with a lock glyph, "You can't edit this function", and who to ask. No Try again: trying again changes nothing.
- **Gone** (404, 410): the same `EmptyState` with a search glyph, "This function no longer exists", and where to open it again.
- **Anything else** (a message, or another status): a danger `Alert` titled "Could not load the function" with the message (or a default line) and Try again, which emits `retry`.

The page's one `h1` is visually hidden at the top of the page body, above the tabs: the tabs head the page and the layout's breadcrumb already shows the name. It reads the service name, and "Function" while the service loads or failed, so the heading never names the sample or a blank.

### I. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the saved service and the request states through props and emits the save; it fetches nothing. `FunctionEditorService`, `FunctionEditorValues`, `FunctionEditorSaveBarSlot` and `FunctionEditorProps` are exported from `edit-function.vue`, and `sample.ts` holds the service and the test run the variants pass. With `service` left out and nothing loading or failed, the page shows the not-found empty state, never a sample. The editor keeps its own draft; Discard returns to the props. The page file is the wiring: `parts/` holds its regions (`function-arguments.vue`, the JSON arguments editor, `function-settings-tab.vue`, `function-save-bar.vue`, and the TestRun pane `function-test-run-pane.vue`), `parts/function-load-state.vue` the load skeletons and failures, `composables/use-function-test-run.ts` the TestRun pane state and the Run test shortcut (it reads `running` from the app and calls `onRun`; it runs no test and no timer, so the app sets `running` and `saving` from its own requests). The pane takes the last run as `run` (`FunctionTestRun`: `id`, `request`, `result`, `details`, `spans`, `lines`) and says no test has run yet when it is left out; set the composable's `selectedSpan` to open the trace on a span, `lib/function-copy.ts` every string, and `lib/function-editor.ts` the Monaco loader, the tab and document lists and the arguments parser. `azion-ui add` copies them all.

| Prop | Type | What it does |
| --- | --- | --- |
| `service` | `FunctionEditorService` | The saved name, execution environment, status, code and `defaultArgs` (the API's `default_args` object); left out while nothing loads, the not-found state. |
| `defaultDraft` | `Partial<FunctionEditorService>` | Unsaved edits the editor opens with, so the save bar is up. |
| `v-model:tab` | `'code' \| 'settings'` | The active tab, `code` by default; pass `tab` alone to open on a tab. |
| `v-model:document` | `'code' \| 'arguments'` | The document of the Code tab, `code` by default; pass `document` alone to open on one. |
| `loading` | `boolean` | The service is loading: skeletons hold the open tab, and no editor or save bar mounts. |
| `error` | `string \| ResourceError` | Why the service failed to load; fails by status (no access, gone, or an `Alert` with Try again). |
| `saving` | `boolean` | The save is in flight; when it ends with no `saveError` the editor takes the draft as saved and toasts. |
| `saveError` | `string` | Why the save failed, shown in the danger `Alert` of the save bar. |
| `notify` | `boolean` | Raises the saved toast, `true` by default; pass `false` when the page raises its own. |
| `pageTabs` | `boolean` | Draws the tab bar and hidden `h1`, `true` by default; `false` renders the body alone in the app's tabs. |
| `labels` | `Partial<FunctionCopy>` | Copy that replaces the English defaults of `lib/function-copy.ts`, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save, once Name and Code are filled and the arguments are a JSON object; `values.defaultArgs` is parsed. |
| `discard` | `(event)` | Discard; the draft is already back to the saved props. |
| `retry` | `(event)` | Try again in the load failure alert. |
| `editor-ready` | `(editor)` | The Code document's Monaco editor mounted; add commands to it, such as Run on ⌘ Enter. |

| Slot | What it holds |
| --- | --- |
| `editor-actions` | Actions at the end of the editor toolbar, such as Run test. |
| `code-panel` | A `ResizableHandle` and a `ResizablePane` under the Code document, such as the Test run pane; the editor becomes the first pane. |
| `save-bar` | Replaces the save bar, e.g. with a version lifecycle bar. Slot props: `dirty`, `saving`, `error`, `save`, `discard`. |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import { useFunction, useSaveFunction } from '@/api'
  import EditFunction from './edit-function.vue'

  const { service, pending: loading, error: loadError, refresh } = useFunction()
  const { run, pending, error, reset } = useSaveFunction()
</script>

<template>
  <EditFunction
    :service="service"
    :loading="loading"
    :error="loadError"
    :saving="pending"
    :save-error="error ? 'Not saved. Check your connection and save again.' : ''"
    @retry="refresh"
    @submit="(_event, values) => run(values)"
    @discard="reset"
  />
</template>
```

Then delete `sample.ts` and every import of it.
