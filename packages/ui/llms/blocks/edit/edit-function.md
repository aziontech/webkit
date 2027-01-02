# EditFunction (`edit/edit-function`)

> The page that edits a function: its source code, its default arguments as JSON and its settings, with one save bar for all three. Use it when a resource is mainly a document edited as text. For a resource made only of settings use edit/edit-resource; for conditions and actions without code use edit/edit-rule-builder.

- Surface: app
- Source: `blocks/edit/edit-function/edit-function.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-function")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyText](../../components/copy-text.md), [EmptyState](../../components/empty-state.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), `LogViewerContent`, [LogViewer](../../components/log-viewer.md), [PageTabs](../../components/page-tabs.md), [RadioGroup](../../components/radio-group.md), `ResizableHandle`, `ResizablePane`, `ResizableRoot`, [SaveBar](../../components/save-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tabs](../../components/tabs.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Trace](../../components/trace.md), `use-enter-from`, `use-leave-guard`, `use-shortcuts`, `utils/resource-error`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-form`

## Asked as

code editor; code editor page; function code editor; editor page; code and arguments editor; split editor; monaco editor; editor de código; página do editor; editar código; function editor; function detail; function arguments; function settings; editor de função; argumentos da função; detalhe da função; test run; function test; run trace; span waterfall; invocation trace; testar função; execução de teste; rastreamento da execução; function code page; edit function code; function arguments page; default arguments json

The editing page of a service whose behavior lives in source code. The user writes and saves the code, sets the default arguments every instance of the service starts with (a JSON object, the API's `default_args`), and adjusts the service's settings. The editor fills the page so the code has room, and one save bar commits code, arguments and settings together. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the Services breadcrumb, the ⌘K palette and the `main`. The editor pins its own panes, so its root carries `data-layout-fill`: the layout's `main` stops scrolling and the root fills it (`h-dvh` only sizes a standalone preview).

## When to use

- Use the edit-function block for the code and arguments page of a function; the editor itself is the CodeEditor component.
- A resource is mainly a document the user edits as text: function code, a schema, a configuration file.
- The document comes with a JSON companion the code reads, such as the default arguments of a function.
- The same resource also has a few settings, shown on a second tab of the same page.
- The user tests the code before saving it and needs to read where the run spent its time and what it printed (variant TestRun).

## When not to use

- A resource made only of settings: use `edit/edit-resource`.
- Ordered conditions and actions the user composes without code: use `edit/edit-rule-builder`.
- Free key and value pairs such as environment variables: use `edit/edit-variables`.
- Running queries and reading results: use `view/view-query-editor`.

## Building blocks

- A. Page tabs — `PageTabs`, `Tabs` (required)
- B. Editor toolbar — `ToggleGroup`, `Button` (required)
- C. Code document — `CodeEditor`, `FieldError` (required)
- D. Test run — `ResizableRoot`, `ResizablePane` (optional)
- E. Arguments document — `CodeEditor`, `FieldError` (required)
- F. Settings tab — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `RadioGroup`, `Switch`, `FieldError` (required)
- G. Save bar — `SaveBar`, `Button`, `Alert` (required)
- H. Load states — `Skeleton`, `Alert`, `EmptyState` (required)
- I. Shortcut keycap — `Kbd` (optional)

What each part takes: [edit-function/api.md](edit-function/api.md#building-blocks).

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
| `logsHref` | `string` | The Events page filtered to this function; shows View logs in the … menu that ends the tabs line. With neither this nor `metricsHref`, no menu. |
| `metricsHref` | `string` | The Metrics page of Functions filtered to this function; adds View metrics after View logs. Left out, the item is hidden. |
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

## Do

- Let the editor fill the pane; the page scrolls inside the editor, not around it.
- Mark the page root with `data-layout-fill`.
- Keep the default arguments as the JSON object the API stores; check it on Save, not on every keystroke.
- Lock fields that cannot change after creation, with a lock glyph and a description that says so.
- Use one save bar for both tabs, and take the user to the tab that holds the error.
- Show a test run under the code it ran, on the same page: the trace and the logs on one clock, the summary first.
- Select the span the user most likely wants (the slowest or the failed one) when the run finishes.

## Don't

- Don't put the code editor inside a card, a drawer or a modal.
- Don't add a page heading above the tabs; the layout's breadcrumb names the service.
- Don't size the page with `calc(100dvh - …)`; it overflows under a notification.
- Don't save from inside the Arguments document; Save lives in the bar.
- Don't build a schema or field builder around the arguments; the code reads a plain object.
- Don't intercept link clicks in the page; the app-wide leave guard asks on every route change.
- Don't open a test run in a dialog or a new page; it covers the code the user is about to fix.
- Don't save as a side effect of Run test; a test runs the code in the editor, saved or not.
- Don't report a test run with a toast; the result lives in the pane, where the user is looking.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/function-copy.ts`; pass `labels` with any key (`{ tabSettings: 'Configurações' }`) to replace it.
- **Tabs and documents:** single nouns, e.g. the tabs "Code" and "Settings", the documents "Source" and "Arguments"; a document never repeats its tab's name.
- **Buttons:** verb first, three words or fewer, e.g. "Discard", "Save".
- **Errors:** short and specific, e.g. "This field is required.", "Enter a JSON object, such as { "quality": 80 }, or {} for none."
- **Save bar:** "You have unsaved changes."
- **Load failures:** the title states the fact ("You can't edit this function", "This function no longer exists", "Could not load the function"); the description says what to do.
- **Test run:** status as one word ("Completed", "Running", "Failed"); the outcome as the status code and what happened, e.g. "200, served from the transform and written to cache."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Both editors have an `aria-label` that names the document, e.g. "Source code", "Default arguments, as JSON"; the arguments error is linked to its editor as an invalid `FieldError`.
- Every icon-only control has an `aria-label` that matches its `Tooltip`; decorative icons carry `aria-hidden="true"`.
- The save bar's motion respects reduced motion.
- In TestRun the vertical split is labeled "Code and test run", its panes "Source code" and "Test run", and the handle "Resize the test run". The pane is a `section` named by its Test run heading, with Trace and Logs as `h3`s.
- The trace is a `treegrid` with one tab stop (see `Trace`); the running state is announced by a `status` line.
- `⌘ S` (`Ctrl S` off Apple) saves while the `SaveBar` shows unsaved changes, the same as Save, and stops the browser's own save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.
- In the Test run variant, `⌘ Enter` (`Ctrl Enter` off Apple) runs the test from anywhere on the Code tab, the source editor included, where a bare `Enter` stays a new line. Run test carries `aria-keyshortcuts` and a `Kbd` keycap. With `ConfigProvider` `keyboardShortcuts` off, the editor's binding is gated by a Monaco context key, so `⌘ Enter` there does the editor's own action (insert a line below) instead of nothing.

## States

- Code: the default, `tab` `code`: the Code tab with the Code document filling the editor pane.
- Arguments: `document` `arguments`: the Arguments document of image-optimizer, its `defaultArgs` as a JSON object in the editor.
- NoArguments: a `service` with `defaultArgs` `{}`: the Arguments document of a service whose instances start with no arguments.
- TestRun: the Code document with a finished test run of image-optimizer under it, the origin fetch selected in the trace; Run test shows the running state.
- Settings: `tab` `settings`: the Settings tab with General, Runtime, Execution environment and Status; editing raises the save bar.
- Loading: `loading`: the service is loading; skeleton toolbar and code lines hold the Code tab (two skeleton settings groups on Settings), the `h1` reads Function, and no editor or save bar mounts.
- LoadError: `error`: the service failed to load; a danger `Alert` with the message and Try again holds the open tab.
- Forbidden: `error` with status 403: the no-access `EmptyState` holds the open tab.
- NotFound: `error` with status 404, or no `service` once nothing loads: the gone `EmptyState` holds the open tab.
- Saving: `saving` with a `defaultDraft`: a change to the Code document is being saved; Save shows its loading state, Discard and the Settings fields are disabled and the editors are read-only.

## Related

- `shell/shell-console`: the `ConsoleLayout` this page body renders in.
- `edit/edit-resource`: the settings form and save bar pattern the Settings tab follows.
- `view/view-query-editor`: an editor page that runs queries and shows results.
- `view/view-events-explorer`: the events explorer, where the logs of every run land.
- `Trace`: the span waterfall of the test run.
- `detail/detail-version`: reading a deployed version of the code.
- `ResizableRoot`: the split between the code and the Test run pane; see `skills/azion-ui-layout`.

## Variants

- `Code` — primary (the files below)
- `Arguments` — Use to open on the default arguments of the function, edited as a JSON object.
- `NoArguments` — Use for a function with no arguments: the editor holds `{}`.
- `Settings` — Use to open on the Settings tab: name, runtime, execution environment and status.
- `TestRun` — Use when the code can be tested before it is saved: a pane under the editor with the trace and the logs.
- `Saving` — Use while the save runs: pass `saving`.
- `Loading` — Use while the function loads: pass `loading`.
- `LoadError` — Use when the function did not load: pass `error`, and Try again emits `retry`.
- `Forbidden` — Use when the API answers 401 or 403: pass that `error`.
- `NotFound` — Use when the API answers 404 or 410, or there is no `service` to show.

Each variant is the same screen in another state: `get_block("edit/edit-function", { variant })`, or the file under `blocks/edit/edit-function/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add edit/edit-function`, or read every file on [edit-function/code.md](edit-function/code.md).

- `blocks/edit/edit-function/edit-function.vue` (`Code`)
- `blocks/edit/edit-function/sample.ts`
- `blocks/edit/edit-function/lib/function-editor.ts`
- `blocks/edit/edit-function/lib/function-copy.ts`
- `blocks/edit/edit-function/composables/use-function-test-run.ts`
- `blocks/edit/edit-function/parts/function-arguments.vue`
- `blocks/edit/edit-function/parts/function-save-bar.vue`
- `blocks/edit/edit-function/parts/function-settings-tab.vue`
- `blocks/edit/edit-function/parts/function-test-run-pane.vue`
- `blocks/edit/edit-function/parts/function-leave-dialog.vue`
- `blocks/edit/edit-function/parts/function-load-state.vue`
