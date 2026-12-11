# EditFunction (`edit/edit-function`)

> The code editor page, a page body for ConsoleLayout (the layout's breadcrumb names the service): the Code and Settings tabs, an editor toolbar whose ToggleGroup switches between the Code document and the Arguments document, and under it either one editor filling the pane or the Arguments split, a Resizable with the collapsible schema editor on the left and the form fields on the right. Both editors are a `CodeEditor` filling its pane with zero-padded line numbers and the Monaco loader from the code-editor spec. On Settings the tab holds the General, Runtime, Execution environment and Status sections, with the unsaved-changes bar: Save shows its loading state while Discard and the fields wait, a saved change raises a success toast, and a failed save keeps the bar with a danger `Alert`. Fields reorder with Move up and Move down buttons. Its page-level parts are `PageTabs`, `SettingsGroup`, `SettingsRow` and `SaveBar`.

- Surface: app
- Source: `blocks/edit/edit-function/edit-function.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-function")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), [EmptyState](../../components/empty-state.md), `FieldError`, [IconButton](../../components/icon-button.md), [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), [Link](../../components/link.md), `LogViewerContent`, [LogViewer](../../components/log-viewer.md), [PageTabs](../../components/page-tabs.md), [RadioGroup](../../components/radio-group.md), `ResizableHandle`, `ResizablePane`, `ResizableRoot`, [SaveBar](../../components/save-bar.md), [Select](../../components/select.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [Skeleton](../../components/skeleton.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Textarea](../../components/textarea.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), [Trace](../../components/trace.md), `use-announcer`, `use-shortcuts`, `use-unsaved-changes`, `utils/leave-link`
- Skills: `azion-ui-layout`, `azion-ui-navigation`, `azion-ui-form`

## Asked as

code editor; code editor page; function code editor; editor page; code and arguments editor; split editor; monaco editor; editor de código; página do editor; editar código; function editor; function detail; function arguments; json schema arguments; function settings; editor de função; argumentos da função; detalhe da função; test run; function test; run trace; span waterfall; invocation trace; testar função; execução de teste; rastreamento da execução; function code page; edit function code; function arguments page

The editing page of a service whose behavior lives in source code. The user writes and saves the code, defines the argument form each instance of the service asks for (its fields, types and defaults), and adjusts the service's settings. The editor fills the page so the code has room, and one save bar commits code, arguments and settings together. It is a page body for `ConsoleLayout`: the app renders it in the layout's default slot, and the layout owns the rail, the header with the Services breadcrumb, the ⌘K palette and the `main`. The editor pins its own panes, so its root carries `data-layout-fill`: the layout's `main` stops scrolling and the root fills it (`h-dvh` only sizes a standalone preview).

## When to use

- Use the edit-function block for the code and arguments page of a function; the editor itself is the CodeEditor component.
- A resource is mainly a document the user edits as text: function code, a schema, a configuration file.
- The document comes with a structured companion (an argument form) that is easier to edit as fields than as JSON, and the user wants both views side by side.
- The same resource also has a few settings, shown on a second tab of the same page.
- The user tests the code before saving it and needs to read where the run spent its time and what it printed (variant TestRun).

## When not to use

- A resource made only of settings: use `edit/edit-resource`.
- Ordered conditions and actions the user composes without code: use `edit/edit-rule-builder`.
- Free key and value pairs such as environment variables: use `edit/edit-variables`.
- Running queries and reading results: use `view/view-query-editor`.

## Building blocks

### A. Page tabs — `PageTabs`, `Tabs` (required)

A full-bleed `PageTabs` with Code and Settings as `Tabs.Trigger`s. Each tab keeps its state when the user switches away, so unsaved code survives a visit to Settings.

### B. Editor toolbar — `ToggleGroup`, `Button` (required)

A thin bar above the editor with a `ToggleGroup` labeled Editor document that switches between the Source and Arguments documents (Source, not Code, so it never repeats the Code tab above it), and a muted line describing the active one, e.g. the runtime for Source. In TestRun a secondary medium Run test `Button` with a play icon sits at the inline end; it shows its loading state while the run is in flight and reopens the Test run pane if the user collapsed it.

### C. Code document — `CodeEditor`, `FieldError` (required)

A `CodeEditor` with `fill` and `pad-line-numbers` takes the pane: zero-padded line numbers (01, 02…), Tab indents, and Escape then Tab leaves it. It passes `:loader="loadMonaco"`, the loader from the `code-editor` spec: it sets `MonacoEnvironment.getWorker` with the editor, JSON and TypeScript workers (`monaco-editor/editor/editor.worker?worker` and `monaco-editor/languages/features/<json|typescript>/<name>.worker?worker`) and returns `import('monaco-editor')`, so Monaco is code-split, themed from the tokens and has its language services; the plain editor stays the server and no-JavaScript fallback. In TypeScript the loader returns `Promise<CodeEditorMonacoModule>` (exported by `@aziontech/ui/code-editor`) and casts the imported module to it, because `CodeEditorMonacoModule` does not yet accept the module type of monaco-editor 0.57; the `?worker` imports type-check through the Vite client types that create-vue's `env.d.ts` references. The app installs `monaco-editor` (0.56 or later). An empty document on Save shows an invalid `FieldError` under the editor, cleared on the next keystroke.

### D. Test run — `ResizableRoot`, `ResizablePane`, `ResizableHandle` (optional)

Variant TestRun only: it renders the block and fills its `editor-actions` and `code-panel` slots, adding `StatusIndicator`, `CopyButton`, `KeyValueList`, `Trace`, `LogViewer` and `LogViewerContent` to the page.

In TestRun the Code document becomes a vertical `ResizableRoot`: the editor is the flexible pane, and the Test run pane under it has a `basis`, a minimum and a maximum height and collapses past its minimum, so the editor can take the whole height back. The pane scrolls on its own and reads top to bottom like the invocation page of the design sample. Below `md` the split is dropped: the handle hides, the editor keeps 60% of the screen height and the pane takes its full content height, so the editor and the whole result read in one scroll instead of a pane the user must find a scroll in:

1. The heading Test run, a `StatusIndicator` (Completed, or Running with its loading dot), the run ID in code type with a `CopyButton`.
2. The request that triggered the run and one line on its outcome (the status code and what happened).
3. A four-column `KeyValueList` of Started, Duration, Data center and Memory, in skeletons while the run is in flight.
4. Trace: one sentence on how to read it, then the `Trace` waterfall bound with `v-model:selected-key`, so the selected span's details (service, start, duration, share, attributes) open under it. While running, a status line says the trace appears when the run finishes.
5. Logs: a `LogViewer` with `LogViewerContent` on the same clock as the trace, `copyable`, and its loading state while running.

### E. Arguments split — `ResizableRoot`, `ResizablePane`, `ResizableHandle`, `CodeEditor`, `Button`, `ConfirmDialog` (required)

A count of fields and the outlined Add field and Remove form `Button`s sit above a `ResizableRoot`. Remove form asks first in a small `ConfirmDialog` (the field count, and that Discard brings them back until Save) before it empties the schema. The left `ResizablePane` holds the schema as JSON in a `CodeEditor` (`language="json"`, `fill`, `pad-line-numbers` and the same `loadMonaco`); it is `collapsible` with a minimum and maximum width. The `ResizableHandle` resizes it and collapses it past its minimum. The right pane holds the fields form; both panes describe the same argument form. A `ResizeObserver` on the split keeps the fields usable: while the split is narrower than 640 px (a phone) the `ResizableRoot` turns `vertical`, with the schema on top at 240 px and the fields below at full width; wider, the schema is capped at 45% of the split so the fields never drop under their minimum.

### F. No fields — `EmptyState`, `Button`, `Link` (optional)

When the form has no fields, the right pane shows an `EmptyState` with one sentence, an Add field `Button` and a `Link` to the arguments documentation.

### G. Field list — `Card`, `Item`, `Tag`, `Tooltip`, `IconButton` (required)

A flush `Card` with one small `Item` per field: a Move up and a Move down `IconButton` (transparent, small, disabled at the ends of the list), the field name and type, small `Tag`s for Required and Needs a name, and `IconButton`s to duplicate, remove and expand the field, each named by a `Tooltip`. Only the expanded field shows its settings. A move keeps focus on the button that moved the field (or its sibling once the field reaches an end) and is announced through the page announcer ("quality moved to position 1 of 2.").

### H. Field settings — `SettingsRow`, `Input`, `Select`, `Switch`, `Textarea`, `FieldError` (required)

Inside an expanded field, `SettingsRow`s for Name, Type, Label, Description, Required and Default, then the rows that follow the type: minimum and maximum length and a pattern for text, minimum and maximum for numbers, Choices as a `Textarea` with one value per line, List of for lists. A name error shows as `FieldError` once the field was touched. Field rows set `stackable`, so in a narrow pane the control moves under its copy at full width.

### I. Settings tab — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `RadioGroup`, `Switch`, `FieldError` (required)

The form column with four `SettingsGroup`s: General (Name, required on Save), Runtime (a read-only `Input` with a lock glyph, because it cannot change after creation), Execution environment (On request or At the gateway as `RadioGroup` choice cards (`variant="card"`)) and Status (Active as a `Switch`). See `skills/azion-ui-form`.

### J. Save bar — `SaveBar`, `Button`, `Alert` (required)

A `SaveBar` slides up on the first change to code, arguments or settings, with an outlined Discard and a primary Save, both medium. If Save finds Name empty, it switches to the Settings tab and moves focus to Name; an empty Code document takes focus on the Code tab. Save emits `submit` with the values and the page sets `saving`. While the save runs, Save shows its loading state, Discard, the field list and the Settings fields are disabled, and both editors turn read-only; when `saving` ends with no `saveError`, a success toast says "image-optimizer saved." and the bar leaves. A failed save (`saveError` set) keeps the bar and every change, and puts a small danger `Alert` with the message in its leading region ("Not saved. You are offline; check your connection and save again."); Save retries, and Discard emits `discard` so the page clears the error. The dirty state comes from `useUnsavedChanges`, which also asks the browser to confirm a reload or a tab close while code, arguments or settings hold unsaved edits. With unsaved edits, a click on any link on the page that leaves it in the same tab (the breadcrumb, the sidebar, a back button; `leavingLink` from `@aziontech/ui/utils/leave-link` skips new-tab, download and in-page links) first opens the guard's `Unsaved changes` `ConfirmDialog` (Keep editing or Discard changes), as `account/account-team-permissions` does in Edit team; nothing typed is lost silently.

### K. Load states — `Skeleton`, `Alert` (required)

While the service loads (`loading`), the `PageTabs` stay so the page keeps its frame, and the open tab is held by skeletons shaped like what is coming: on Code, the toolbar's document switch and a column of code lines with a line-number gutter; on Settings, two settings groups in the form column. Each skeleton is a `role="status"` region named "Loading the source code" or "Loading the settings" with `aria-busy`. No `CodeEditor` mounts (Monaco loads only once there is code to show), no save bar can rise, and the sample never shows. A failed load (`error`) puts a danger `Alert` with the message and Retry (`retry`) in the form column instead.

The page's one `h1` is visually hidden at the top of the page body, above the tabs: the tabs head the page and the layout's breadcrumb already shows the name. It reads the service name, and "Function" while the service loads or failed, so the heading never names the sample or a blank.

### L. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the saved service and the request state through props and emits the save; it fetches nothing. `FunctionEditorService`, `FunctionEditorField`, `FunctionEditorValues` and `FunctionEditorProps` are exported from `edit-function.vue`, and `sample.ts` holds the sample service and fields the block renders when `service` or `fields` is left out. The editor keeps its own draft; Discard returns to the props. The page file is the wiring: `parts/` holds its regions (`function-arguments.vue` with `function-field-item.vue` and `function-field-settings.vue`, `function-settings-tab.vue`, `function-save-bar.vue`, and the TestRun pane `function-test-run-pane.vue`), `composables/use-function-fields.ts` the field list behavior (names, expand, add, duplicate, remove, move), `composables/use-function-test-run.ts` the TestRun pane state and the Run test shortcut (it reads `running` from the app and calls `onRun`; it runs no test and no timer, so the app sets `running` and `saving` from its own requests), and `lib/function-editor.ts` the Monaco loader, the option lists and the field helpers. `azion-ui add` copies them all.

| Prop               | Type                             | What it does                                                                                            |
| ------------------ | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `service`          | `FunctionEditorService`          | The saved name, execution environment, status, code and argument schema (JSON text).                    |
| `fields`           | `FunctionEditorField[]`          | The saved argument fields, in order. Pass `[]` for a service with no form.                              |
| `defaultDraft`     | `Partial<FunctionEditorService>` | Unsaved edits the editor opens with, so the save bar is up.                                             |
| `v-model:tab`      | `'code' \| 'settings'`           | The active tab, `code` by default; pass `tab` alone to open on a tab.                                   |
| `v-model:document` | `'code' \| 'arguments'`          | The document of the Code tab, `code` by default; pass `document` alone to open on one.                  |
| `defaultOpenKeys`  | `string[]`                       | Ids of the fields that open expanded.                                                                   |
| `loading`          | `boolean`                        | The service is loading: skeletons hold the open tab, and no editor or save bar mounts.                  |
| `error`            | `string`                         | Why the service failed to load, shown in a danger `Alert` with Retry in place of the tab.               |
| `saving`           | `boolean`                        | The save is in flight; when it ends with no `saveError` the editor takes the draft as saved and toasts. |
| `saveError`        | `string`                         | Why the save failed, shown in the danger `Alert` of the save bar.                                       |

| Event          | Payload           | When                                                                                   |
| -------------- | ----------------- | -------------------------------------------------------------------------------------- |
| `submit`       | `(event, values)` | Save, once Name and Code are filled; `values` holds the fields too.                    |
| `discard`      | `(event)`         | Discard; the draft is already back to the saved props.                                 |
| `retry`        | `(event)`         | Retry in the load error alert.                                                         |
| `editor-ready` | `(editor)`        | The Code document's Monaco editor mounted; add commands to it, such as Run on ⌘ Enter. |

| Slot             | What it holds                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `editor-actions` | Actions at the end of the editor toolbar, such as Run test.                                                                      |
| `code-panel`     | A `ResizableHandle` and a `ResizablePane` under the Code document, such as the Test run pane; the editor becomes the first pane. |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import EditFunction from './edit-function.vue'

  const { service, fields, pending: loading, error: loadError, refresh } = useFunction()
  const { run, pending, error, reset } = useSaveFunction()
</script>

<template>
  <EditFunction
    :service="service"
    :fields="fields"
    :loading="loading"
    :error="loadError ? `Couldn't load the function. Check your connection and retry.` : ''"
    :saving="pending"
    :save-error="error ? 'Not saved. Check your connection and save again.' : ''"
    @retry="refresh"
    @submit="(event, values) => run(values)"
    @discard="reset"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Let the editor fill the pane; the page scrolls inside the editor, not around it.
- Mark the page root with `data-layout-fill`.
- Show the schema JSON and the fields form side by side, so the user can check one against the other.
- Keep collapsed fields as one-line summaries with their tags, and open settings only for the field being edited.
- Lock fields that cannot change after creation, with a lock glyph and a description that says so.
- Use one save bar for both tabs, and take the user to the tab that holds the error.
- Show a test run under the code it ran, on the same page: the trace and the logs on one clock, the summary first.
- Select the span the user most likely wants (the slowest or the failed one) when the run finishes.

## Don't

- Don't put the code editor inside a card, a drawer or a modal.
- Don't add a page heading above the tabs; the layout's breadcrumb names the service.
- Don't size the page with `calc(100dvh - …)`; it overflows under a notification.
- Don't save from inside the Arguments pane or a field; Save lives in the bar.
- Don't flag a new field's name before the user has touched it.
- Don't let the schema pane squeeze the fields pane below a usable width; collapse it instead.
- Don't open a test run in a dialog or a new page; it covers the code the user is about to fix.
- Don't save as a side effect of Run test; a test runs the code in the editor, saved or not.
- Don't report a test run with a toast; the result lives in the pane, where the user is looking.

## Copy

- **Translate or reword through `labels`:** every string lives in `lib/function-copy.ts`; pass `labels` with any key (`{ addField: 'Adicionar campo' }`) to replace it.
- **Tabs and documents:** single nouns, e.g. the tabs "Code" and "Settings", the documents "Source" and "Arguments"; a document never repeats its tab's name.
- **Field count:** a number and the noun, e.g. "1 field", "2 fields".
- **Buttons:** verb first, three words or fewer, e.g. "Add field", "Remove form", "Discard", "Save".
- **Empty state:** title states the fact, e.g. "This form has no fields"; description says what to do, e.g. "Add the first argument the service reads."
- **Errors:** short and specific, e.g. "This field is required.", "Another field already uses this name."
- **Save bar:** "You have unsaved changes."
- **Test run:** status as one word ("Completed", "Running", "Failed"); the outcome as the status code and what happened, e.g. "200, served from the transform and written to cache."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- Both editors have an `aria-label` that names the document, e.g. "Source code", "Argument form schema, as JSON".
- The split is labeled "Argument form", its panes "Schema" and "Fields", and the handle "Resize the schema".
- Each field has native Move up and Move down buttons named with the field ("Move quality up"); moves are announced through the page announcer (`useAnnouncer`).
- The expand button sets `aria-expanded` and `aria-controls` and names the field it opens.
- Every icon-only control has an `aria-label` that matches its `Tooltip`; decorative icons carry `aria-hidden="true"`.
- The save bar's motion respects reduced motion.
- In TestRun the vertical split is labeled "Code and test run", its panes "Source code" and "Test run", and the handle "Resize the test run". The pane is a `section` named by its Test run heading, with Trace and Logs as `h3`s.
- The trace is a `treegrid` with one tab stop (see `Trace`); the running state is announced by a `status` line.
- `⌘ S` (`Ctrl S` off Apple) saves while the `SaveBar` shows unsaved changes, the same as Save, and stops the browser's own save; with no changes it does nothing. Save carries `aria-keyshortcuts` and a `Kbd` keycap.
- In the Test run variant, `⌘ Enter` (`Ctrl Enter` off Apple) runs the test from anywhere on the Code tab, the source editor included, where a bare `Enter` stays a new line. Run test carries `aria-keyshortcuts` and a `Kbd` keycap. With `ConfigProvider` `keyboardShortcuts` off, the editor's binding is gated by a Monaco context key, so `⌘ Enter` there does the editor's own action (insert a line below) instead of nothing.

## States

- Code: the default, `tab` `code`: the Code tab with the Code document filling the editor pane.
- Arguments: `document` `arguments` with `defaultOpenKeys`: the Arguments document of image-optimizer, the schema on the left and two fields on the right, one expanded.
- NoArguments: a `service` with an empty schema and `fields` `[]`: the Arguments document of a service with no form, the empty schema and the no fields empty state.
- TestRun: the Code document with a finished test run of image-optimizer under it, the origin fetch selected in the trace; Run test shows the running state.
- Settings: `tab` `settings`: the Settings tab with General, Runtime, Execution environment and Status; editing raises the save bar.
- Loading: `loading`: the service is loading; skeleton toolbar and code lines hold the Code tab (two skeleton settings groups on Settings), the `h1` reads Function, and no editor or save bar mounts.
- LoadError: `error`: the service failed to load; a danger `Alert` with the message and Retry holds the open tab.
- Saving: `saving` with a `defaultDraft`: a change to the Code document is being saved; Save shows its loading state, Discard and the fields are disabled and the editors are read-only.

## Related

- `shell/shell-console` — the `ConsoleLayout` this page body renders in.
- `edit/edit-resource` — the settings form and save bar pattern the Settings tab follows.
- `view/view-query-editor` — an editor page that runs queries and shows results.
- `view/view-events-explorer` — the events explorer, where the logs of every run land.
- `Trace` — the span waterfall of the test run.
- `detail/detail-version` — reading a deployed version of the code.
- `ResizableRoot` — the split between schema and fields; see `skills/azion-ui-layout`.

## Variants

- `Code` — primary (the files below)
- `Arguments` — The Arguments document of image-optimizer: its form schema in the left pane and its two fields on the right, defaultFormat expanded into its settings and Choices and quality collapsed. The handle resizes the editor and collapses it past its minimum.
- `NoArguments` — The Arguments document of auth-handler, a service with no form: the empty schema on the left and the This form has no fields empty state on the right.
- `Settings` — The Settings tab of image-optimizer: the General, Runtime, Execution environment and Status sections in the form column, the runtime locked; editing anything raises the unsaved-changes bar.
- `TestRun` — The Code document after a test run of image-optimizer: Run test in the editor toolbar, and under the editor a resizable Test run pane with the run status and ID, the request and its outcome, the run details, the `Trace` waterfall with the origin fetch selected, and the run logs in a `LogViewer`. Run test again shows the running state until the run finishes.
- `Saving` — The Code document of image-optimizer while a change is being saved: the save bar stays up, Save shows its loading state, Discard and the fields are disabled and the editors are read-only until the request ends.
- `Loading` — The service is loading: the Code and Settings tabs stay, and skeletons shaped like what is coming hold the open tab (the document switch and a column of code lines with a line-number gutter on Code, two settings groups on Settings) in a named, busy status region. No editor or save bar mounts, the visually hidden h1 reads Function, and the sample never shows.
- `LoadError` — The service failed to load: a danger Alert with the message and Retry, which emits retry, holds the open tab in the form column, under the tabs.

Each variant is the same screen in another state: `get_block("edit/edit-function", { variant })`, or the file under `blocks/edit/edit-function/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add edit/edit-function`.

- `blocks/edit/edit-function/edit-function.vue` (`Code`)
- `blocks/edit/edit-function/sample.ts`
- `blocks/edit/edit-function/lib/function-editor.ts`
- `blocks/edit/edit-function/lib/function-copy.ts`
- `blocks/edit/edit-function/composables/use-function-fields.ts`
- `blocks/edit/edit-function/composables/use-function-test-run.ts`
- `blocks/edit/edit-function/parts/function-arguments.vue`
- `blocks/edit/edit-function/parts/function-field-item.vue`
- `blocks/edit/edit-function/parts/function-field-settings.vue`
- `blocks/edit/edit-function/parts/function-save-bar.vue`
- `blocks/edit/edit-function/parts/function-settings-tab.vue`
- `blocks/edit/edit-function/parts/function-test-run-pane.vue`
- `blocks/edit/edit-function/parts/function-leave-dialog.vue`
- `blocks/edit/edit-function/parts/function-load-state.vue`
