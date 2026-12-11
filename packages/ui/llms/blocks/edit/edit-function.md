# EditFunction (`edit/edit-function`)

> The code editor page, a page body for ConsoleLayout (the layout's breadcrumb names the service): the Code and Settings tabs, an editor toolbar whose ToggleGroup switches between the Source document and the Arguments document, each a `CodeEditor` filling the pane with zero-padded line numbers and the Monaco loader from the code-editor spec. Arguments holds the service's default arguments as a JSON object (the API's `default_args`); text that is not a JSON object shows a `FieldError` on Save. On Settings the tab holds the General, Runtime, Execution environment and Status sections. One unsaved-changes bar commits everything: Save shows its loading state while Discard and the fields wait, a saved change raises a success toast, and a failed save keeps the bar with a danger `Alert`; the `save-bar` slot swaps it for a version lifecycle bar. Unsaved edits register with the app-wide leave guard (`useLeaveGuard`), so a route change asks first. Its page-level parts are `PageTabs`, `SettingsGroup`, `SettingsRow` and `SaveBar`.

- Surface: app
- Source: `blocks/edit/edit-function/edit-function.vue` in `@aziontech/ui`
- MCP: `get_block("edit/edit-function")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CodeEditor](../../components/code-editor.md), [ConfirmDialog](../../components/confirm-dialog.md), [CopyButton](../../components/copy-button.md), `FieldError`, [Input](../../components/input.md), [Item](../../components/item.md), [Kbd](../../components/kbd.md), [KeyValueList](../../components/key-value-list.md), `LogViewerContent`, [LogViewer](../../components/log-viewer.md), [PageTabs](../../components/page-tabs.md), [RadioGroup](../../components/radio-group.md), `ResizableHandle`, `ResizablePane`, `ResizableRoot`, [SaveBar](../../components/save-bar.md), [SettingsGroup](../../components/settings-group.md), [SettingsRow](../../components/settings-row.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), [Tabs](../../components/tabs.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Trace](../../components/trace.md), `use-enter-from`, `use-leave-guard`, `use-shortcuts`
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

### A. Page tabs — `PageTabs`, `Tabs` (required)

A full-bleed `PageTabs` with Code and Settings as `Tabs.Trigger`s. Each tab keeps its state when the user switches away, so unsaved code survives a visit to Settings.

### B. Editor toolbar — `ToggleGroup`, `Button` (required)

A thin bar above the editor with a `ToggleGroup` labeled Editor document that switches between the Source and Arguments documents (Source, not Code, so it never repeats the Code tab above it), and a muted line describing the active one, e.g. the runtime for Source. In TestRun a secondary medium Run test `Button` with a play icon sits at the inline end; it shows its loading state while the run is in flight and reopens the Test run pane if the user collapsed it.

### C. Code document — `CodeEditor`, `FieldError` (required)

A `CodeEditor` with `fill` and `pad-line-numbers` takes the pane: zero-padded line numbers (01, 02…), Tab indents, and Escape then Tab leaves it. It passes `:loader="loadMonaco"`, the loader from the `code-editor` spec: it sets `MonacoEnvironment.getWorker` with the editor, JSON and TypeScript workers (`monaco-editor/editor/editor.worker?worker` and `monaco-editor/languages/features/<json|typescript>/<name>.worker?worker`) and returns `import('monaco-editor')`, so Monaco is code-split, themed from the tokens and has its language services; the plain editor stays the server and no-JavaScript fallback. In TypeScript the loader returns `Promise<CodeEditorMonacoModule>` (exported by `@aziontech/ui/code-editor`) and casts the imported module to it, because `CodeEditorMonacoModule` does not yet accept the module type of monaco-editor 0.57; the `?worker` imports type-check through the Vite client types that create-vue's `env.d.ts` references. The app installs `monaco-editor` (0.56 or later). An empty document on Save shows an invalid `FieldError` under the editor, cleared on the next keystroke.

### D. Test run — `ResizableRoot`, `ResizablePane` (optional)

Variant TestRun only: it renders the block and fills its `editor-actions` and `code-panel` slots, adding `StatusIndicator`, `CopyButton`, `KeyValueList`, `Trace`, `LogViewer` and `LogViewerContent` to the page.

In TestRun the Code document becomes a vertical `ResizableRoot`: the editor is the flexible pane, and the Test run pane under it has a `basis`, a minimum and a maximum height and collapses past its minimum, so the editor can take the whole height back. The pane scrolls on its own and reads top to bottom like the invocation page of the design sample. Below `md` the split is dropped: the handle hides, the editor keeps 60% of the screen height and the pane takes its full content height, so the editor and the whole result read in one scroll instead of a pane the user must find a scroll in:

1. The heading Test run, a `StatusIndicator` (Completed, or Running with its loading dot), the run ID in code type with a `CopyButton`.
2. The request that triggered the run and one line on its outcome (the status code and what happened).
3. A four-column `KeyValueList` of Started, Duration, Data center and Memory, in skeletons while the run is in flight.
4. Trace: one sentence on how to read it, then the `Trace` waterfall bound with `v-model:selected-key`, so the selected span's details (service, start, duration, share, attributes) open under it. While running, a status line says the trace appears when the run finishes.
5. Logs: a `LogViewer` with `LogViewerContent` on the same clock as the trace, `copyable`, and its loading state while running.

### E. Arguments document — `CodeEditor`, `FieldError` (required)

The Arguments document is one `CodeEditor` filling the pane (`language="json"`, `path="args.json"`, `fill`, `pad-line-numbers`, the same `loadMonaco`), named "Default arguments, as JSON", holding `service.defaultArgs` as formatted JSON: the API's `default_args` object, `{}` for none. The muted toolbar line reads "The arguments every instance starts with, as a JSON object." Save parses it: text that is not a JSON object (invalid JSON, an array, a number) shows an invalid `FieldError` under the editor, "Enter a JSON object, such as { "quality": 80 }, or {} for none.", switches to the Arguments document and moves focus there; the error clears on the next keystroke. An empty document saves as `{}`. There is no field builder: the argument shape is the code's contract, not a schema the console invents.

### F. Settings tab — `SettingsGroup`, `Card`, `Item`, `SettingsRow`, `Input`, `RadioGroup`, `Switch`, `FieldError` (required)

The form column with four `SettingsGroup`s: General (Name, required on Save), Runtime (a read-only `Input` with a lock glyph, because it cannot change after creation), Execution environment (On request or At the gateway as `RadioGroup` choice cards (`variant="card"`)) and Status (Active as a `Switch`). See `skills/azion-ui-form`.

### G. Save bar — `SaveBar`, `Button`, `Alert` (required)

A `SaveBar` slides up on the first change to code, arguments or settings, with an outlined Discard and a primary Save, both medium. If Save finds Name empty, it switches to the Settings tab and moves focus to Name; an empty Code document takes focus on the Code tab. Save emits `submit` with the values and the page sets `loading`. While the save runs, Save shows its loading state, Discard and the Settings fields are disabled, and both editors turn read-only; when `loading` ends with no `error`, a success toast says "image-optimizer saved." and the bar leaves. A failed save (`error` set) keeps the bar and every change, and puts a small danger `Alert` with the message in its leading region ("Not saved. You are offline; check your connection and save again."); Save retries, and Discard emits `discard` so the page clears the error. The dirty state comes from `useLeaveGuard` (`@aziontech/ui/use-leave-guard`): it registers the editor with the app-wide route guard the app installs once with `installLeaveGuard(router)`, so any route change (the breadcrumb, the rail, a back button, an in-app link, which `ConsoleLayout` already sends through the router) first opens the `Unsaved changes` `ConfirmDialog` (Keep editing or Discard changes), and it asks the browser to confirm a reload or a tab close. The block intercepts no link itself. After a successful save the page that navigates away wraps it in `leaveWithoutAsking`.

The `save-bar` slot replaces the bar, e.g. with a version lifecycle bar (Save draft, Save and build, Deploy) when the function is versioned. It receives `dirty`, `saving`, `error`, `save` (validates and emits `submit`, as Save does) and `discard` (restores the saved service and emits `discard`); left empty, the unsaved-changes bar above renders.

### H. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.

## Data

The block takes the saved service and the request state through props and emits the save; it fetches nothing. `FunctionEditorService`, `FunctionEditorValues`, `FunctionEditorSaveBarSlot` and `FunctionEditorProps` are exported from `edit-function.vue`, and `sample.ts` holds the sample service the block renders when `service` is left out. The editor keeps its own draft; Discard returns to the props. The page file is the wiring: `parts/` holds its regions (`function-arguments.vue`, the JSON arguments editor, `function-settings-tab.vue`, `function-save-bar.vue`, and the TestRun pane `function-test-run-pane.vue`), `composables/use-function-test-run.ts` the TestRun run and save simulation, and `lib/function-editor.ts` the Monaco loader, the tab and document lists and the arguments parser. `azion-ui add` copies them all.

| Prop               | Type                             | What it does                                                                                             |
| ------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `service`          | `FunctionEditorService`          | The saved name, execution environment, status, code and `defaultArgs` (the API's `default_args` object). |
| `defaultDraft`     | `Partial<FunctionEditorService>` | Unsaved edits the editor opens with, so the save bar is up.                                              |
| `v-model:tab`      | `'code' \| 'settings'`           | The active tab, `code` by default; pass `tab` alone to open on a tab.                                    |
| `v-model:document` | `'code' \| 'arguments'`          | The document of the Code tab, `code` by default; pass `document` alone to open on one.                   |
| `loading`          | `boolean`                        | The save is in flight; when it ends with no `error` the editor takes the draft as saved and toasts.      |
| `error`            | `string`                         | Why the save failed, shown in the danger `Alert` of the save bar.                                        |

| Event          | Payload           | When                                                                                                     |
| -------------- | ----------------- | -------------------------------------------------------------------------------------------------------- |
| `submit`       | `(event, values)` | Save, once Name and Code are filled and the arguments are a JSON object; `values.defaultArgs` is parsed. |
| `discard`      | `(event)`         | Discard; the draft is already back to the saved props.                                                   |
| `editor-ready` | `(editor)`        | The Code document's Monaco editor mounted; add commands to it, such as Run on ⌘ Enter.                   |

| Slot             | What it holds                                                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `editor-actions` | Actions at the end of the editor toolbar, such as Run test.                                                                      |
| `code-panel`     | A `ResizableHandle` and a `ResizablePane` under the Code document, such as the Test run pane; the editor becomes the first pane. |
| `save-bar`       | Replaces the save bar, e.g. with a version lifecycle bar. Slot props: `dirty`, `saving`, `error`, `save`, `discard`.             |

To go live, render the block from a page that owns the request:

```vue
<script setup lang="ts">
  import EditFunction from './edit-function.vue'

  const { service } = useFunction()
  const { run, pending, error, reset } = useSaveFunction()
</script>

<template>
  <EditFunction
    :service="service"
    :loading="pending"
    :error="error ? 'Not saved. Check your connection and save again.' : ''"
    @submit="(event, values) => run(values)"
    @discard="reset"
  />
</template>
```

Then delete `sample.ts` and its import.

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

- **Tabs and documents:** single nouns, e.g. the tabs "Code" and "Settings", the documents "Source" and "Arguments"; a document never repeats its tab's name.
- **Buttons:** verb first, three words or fewer, e.g. "Discard", "Save".
- **Errors:** short and specific, e.g. "This field is required.", "Enter a JSON object, such as { "quality": 80 }, or {} for none."
- **Save bar:** "You have unsaved changes."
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
- Saving: `loading` with a `defaultDraft`: a change to the Code document is being saved; Save shows its loading state, Discard and the Settings fields are disabled and the editors are read-only.

## Related

- `shell/shell-console`: the `ConsoleLayout` this page body renders in.
- `edit/edit-resource`: the settings form and save bar pattern the Settings tab follows.
- `view/view-query-editor`: an editor page that runs queries and shows results.
- `view/view-events-explorer`: the events explorer, where the logs of every run land.
- `Trace`: the span waterfall of the test run.
- `detail/detail-version`: reading a deployed version of the code.
- `ResizableRoot`: the split between the code and the Test run pane; see `skills/azion-ui-layout`.

## Variants

- `Code` — primary (the code below)
- `Arguments` — The Arguments document of image-optimizer: its default arguments, `defaultFormat` and `quality`, as a JSON object in a `CodeEditor` filling the pane. Save refuses text that is not a JSON object with a `FieldError` under the editor.
- `NoArguments` — The Arguments document of auth-handler, a service whose instances start with no arguments: the editor holds `{}`.
- `Settings` — The Settings tab of image-optimizer: the General, Runtime, Execution environment and Status sections in the form column, the runtime locked; editing anything raises the unsaved-changes bar.
- `TestRun` — The Code document after a test run of image-optimizer: Run test in the editor toolbar, and under the editor a resizable Test run pane with the run status and ID, the request and its outcome, the run details, the `Trace` waterfall with the origin fetch selected, and the run logs in a `LogViewer`. Run test again shows the running state until the run finishes.
- `Saving` — The Code document of image-optimizer while a change is being saved: the save bar stays up, Save shows its loading state, Discard and the Settings fields are disabled and the editors are read-only until the request ends.

Each variant is the same screen in another state: `get_block("edit/edit-function", { variant })`, or the file under `blocks/edit/edit-function/variants/`.

## Code (`Code`)

```vue
<script setup lang="ts">
  import CodeEditor from '@aziontech/ui/code-editor'
  import FieldError from '@aziontech/ui/field-error'
  import PageTabs from '@aziontech/ui/page-tabs'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import ResizableRoot from '@aziontech/ui/resizable-root'
  import Tabs from '@aziontech/ui/tabs'
  import { toast } from '@aziontech/ui/toast'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { useEnterFrom } from '@aziontech/ui/use-enter-from'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'

  import {
    ARGUMENTS_ERROR,
    argumentsText,
    documents,
    loadMonaco,
    parseArguments,
    runtimeLabel,
    tabs
  } from './lib/function-editor'
  import FunctionArguments from './parts/function-arguments.vue'
  import FunctionLeaveDialog from './parts/function-leave-dialog.vue'
  import FunctionSaveBar from './parts/function-save-bar.vue'
  import FunctionSettingsTab from './parts/function-settings-tab.vue'
  import { sampleService } from './sample'

  /** Where the service runs. */
  export type FunctionEditorEnvironment = 'request' | 'gateway'

  /** The saved service the editor opens on. */
  export interface FunctionEditorService {
    /** The service name. */
    name: string
    /** Where the service runs. */
    executionEnvironment: FunctionEditorEnvironment
    /** Whether the service runs at all. */
    active: boolean
    /** The source code. */
    code: string
    /** The arguments an instance starts with, as the API's `default_args` object; `{}` for none. */
    defaultArgs: Record<string, unknown>
  }

  /** What a save sends: the service with its parsed `defaultArgs`. */
  export type FunctionEditorValues = FunctionEditorService

  /** A tab of the editor. */
  export type FunctionEditorTab = 'code' | 'settings'

  /** A document of the Code tab. */
  export type FunctionEditorDocument = 'code' | 'arguments'

  /** What the `save-bar` slot receives. */
  export interface FunctionEditorSaveBarSlot {
    /** The code, arguments or settings hold unsaved edits. */
    dirty: boolean
    /** The save is in flight. */
    saving: boolean
    /** Why the last save failed. */
    error: string
    /** Validates and emits `submit`, as Save does. */
    save: (event: Event) => void
    /** Restores the saved service and emits `discard`, as Discard does. */
    discard: (event: MouseEvent) => void
  }

  export interface FunctionEditorProps {
    /** The saved service; the editor opens on it and Discard returns to it. Left out, the sample renders. */
    service?: FunctionEditorService
    /** Unsaved edits the editor opens with on top of the service, so it starts dirty. */
    defaultDraft?: Partial<FunctionEditorService>
    /** The save is in flight: the save bar stays, Save spins, Discard and the editors lock. */
    loading?: boolean
    /** Why the save failed, shown in a danger alert in the save bar; the edits are kept. */
    error?: string
  }

  const props = withDefaults(defineProps<FunctionEditorProps>(), {
    service: undefined,
    defaultDraft: () => ({}),
    loading: false,
    error: ''
  })

  const emit = defineEmits<{
    submit: [event: Event, values: FunctionEditorValues]
    discard: [event: MouseEvent]
    'editor-ready': [editor: unknown]
  }>()

  const activeTab = defineModel<FunctionEditorTab>('tab', { default: 'code' })
  const activeDocument = defineModel<FunctionEditorDocument>('document', { default: 'code' })

  const slots = defineSlots<{
    /** Actions at the end of the editor toolbar, beside the document switch. */
    'editor-actions'(): unknown
    /** A pane under the Code document; when given, a handle splits it from the editor. */
    'code-panel'(): unknown
    /** Replaces the save bar, e.g. with a version lifecycle bar; the default is the unsaved-changes bar. */
    'save-bar'(props: FunctionEditorSaveBarSlot): unknown
  }>()
  const { enterFrom } = useEnterFrom(
    tabs.map((tab) => tab.value),
    activeTab
  )

  const savedService = computed<FunctionEditorService>(() => props.service ?? sampleService)
  const draftOf = ({ defaultArgs, ...rest }: FunctionEditorService) => ({
    ...rest,
    args: argumentsText(defaultArgs)
  })

  const split = () => Boolean(slots['code-panel'])
  const SPLIT_CLASS =
    'flex min-h-0 w-full flex-1 flex-col max-md:overflow-y-auto! max-md:*:h-auto! max-md:*:shrink-0! max-md:*:basis-auto! ' +
    'max-md:*:first:h-[60dvh]! max-md:[&>[role=separator]]:hidden'
  const form = reactive(draftOf(savedService.value))
  const nameError = ref('')
  const codeError = ref('')
  const argsError = ref('')
  const nameMessageId = useId()
  const groupName = useId()

  const guard = useLeaveGuard(() => ({ ...form }), {
    onDiscard: (saved) => Object.assign(form, saved)
  })
  Object.assign(form, draftOf({ ...savedService.value, ...props.defaultDraft }))
  const dirty = guard.isDirty
  const saving = computed(() => props.loading)
  const saveError = computed(() => props.error)

  watch(
    () => JSON.stringify(savedService.value),
    () => {
      Object.assign(form, draftOf(savedService.value))
      guard.commit()
    }
  )

  watch(
    () => props.loading,
    (now, before) => {
      if (!before || now || props.error) return
      guard.commit()
      toast.success(`${form.name} saved.`)
    }
  )

  const clearErrors = () => {
    nameError.value = ''
    codeError.value = ''
    argsError.value = ''
  }
  const discard = (event: MouseEvent) => {
    Object.assign(form, guard.baseline.value)
    clearErrors()
    emit('discard', event)
  }
  const firstError = () => {
    if (nameError.value) return { tab: 'settings', document: null, id: 'service-name' } as const
    if (codeError.value)
      return { tab: 'code', document: 'code', id: 'service-source-code' } as const
    if (argsError.value)
      return { tab: 'code', document: 'arguments', id: 'service-arguments' } as const
    return null
  }
  const save = (event: Event) => {
    if (saving.value) return
    const defaultArgs = parseArguments(form.args)
    nameError.value = form.name.trim() ? '' : 'This field is required.'
    codeError.value = form.code.trim() ? '' : 'This field is required.'
    argsError.value = defaultArgs ? '' : ARGUMENTS_ERROR
    const target = firstError()
    if (target) {
      activeTab.value = target.tab
      if (target.document) activeDocument.value = target.document
      nextTick(() => document.getElementById(target.id)?.focus())
      return
    }
    const { args: _args, ...service } = form
    if (defaultArgs) emit('submit', event, { ...service, defaultArgs })
  }
  const onSaveShortcut = (event: KeyboardEvent) => {
    if (!dirty.value || saving.value) return
    save(event)
  }
</script>

<template>
  <div
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <h1 class="sr-only">{{ form.name }}</h1>
    <PageTabs v-model="activeTab">
      <Tabs.Trigger
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :label="tab.label"
      />
    </PageTabs>
    <section
      :data-tab="activeTab"
      class="flex min-h-0 flex-1 flex-col overflow-auto data-[tab=code]:overflow-hidden"
    >
      <div class="flex min-h-0 flex-1 flex-col">
        <fieldset class="m-0 flex min-h-0 min-w-0 flex-1 flex-col border-0 p-0">
          <legend class="sr-only">{{ form.name }} settings</legend>
          <Transition
            enter-active-class="
              data-[enter-from=end]:animate-content-enter-from-end
              data-[enter-from=start]:animate-content-enter-from-start
              not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
            "
            leave-active-class="hidden"
          >
            <div
              v-show="activeTab === 'code'"
              :data-enter-from="enterFrom ?? undefined"
              class="flex min-h-0 flex-1 flex-col"
            >
              <div class="flex min-h-0 flex-1 flex-col overflow-hidden">
                <div
                  class="flex shrink-0 flex-wrap items-center gap-(--spacing-xs) border-b border-(--border-default) px-(--spacing-sm) py-(--spacing-xs)"
                >
                  <ToggleGroup
                    v-model="activeDocument"
                    :options="documents"
                    aria-label="Editor document"
                  />
                  <p class="min-w-0 truncate text-body-xs text-(--text-muted)">
                    {{
                      activeDocument === 'code'
                        ? runtimeLabel + ', running on request'
                        : 'The arguments every instance starts with, as a JSON object.'
                    }}
                  </p>
                  <slot name="editor-actions" />
                </div>
                <div class="flex min-h-0 flex-1 flex-col">
                  <div
                    v-show="activeDocument === 'code'"
                    class="flex min-h-0 flex-1 flex-col"
                  >
                    <component
                      :is="split() ? ResizableRoot : 'div'"
                      :orientation="split() ? 'vertical' : undefined"
                      :aria-label="split() ? 'Code and test run' : undefined"
                      :class="split() ? SPLIT_CLASS : 'flex min-h-0 w-full flex-1 flex-col'"
                    >
                      <component
                        :is="split() ? ResizablePane : 'div'"
                        :aria-label="split() ? 'Source code' : undefined"
                        class="flex min-h-0 w-full flex-1 flex-col"
                      >
                        <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
                          <div class="flex min-h-0 flex-1 flex-col">
                            <CodeEditor
                              :readonly="saving"
                              id="service-source-code"
                              v-model="form.code"
                              language="javascript"
                              path="index.js"
                              fill
                              :bordered="false"
                              pad-line-numbers
                              :loader="loadMonaco"
                              :invalid="!!codeError"
                              aria-label="Source code"
                              @ready="(editor: unknown) => emit('editor-ready', editor)"
                              @update:model-value="codeError = ''"
                            />
                          </div>
                        </div>
                        <div
                          v-if="codeError"
                          class="px-(--spacing-sm) py-(--spacing-xs)"
                        >
                          <FieldError>{{ codeError }}</FieldError>
                        </div>
                      </component>
                      <slot name="code-panel" />
                    </component>
                  </div>
                  <div
                    v-show="activeDocument === 'arguments'"
                    class="flex min-h-0 flex-1 flex-col"
                  >
                    <FunctionArguments
                      v-model:text="form.args"
                      :saving="saving"
                      :error="argsError"
                      @edit="argsError = ''"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Transition>
          <Transition
            enter-active-class="
              data-[enter-from=end]:animate-content-enter-from-end
              data-[enter-from=start]:animate-content-enter-from-start
              not-data-[enter-from]:animate-content-enter motion-reduce:animate-none
            "
            leave-active-class="hidden"
          >
            <FunctionSettingsTab
              v-show="activeTab === 'settings'"
              :data-enter-from="enterFrom ?? undefined"
              :form="form"
              v-model:name-error="nameError"
              :saving="saving"
              :name-message-id="nameMessageId"
              :group-name="groupName"
            />
          </Transition>
        </fieldset>
      </div>
    </section>
    <slot
      name="save-bar"
      :dirty="dirty"
      :saving="saving"
      :error="saveError"
      :save="save"
      :discard="discard"
    >
      <FunctionSaveBar
        :open="dirty || saving"
        :saving="saving"
        :error="saveError"
        @shortcut="onSaveShortcut"
        @discard="discard"
        @save="save"
      />
    </slot>
    <FunctionLeaveDialog :guard="guard" />
  </div>
</template>
```

## `sample.ts`

```ts
import type { LogViewerLine } from '@aziontech/ui/log-viewer-root'
import type { TraceSpan } from '@aziontech/ui/trace'

import type { FunctionEditorService } from './edit-function.vue'

const sampleCode = `const ALLOWED = ['webp', 'avif']

export async function handleRequest(request, args = {}) {
  const url = new URL(request.url)
  const format = url.searchParams.get('format') ?? args.defaultFormat

  if (!ALLOWED.includes(format)) return fetch(request)

  url.searchParams.set('format', format)
  url.searchParams.set('quality', String(args.quality))
  return fetch(url.toString())
}
`

export const sampleService: FunctionEditorService = {
  name: 'image-optimizer',
  executionEnvironment: 'request',
  active: true,
  code: sampleCode,
  defaultArgs: { defaultFormat: 'webp', quality: 80 }
}

const authCode = `const SECRET = 'demo-only'

export async function handleRequest(request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '')
  if (!token) return new Response('Unauthorized', { status: 401 })

  const response = await fetch(request)
  response.headers.set('x-authenticated', 'true')
  return response
}
`

export const sampleServiceWithoutArguments: FunctionEditorService = {
  name: 'auth-handler',
  executionEnvironment: 'request',
  active: true,
  code: authCode,
  defaultArgs: {}
}

export const sampleRunRequest = 'GET /img/hero.jpg?format=avif'
export const sampleRunSpans: TraceSpan[] = [
  { id: 'root', name: 'image-optimizer', service: 'Function', start: 0, duration: 412 },
  {
    id: 'parse',
    parentId: 'root',
    name: 'parse-request',
    service: 'Compute',
    start: 4,
    duration: 12,
    attributes: { 'args.defaultFormat': 'webp', 'args.quality': 80 }
  },
  {
    id: 'origin',
    parentId: 'root',
    name: 'fetch-origin',
    service: 'Network',
    start: 16,
    duration: 186,
    attributes: {
      'http.method': 'GET',
      'http.url': 'https://assets.example.com/img/hero.jpg',
      'http.status_code': 200
    }
  },
  {
    id: 'dns',
    parentId: 'origin',
    name: 'dns-lookup',
    service: 'Network',
    start: 16,
    duration: 14
  },
  {
    id: 'tls',
    parentId: 'origin',
    name: 'tls-handshake',
    service: 'Security',
    start: 30,
    duration: 31
  },
  {
    id: 'response',
    parentId: 'origin',
    name: 'origin-response',
    service: 'Network',
    start: 61,
    duration: 141
  },
  {
    id: 'decode',
    parentId: 'root',
    name: 'decode',
    service: 'Compute',
    start: 202,
    duration: 54
  },
  {
    id: 'encode',
    parentId: 'root',
    name: 'encode',
    service: 'Compute',
    start: 256,
    duration: 92,
    attributes: { 'image.format': 'avif', 'image.bytes': 421888 }
  },
  {
    id: 'cache',
    parentId: 'root',
    name: 'put-cache',
    service: 'Storage',
    start: 348,
    duration: 38
  }
]
export const sampleRunLines: LogViewerLine[] = [
  { id: 'l1', time: '0 ms', type: 'text', message: 'Run started: ' + sampleRunRequest },
  {
    id: 'l2',
    time: '4 ms',
    type: 'text',
    message: 'args { defaultFormat:"webp", quality: 80 }'
  },
  { id: 'l3', time: '16 ms', type: 'text', message: 'Cache miss, fetching assets.example.com' },
  { id: 'l4', time: '202 ms', type: 'text', message: 'Origin answered 200, image/jpeg, 2.4 MB' },
  { id: 'l5', time: '348 ms', type: 'text', message: 'Encoded 412 KB, 83% smaller' },
  { id: 'l6', time: '412 ms', type: 'success', message: 'Run finished with 200' }
]
export const sampleRunDetails = [
  { label: 'Started', value: 'Nov 10, 2026, 14:28' },
  { label: 'Duration', value: '412 ms' },
  { label: 'Data center', value: 'Ashburn, US (IAD)' },
  { label: 'Memory', value: '38 MB of 128 MB' }
]

export const sampleRunId = 'run_7f21c9'
```

## `lib/function-editor.ts`

```ts
import type { CodeEditorMonacoModule } from '@aziontech/ui/code-editor'

export const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
  const [{ default: EditorWorker }, { default: JsonWorker }, { default: TsWorker }] =
    await Promise.all([
      import('monaco-editor/editor/editor.worker?worker'),
      import('monaco-editor/languages/features/json/json.worker?worker'),
      import('monaco-editor/languages/features/typescript/ts.worker?worker')
    ])
  globalThis.MonacoEnvironment = {
    getWorker: (_id, label) => {
      if (label === 'json') return new JsonWorker()
      if (label === 'typescript' || label === 'javascript') return new TsWorker()
      return new EditorWorker()
    }
  }
  return await import('monaco-editor')
}

export const tabs = [
  { value: 'code', label: 'Code' },
  { value: 'settings', label: 'Settings' }
]
export const documents = [
  { label: 'Source', value: 'code' },
  { label: 'Arguments', value: 'arguments' }
]
export const runtimeLabel = 'JavaScript'
export const argumentsText = (args: Record<string, unknown>) => JSON.stringify(args, null, 2)

export const ARGUMENTS_ERROR = 'Enter a JSON object, such as { "quality": 80 }, or {} for none.'

export const parseArguments = (text: string): Record<string, unknown> | null => {
  try {
    const value: unknown = JSON.parse(text.trim() || '{}')
    return value && typeof value === 'object' && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}
```

## `composables/use-function-test-run.ts`

```ts
import { useShortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
import type { editor as MonacoEditor } from 'monaco-editor'
import { computed, type ComputedRef, onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

import type { FunctionEditorDocument, FunctionEditorTab } from '../edit-function.vue'

const writable = <T>(source: Ref<T>) =>
  computed({
    get: () => source.value,
    set: (value: T) => {
      source.value = value
    }
  })

export interface UseFunctionTestRunReturn {
  activeTab: Ref<FunctionEditorTab>
  activeDocument: Ref<FunctionEditorDocument>
  selectedSpan: Ref<string>
  resultsHeight: Ref<number>
  resultsExpanded: Ref<boolean>
  running: ComputedRef<boolean>
  saving: Readonly<Ref<boolean>>
  saveError: Readonly<Ref<string>>
  runTest: () => void
  onEditorReady: (editor: unknown) => Promise<void>
  onSubmit: () => void
  clearError: () => void
}

function useSimulatedSave() {
  const saving = ref(false)
  const saveError = ref('')
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  onScopeDispose(() => clearTimeout(saveTimer))
  const onSubmit = () => {
    saveError.value = ''
    saving.value = true
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      if (globalThis.navigator?.onLine === false)
        saveError.value = 'Not saved. You are offline; check your connection and save again.'
      saving.value = false
    }, 900)
  }
  const clearError = () => {
    saveError.value = ''
  }
  return { saving: readonly(saving), saveError: readonly(saveError), onSubmit, clearError }
}

function useEditorRunShortcut(running: Readonly<Ref<boolean>>, runTest: () => void) {
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  let runKey: MonacoEditor.IContextKey<boolean> | null = null
  watch(shortcutsEnabled, (enabled) => runKey?.set(enabled))
  let scopeDisposed = false
  onScopeDispose(() => {
    scopeDisposed = true
  })
  const onEditorReady = async (editor: unknown) => {
    const sourceEditor = editor as MonacoEditor.IStandaloneCodeEditor
    let editorDisposed = false
    sourceEditor.onDidDispose(() => {
      editorDisposed = true
    })
    const { KeyCode, KeyMod } = await import('monaco-editor')
    if (scopeDisposed || editorDisposed) return
    runKey = sourceEditor.createContextKey('azionRunTestShortcut', shortcutsEnabled.value)
    sourceEditor.addCommand(
      KeyMod.CtrlCmd | KeyCode.Enter,
      () => {
        if (shortcutsEnabled.value && !running.value) runTest()
      },
      'azionRunTestShortcut'
    )
  }
  return onEditorReady
}

export function useFunctionTestRun(): UseFunctionTestRunReturn {
  const activeTab = ref<FunctionEditorTab>('code')
  const activeDocument = ref<FunctionEditorDocument>('code')
  const runStatus = ref('completed')
  const selectedSpan = ref('origin')
  const resultsHeight = ref(380)
  const resultsExpanded = ref(true)
  let runTimer: ReturnType<typeof setTimeout> | undefined

  const running = computed(() => runStatus.value === 'running')

  const runTest = () => {
    resultsExpanded.value = true
    activeDocument.value = 'code'
    selectedSpan.value = ''
    runStatus.value = 'running'
    clearTimeout(runTimer)
    runTimer = setTimeout(() => {
      runStatus.value = 'completed'
    }, 900)
  }

  onScopeDispose(() => clearTimeout(runTimer))
  useShortcuts({
    keys: 'meta+enter',
    label: 'Run test',
    group: 'Page',
    when: () => activeTab.value === 'code' && !running.value,
    handler: () => runTest()
  })
  const onEditorReady = useEditorRunShortcut(running, runTest)

  return {
    activeTab: writable(activeTab),
    activeDocument: writable(activeDocument),
    selectedSpan: writable(selectedSpan),
    resultsHeight: writable(resultsHeight),
    resultsExpanded: writable(resultsExpanded),
    running,
    runTest,
    onEditorReady,
    ...useSimulatedSave()
  }
}
```

## `parts/function-arguments.vue`

```ts
<script setup lang="ts">
  import CodeEditor from '@aziontech/ui/code-editor'
  import FieldError from '@aziontech/ui/field-error'

  import { loadMonaco } from '../lib/function-editor'

  export interface FunctionArgumentsProps {
    /** The save is in flight: the editor is read-only. */
    saving: boolean
    /** Why the arguments are not valid JSON, shown under the editor. */
    error: string
  }

  defineProps<FunctionArgumentsProps>()

  const text = defineModel<string>('text', { required: true })
  const emit = defineEmits<{
    edit: []
  }>()
</script>

<template>
  <div class="flex min-h-0 w-full flex-1 flex-col">
    <div class="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
      <CodeEditor
        id="service-arguments"
        v-model="text"
        :readonly="saving"
        language="json"
        path="args.json"
        fill
        :bordered="false"
        pad-line-numbers
        :loader="loadMonaco"
        :invalid="!!error"
        aria-label="Default arguments, as JSON"
        @update:model-value="emit('edit')"
      />
    </div>
    <div
      v-if="error"
      class="px-(--spacing-sm) py-(--spacing-xs)"
    >
      <FieldError id="service-arguments-error">{{ error }}</FieldError>
    </div>
  </div>
</template>
```

## `parts/function-save-bar.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'

  export interface FunctionSaveBarProps {
    /** The bar shows: there are unsaved edits or a save is in flight. */
    open: boolean
    /** The save is in flight. */
    saving: boolean
    /** Why the save failed. */
    error: string
  }

  defineProps<FunctionSaveBarProps>()

  const emit = defineEmits<{
    save: [event: Event]
    shortcut: [event: KeyboardEvent]
    discard: [event: MouseEvent]
  }>()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
</script>

<template>
  <Transition
    enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
    leave-to-class="translate-y-2 opacity-0"
  >
    <SaveBar
      v-if="open"
      shortcut="meta+s"
      @save="(event: KeyboardEvent) => emit('shortcut', event)"
    >
      <template
        v-if="error"
        #leading
      >
        <Alert
          severity="danger"
          size="small"
          :label="error"
          data-testid="code-editor-save-error"
        />
      </template>
      {{ saving ? 'Saving changes…' : 'You have unsaved changes.' }}

      <template #actions>
        <Button
          type="button"
          label="Discard"
          variant="outline"
          size="medium"
          :disabled="saving"
          @click="(event: MouseEvent) => emit('discard', event)"
        />
        <Button
          variant="primary"
          size="medium"
          :loading="saving"
          @click="(event: Event) => emit('save', event)"
          :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
        >
          Save
          <Kbd
            meta
            size="small"
            aria-hidden="true"
            >S</Kbd
          >
        </Button>
      </template>
    </SaveBar>
  </Transition>
</template>
```

## `parts/function-settings-tab.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'

  import type { FunctionEditorService } from '../edit-function.vue'
  import { runtimeLabel } from '../lib/function-editor'

  export interface FunctionSettingsTabProps {
    /** The save is in flight: the fields lock. */
    saving: boolean
    /** Id of the name error message. */
    nameMessageId: string
    /** Name of the execution environment radio group. */
    groupName: string
  }

  defineProps<FunctionSettingsTabProps>()

  const form = defineModel<Pick<FunctionEditorService, 'name' | 'executionEnvironment' | 'active'>>(
    'form',
    { required: true }
  )
  const nameError = defineModel<string>('nameError', { required: true })
</script>

<template>
  <div class="layout-column-form layout-boundary flex min-w-0 flex-col">
    <fieldset
      class="layout-section-start m-0 flex min-w-0 flex-col border-0 p-0"
      :disabled="saving"
    >
      <SettingsGroup label="General">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                stackable
                title="Name"
                required
                description="Give a unique and descriptive name to identify your service."
              >
                <Input
                  id="service-name"
                  v-model="form.name"
                  size="large"
                  class="w-full"
                  aria-label="Name"
                  autocomplete="off"
                  required
                  :invalid="!!nameError"
                  :aria-describedby="nameError ? nameMessageId : undefined"
                  @update:model-value="nameError = ''"
                />
                <FieldError
                  v-if="nameError"
                  :id="nameMessageId"
                  >{{ nameError }}</FieldError
                >
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup label="Runtime">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                stackable
                title="Runtime"
                description="The runtime isn't editable after the service is created."
              >
                <Input
                  :model-value="runtimeLabel"
                  size="large"
                  class="w-full"
                  aria-label="Runtime"
                  readonly
                  disabled
                >
                  <template #trailing>
                    <i
                      class="az az-lock"
                      aria-hidden="true"
                    />
                  </template>
                </Input>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup
        label="Execution environment"
        hint="Where in the request path the service runs, each stage handing the code a different request."
      >
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                title="Runs on"
                variant="stacked"
              >
                <RadioGroup
                  v-model="form.executionEnvironment"
                  variant="card"
                  :name="groupName"
                  aria-label="Execution environment"
                >
                  <RadioGroup.Item
                    value="request"
                    description="Runs on each request the service handles, after routing."
                    >On request</RadioGroup.Item
                  >
                  <RadioGroup.Item
                    value="gateway"
                    description="Runs at the gateway, before routing, where a request can still be refused."
                    >At the gateway</RadioGroup.Item
                  >
                </RadioGroup>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>

      <SettingsGroup label="Status">
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                title="Active"
                description="An inactive service keeps its code and stops running."
                variant="compact"
              >
                <Switch
                  v-model="form.active"
                  aria-label="Active"
                />
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </SettingsGroup>
    </fieldset>
  </div>
</template>
```

## `parts/function-test-run-pane.vue`

```ts
<script setup lang="ts">
  import CopyButton from '@aziontech/ui/copy-button'
  import KeyValueList from '@aziontech/ui/key-value-list'
  import LogViewerContent from '@aziontech/ui/log-viewer-content'
  import LogViewer from '@aziontech/ui/log-viewer-root'
  import ResizablePane from '@aziontech/ui/resizable-pane'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import Trace from '@aziontech/ui/trace'

  import {
    sampleRunDetails,
    sampleRunId,
    sampleRunLines,
    sampleRunRequest,
    sampleRunSpans
  } from '../sample'

  export interface FunctionTestRunPaneProps {
    /** The test run is in flight. */
    running: boolean
  }

  defineProps<FunctionTestRunPaneProps>()

  const basis = defineModel<number>('basis', { required: true })
  const open = defineModel<boolean>('open', { required: true })
  const selectedSpan = defineModel<string>('selectedKey', { required: true })
</script>

<template>
  <ResizablePane
    v-model:basis="basis"
    v-model:open="open"
    collapsible
    :min="200"
    :max="720"
    aria-label="Test run"
  >
    <section
      aria-labelledby="test-run-title"
      class="flex min-h-0 w-full flex-1 flex-col gap-(--spacing-md) overflow-auto border-t border-(--border-default) bg-(--bg-surface) p-(--spacing-md)"
    >
      <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
        <h2
          id="test-run-title"
          class="text-label-md text-(--text-default)"
        >
          Test run
        </h2>
        <StatusIndicator
          :severity="running ? 'info' : 'success'"
          :label="running ? 'Running' : 'Completed'"
          :loading="running"
        />
        <span class="truncate text-label-code-sm text-(--text-muted)">{{ sampleRunId }}</span>
        <CopyButton
          :value="sampleRunId"
          aria-label="Copy the run ID"
          variant="outline"
          size="small"
        />
      </div>

      <div class="flex min-w-0 flex-wrap items-center gap-(--spacing-xs)">
        <i
          class="az az-arrow-right shrink-0 text-(--text-muted) rtl:-scale-x-100"
          aria-hidden="true"
        />
        <span class="truncate text-label-code-sm text-(--text-default)">{{
          sampleRunRequest
        }}</span>
        <span class="text-body-sm text-(--text-muted)">
          {{
            running
              ? 'Waiting for the function to answer.'
              : '200, served from the transform and written to cache.'
          }}
        </span>
      </div>

      <KeyValueList
        :columns="4"
        :loading="running"
        aria-label="Run details"
      >
        <KeyValueList.Item
          v-for="detail in sampleRunDetails"
          :key="detail.label"
          :label="detail.label"
        >
          {{ detail.value }}
        </KeyValueList.Item>
      </KeyValueList>

      <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
        <h3 class="text-label-sm text-(--text-default)">Trace</h3>
        <p class="text-body-sm text-(--text-muted)">
          One row per span, placed against the run's own clock. Select a row to read what it
          measured.
        </p>
        <Trace
          v-if="!running"
          v-model:selected-key="selectedSpan"
          :spans="sampleRunSpans"
          aria-label="Trace of the test run"
        />
        <p
          v-else
          role="status"
          class="rounded-(--shape-card) border border-(--border-default) p-(--spacing-md) text-body-sm text-(--text-muted)"
        >
          The trace appears when the run finishes.
        </p>
      </div>

      <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
        <h3 class="text-label-sm text-(--text-default)">Logs</h3>
        <LogViewer
          :lines="sampleRunLines"
          :loading="running"
          loading-label="Running the test…"
          copyable
        >
          <LogViewerContent>
            <template #empty>No log lines yet.</template>
          </LogViewerContent>
        </LogViewer>
      </div>
    </section>
  </ResizablePane>
</template>
```

## `parts/function-leave-dialog.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import type { UseLeaveGuardReturn } from '@aziontech/ui/use-leave-guard'

  export interface FunctionLeaveDialogProps {
    /** The guard whose leave dialog this renders. */
    guard: Pick<
      UseLeaveGuardReturn<unknown>,
      'dialogProps' | 'labels' | 'keepEditing' | 'discardAndLeave'
    >
  }

  defineProps<FunctionLeaveDialogProps>()
</script>

<template>
  <ConfirmDialog
    v-bind="guard.dialogProps.value"
    data-testid="unsaved-changes-dialog"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
```
