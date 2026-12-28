---
name: code-editor
category: code
structure: monolithic
status: implemented
spec_version: 20
template: 2
checksum: 69f58a9c1ecacac840386fbee0ca89c7a4eb6590b1cfdc7121d5c45ddbb08746
created: 2026-11-11
last_updated: 2026-12-28
---

# CodeEditor — Component Spec

## Purpose

Use CodeEditor only when the person edits the code (its diff mode is for editing one side beside the original); to show code, config or JSON the person reads or copies, including read-only diffs, use CodeBlock, and for build, deploy or runtime log lines use LogViewer.

An editable code surface with line numbers, diagnostics and a read-only and a diff mode. It is a plain-text editor first: a monospace textarea with a line-number gutter that works on the server, without JavaScript and on any device. When the app passes a `loader` (a function that wires Monaco's workers and returns `import('monaco-editor')`), Monaco is loaded lazily, painted with the design tokens and takes over the same value, markers and options; until it loads, or if it fails, the plain editor stays in place. It differs from `code-block`, which only shows code.

## When to use

- Editing a function, a script, a SQL query, a JSON or YAML document inside the product.
- Editing code beside the version it changes (diff mode): the saved version stays on the left, read-only, and the edit happens on the right, for example a function changed before a deploy.
- Code that the server validates: the diagnostics come back as `markers` and show on their lines and in a list.
- A JSON document with a known shape (a function's argument schema, a configuration file): pass its JSON Schema as `schema` and Monaco checks the document against it as the user types.
- A read-only view of code that still needs the editor's navigation (find, folding) once Monaco is loaded.

## When NOT to use

- Showing a snippet to copy, with tabs and a file name: use `code-block`.
- Showing a read-only change between two versions (what a release or a revert changes, a configuration before and after): use `code-block` with the tab's `original`; diff mode is for editing beside the original, not for reviewing a change nobody edits.
- A one-line value such as a header, a regex or a path: use `input` inside a `field`.
- Free prose or a description: use `textarea`.
- A stream of log lines: use `log-viewer`.
- A form generated from a JSON schema: use `schema-form` (the arguments tab of a function pairs both).
- In a docs Markdown page or the site's page JSON. CodeEditor is app-only (rule `azion-ui-content-channels`): the person edits code in it, so it has no `DocMarkdown` tag and no page JSON entry. A docs page shows code as a code fence (`DocCodeGroup`); the site uses `CodeBlock`.

## Related

- `code-block`: read-only snippets with copy; same syntax colour tokens.
- `textarea`: plain multi-line text; the fallback editor is built in its spirit but keeps code typography and a gutter.
- `field`: wraps the editor with a label, a description and an error; the editor reads id, `aria-describedby`, invalid and disabled from it.
- `toggle-group`: the document switch (Code / Arguments) placed in the `toolbar` slot.
- `log-viewer`: output of a run next to the editor.

## Best practices

- Wrap it in a `Field` with a visible label, or give it an `ariaLabel`; the label names the textarea and the Monaco editor.
- Pass `loader` from the app so Monaco is code-split and never part of the Azion UI bundle. The loader sets `MonacoEnvironment.getWorker` before it returns `import('monaco-editor')`; without workers Monaco has no language services. With `monaco-editor` 0.56 and later under Vite the worker imports are `monaco-editor/editor/editor.worker?worker` and `monaco-editor/languages/features/<json|css|html|typescript>/<name>.worker?worker` (`ts.worker` serves `javascript` too); the old `monaco-editor/esm/vs/...?worker` paths fail the build. Copy `loadMonaco` from the Usage block or the `Monaco` example.
- Set `padLineNumbers` on a full-page code editor (`fill`, a function's Code or Arguments document), as the console does (01, 02…); leave it off on a small editor inside a form.
- Function calls are coloured for you (JavaScript and TypeScript, with `--code-syntax-function`); do not register your own Monarch grammar for that.
- Send server diagnostics as `markers` with 1-based lines; keep each message one sentence.
- Pass a JSON Schema as `schema` for a JSON document with a known shape, and listen to `markers-change` to show the first problem: an error-severity marker in a `Field.Error` with the `Field` invalid, a warning (schema problems are warnings) in the `Field.Description` beside a `--warning-mark` icon, so the field never draws one problem at two severities; keep `markers` for what only the server knows.
- Set `:bordered="false"` when the editor fills a pane that already frames it (a resizable pane, a full-page function editor, a drawer body); keep the default frame inside a form.
- Give the editor a fixed `height`, or `fill` inside a flex column that has its own height; never let it grow with the content.
- Use `readonly` for code the user may read and select but not change; use `disabled` only when the whole form is locked.
- In diff mode, `original` is the left side and `v-model` the right side, which stays editable. A diff nobody edits is a `code-block` with `original`, which marks every added and removed line without loading an editor.

## Usage

```vue
<script setup>
  import CodeEditor from '@aziontech/ui/code-editor'
  import Field from '@aziontech/ui/field'
  import { ref } from 'vue'

  const loadMonaco = async () => {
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
    return import('monaco-editor')
  }

  const code = ref(`export default function handler(request) {
  return new Response('Hello')
}
`)
  const markers = [{ line: 2, severity: 'warning', message: 'Set a Content-Type header.' }]
</script>

<template>
  <Field>
    <Field.Label>Function code</Field.Label>
    <CodeEditor
      v-model="code"
      language="javascript"
      :markers="markers"
      :loader="loadMonaco"
      path="handler.js"
      height="20rem"
    />
  </Field>
</template>
```

## Sub-components

_none_: monolithic. The gutter, the fallback textarea, the Monaco host, the toolbar bar and the problems list are fixed parts.

## Props

| Prop              | Type                              | Default       | Required | JSDoc                                                                                                         |
| ----------------- | --------------------------------- | ------------- | -------- | ------------------------------------------------------------------------------------------------------------- |
| `language`        | `string`                          | `'plaintext'` | false    | Monaco language id (`javascript`, `typescript`, `json`, `sql`, `lua`, `yaml`…). The fallback ignores it.      |
| `loader`          | `() => Promise<CodeEditorMonaco>` | `undefined`   | false    | Loads Monaco lazily; without it the plain editor is the editor. Read once, at mount.                          |
| `readonly`        | `boolean`                         | `false`       | false    | The code can be read, selected and copied but not changed.                                                    |
| `disabled`        | `boolean`                         | `false`       | false    | Locks the editor; the text box leaves the tab order and the scroll area keeps one stop.                       |
| `invalid`         | `boolean`                         | `false`       | false    | Paints the danger border; also set by a surrounding `Field`.                                                  |
| `diff`            | `boolean`                         | `false`       | false    | Shows `original` beside the value as a side-by-side diff. A change remounts Monaco.                           |
| `original`        | `string`                          | `''`          | false    | The left side of the diff.                                                                                    |
| `markers`         | `CodeEditorMarker[]`              | `[]`          | false    | Diagnostics shown on their lines and in the problems list.                                                    |
| `height`          | `string`                          | `'16rem'`     | false    | CSS height of the editing area.                                                                               |
| `fill`            | `boolean`                         | `false`       | false    | Fills a flex column instead of using `height`.                                                                |
| `bordered`        | `boolean`                         | `true`        | false    | Draws the frame: border, corner radius and an offset focus ring. Off, the editor sits flush in its pane.      |
| `showLineNumbers` | `boolean`                         | `true`        | false    | Shows the line-number gutter.                                                                                 |
| `padLineNumbers`  | `boolean`                         | `false`       | false    | Zero-pads line numbers to two digits (01, 02…), as the console's full-page function and arguments editors do. |
| `path`            | `string`                          | `''`          | false    | Model path for Monaco language services (`index.ts`, `args.json`). A change remounts Monaco.                  |
| `schema`          | `Record<string, unknown>`         | `undefined`   | false    | JSON Schema the value is checked against when `language` is `json` and Monaco is loaded.                      |
| `ariaLabel`       | `string`                          | `''`          | false    | Accessible name when no `Field` label names it. Empty uses the locale catalog.                                |

Types: `CodeEditorMarker = { line: number; column?: number; endLine?: number; endColumn?: number; severity: 'danger' | 'warning' | 'info'; message: string }`. `CodeEditorMonaco` is a structural subset of the `monaco-editor` module (`editor.create`, `editor.createDiffEditor`, `editor.createModel`, `editor.defineTheme`, `editor.setTheme`, `editor.setModelMarkers`, `MarkerSeverity`, and the optional `editor.getModelMarkers`, `editor.onDidChangeMarkers`, `json.jsonDefaults`, `languages.getLanguages` / `languages.setMonarchTokensProvider`), so `import('monaco-editor')` satisfies it without Azion UI depending on Monaco's types.

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                                    |
| --------- | -------- | ------- | ------------------- | ---------------------------------------------------------------------------------------- |
| `v-model` | `string` | `''`    | `update:modelValue` | The code via `defineModel`. Updated on every edit, from the plain editor or from Monaco. |

## Events

| Event            | Payload                  | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ready`          | `unknown`                | Monaco mounted; the payload is the editor instance (for actions).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `load-error`     | `unknown`                | The loader rejected; the plain editor stays.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `markers-change` | `CodeEditorMarker[]`     | The diagnostics Monaco's language services (JSON syntax and `schema`, TypeScript) put on the value, as markers sorted by line, each time they change. The `markers` prop is not echoed back; the plain editor never fires it.                                                                                                                                                                                                                                                                                                                                 |
| `submit`         | `(event: KeyboardEvent)` | `⌘ Enter` (`Ctrl Enter` off Apple) in either editor, while the keyboard-shortcuts switch is on (`useShortcutsEnabled`) and the editor is not disabled: run the action the editor's form or page submits (Run, Save, Create). In Monaco the press no longer inserts a line below; the editor stops Monaco's binding and dispatches a copy of the press from its root, so a page shortcut bound with `useShortcuts('meta+enter')` (a form dialog, a drawer, a query editor) runs as it does from any other field. Bind `submit` or the page shortcut, not both. |

## Slots

| Slot      | Scope | Notes                                                                                   |
| --------- | ----- | --------------------------------------------------------------------------------------- |
| `toolbar` | —     | A bar above the editing area: a document switch, the file name, a Format or Run action. |

## States

- Visual states: `default`, `focus-visible` (ring on the frame), `invalid`, `readonly`, `disabled`, `loading` (Monaco on the way, the plain editor is live)
- `data-mode`: `plain` | `loading` | `monaco`, which editor is live
- `data-invalid`, `data-readonly`, `data-disabled`, `data-diff`, `data-fill`, `data-bordered` mirror their props
- Borderless (`bordered` false): no border and no radius; the focus ring is drawn inset so a pane edge never clips it
- Each gutter line with a marker carries `data-severity` (`danger` | `warning` | `info`)
- Diff mode, plain editor: the gutters mark what changed with the same line diff `code-block` draws (`src/utils/line-diff.ts`, one model for both): a removed line carries `data-change="removed"` on the original side, an added line `data-change="added"` on the modified side, tinted `var(--danger)` / `var(--success)` with the `-foreground` number colour; Monaco's diff editor draws its own once it loads
- Load failure: the plain editor stays and a muted note says the full editor could not load

## Motion & Animations

| Trigger          | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ---------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| frame focus ring | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                   | Token (TOKENS.md)                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| frame surface / border   | `var(--bg-surface)` / `var(--border-default)`                                                                                                                                                                                                                                                                                                                             |
| invalid border           | `var(--danger-border)`                                                                                                                                                                                                                                                                                                                                                    |
| gutter                   | `var(--bg-canvas)`, `var(--code-syntax-line-number)`                                                                                                                                                                                                                                                                                                                      |
| code typography          | `.text-body-code-sm`                                                                                                                                                                                                                                                                                                                                                      |
| Monaco line height       | `var(--code-editor-line-height)` (20 px, `1.25rem`); font family, size and letter spacing from `.text-label-code-sm`; `var(--spacing-sm)` above the first line and below the last                                                                                                                                                                                         |
| code text                | `var(--code-syntax-identifier)`                                                                                                                                                                                                                                                                                                                                           |
| Monaco syntax            | `--code-syntax-keyword`, `-string`, `-type`, `-function` (function and method calls), `-punctuation` (also every bracket-pair colour, Monaco's own palette missing 4.5:1 on the light surface), `-identifier`, `--code-syntax-comment`                                                                                                                                    |
| Monaco chrome            | `--bg-surface`, `--bg-surface-raised`, `--bg-hover`, `--bg-selected`, `--border-default`, `--text-default`, `--ring-color`                                                                                                                                                                                                                                                |
| marker colours           | marks on the page (Monaco squiggles and overview ruler, problem icons): `var(--danger-mark)`, `var(--warning-mark)`, `var(--info-mark)`; text: a gutter number with a diagnostic `var(--text-danger)` (error) or `var(--text-default)` (warning, info), an `invalid` token `var(--text-danger)`; `-foreground` only on the diff fills (`var(--success)`, `var(--danger)`) |
| toolbar / problems bands | `var(--bg-surface-raised)`, `var(--border-default)`, `.text-body-xs`, `.text-label-sm`                                                                                                                                                                                                                                                                                    |
| shape / ring             | `var(--shape-control)`, `var(--ring-color)`                                                                                                                                                                                                                                                                                                                               |

One code size across the code components (CodeBlock, CodeEditor, LogViewer, Trace and the docs source viewer): code text and line numbers are 12 px Roboto Mono (`--text-body-code-sm-font-size`, set by `.text-body-code-sm` or `.text-label-code-sm`), never a raw size and never a second code size. A file name in a header or tab is code too (`.text-label-code-sm`, `var(--text-muted)` or `var(--text-default)`); a tab that names a choice (npm, pnpm) is a label (`.text-label-sm`).

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the frame shows `focus-within:ring-2 ring-(--ring-color)` for both editors; a borderless editor draws the same ring inset.
- Keyboard map (plain editor): typing edits; `Tab` inserts two spaces and `Shift+Tab` removes two spaces, one space or one tab character at the line start; `Escape` releases the trap so the next `Tab` / `Shift+Tab` leaves the editor (WCAG 2.1.2); the problems list buttons move the caret to the marker's line; `⌘ Enter` (`Ctrl Enter` off Apple) is the submit shortcut in both editors (see `submit`), and the editing text box (the plain textarea, and Monaco's input once it loads) carries `aria-keyshortcuts="Meta+Enter Control+Enter"` only while shortcuts are on and the editor is not disabled (rule `azion-ui-keyboard`: `Enter` is a new line, `⌘ Enter` submits). Monaco runs in tab-focus mode by default, so `Tab` moves focus out unless the user toggles it with `Ctrl+M`.
- ARIA: the textarea is a native multi-line text box named by the `Field` label or `ariaLabel`; `aria-invalid`, `aria-readonly` and `aria-describedby` (the field's description plus the problems summary); the gutter is `aria-hidden`; the problems list is a named list; the problem count is a polite `status`. Monaco's input carries the same wiring once it loads: the `Field` id (so the label still names it), `aria-describedby` and `aria-invalid`, updated when the field changes; disabled, it gets `tabindex="-1"` and leaves the tab order as the textarea does. A disabled plain editor's scroll area (`${testId}__scroller`) takes the one tab stop instead (`tabindex="0"`, `role="group"`, named by `ariaLabel` or the `Field` label, by the side's label in a diff), so long code stays reachable and scrolls with the arrow keys (axe `scrollable-region-focusable`); the frame draws its focus ring.
- Focus and caret survive a remount: when Monaco takes over from a focused plain editor, and when a change to `diff` or `path` remounts Monaco (the editor kind and the model URI are fixed at creation), the new editor gets the caret, the scroll position and the focus back. `loader` is read once, at mount: an inline arrow in a parent template is a new function on every render and would otherwise remount Monaco on each one.
- Diagnostics are never colour only: each one is a list item with its line and severity in text. A problem message wraps onto as many lines as it needs (never truncated), so the full fix text reads on a phone. Schema problems reach the user through Monaco's own hover and, when the app shows them, through `markers-change` in the `Field` (a warning in its description, an error in `Field.Error`).
- Contrast ≥4.5:1: code and line numbers use the code syntax tokens tuned for both themes.
- Forced colors: the frame keeps a system border and the gutter marker becomes a system glyph colour.

## Internationalization

| Key                                     | English source                                             | Override prop |
| --------------------------------------- | ---------------------------------------------------------- | ------------- |
| `codeEditor.label`                      | Code editor                                                | `ariaLabel`   |
| `codeEditor.original`                   | Original                                                   | —             |
| `codeEditor.modified`                   | Modified                                                   | —             |
| `codeEditor.sideLabel`                  | {name}, {side}                                             | —             |
| `codeEditor.problems`                   | Problems                                                   | —             |
| `codeEditor.problemCount`               | No problems / {count} problem / {count} problems (plural)  | —             |
| `codeEditor.line`                       | Line {line}                                                | —             |
| `codeEditor.error` / `warning` / `info` | Error / Warning / Info                                     | —             |
| `codeEditor.loading`                    | Loading the full editor…                                   | —             |
| `codeEditor.loadFailed`                 | The full editor could not load. You can keep editing here. | —             |
| `codeEditor.tabHint`                    | Press Escape, then Tab, to leave the editor.               | —             |

- Formatting: the problem count goes through the plural rules of the active locale.

## Right-to-left

- Layout: logical utilities only; the gutter sits at the start edge.
- Code: the textarea and Monaco host are `dir="ltr"` (code reads left to right in every locale); the toolbar and problems list follow the page direction.
- Keyboard: no direction-dependent keys.
- User data: problem messages sit in `<bdi>`.

## Responsive

- Container queries: `@container/code-editor` on the root; in diff mode the two panes sit side by side from `@lg` and stack below; stacked, the area is twice `height` tall, so each pane keeps the full `height` instead of half (without `fill`).
- Narrow: the editing area keeps its height and scrolls in both axes; long lines never wrap in code.
- Touch: problem buttons are 32 px high (44 px on `pointer: coarse`).
- Reflow: the page never scrolls horizontally; the editor scrolls inside its frame.
- Touch: on coarse pointers (`pointer-coarse:`) the editing area and its line numbers step up to 16 px with a 1.5 line height (`text-body-code-lg`), so lines and line numbers never touch and iOS Safari does not zoom the page when the editor takes focus; fine pointers keep the dense size.

## Performance

- Bundle budget: the `code-editor` entry in `.size-limit.json` (Monaco is never bundled: the app's `loader` code-splits it).
- Runtime budget: the plain editor re-renders the gutter only when the line count, the markers or `padLineNumbers` change (`v-memo`), and finds the widest line in one pass; with Monaco the document is read once per edit. The `CodeEditor with 5k lines: mount and type` and `CodeEditor with 5k lines: type one character mid-document` scenarios of `performance.test.ts` hold a 5,000-line file to their budgets in `perf-budgets.json`; what remains of a keystroke there is the browser laying out the native textarea, so a document of thousands of lines belongs in Monaco.
- Heavy parts: Monaco loads on mount, after the plain editor is interactive; the theme is rebuilt only when the theme attribute or the colour scheme changes.

## Behavior

- **Plain editor first.** The server markup is the plain editor, fully usable, so typing never waits for Monaco. Monaco is the app's dependency, passed as `loader`; Azion UI ships the structural types and the token theme, and `monaco-editor` (`>=0.50`) is an optional peer.
- **Worker paths before `monaco-editor` 0.56.** Those versions have no exports map: import `monaco-editor/esm/vs/editor/editor.worker?worker` and `monaco-editor/esm/vs/language/json/json.worker?worker`.
- **Function calls.** When Monaco loads, CodeEditor takes the built-in JavaScript and TypeScript grammars from `languages.getLanguages()`, prepends four rules to `tokenizer.common` (a member call after `.`, a bare call unless the word is a keyword, `true` / `false` / `null` / `undefined` as constants, CONSTANT_CASE as identifiers) and registers them with `setMonarchTokensProvider`, once per Monaco instance. A module without `languages`, or a grammar without `tokenizer.common`, is left alone. An app that needs its own grammar for these two languages registers it after `ready`.
- **Line numbers.** `padLineNumbers` drives both the plain gutter and Monaco's formatter; lines past 99 show three digits.
- **Geometry.** Monaco draws code as `CodeBlock` draws a line: a 20 px line step (`--code-editor-line-height`), the family, size and letter spacing of `.text-label-code-sm`, `var(--spacing-sm)` above the first line and below the last, and the code starting 48 px from the start edge (`lineNumbersMinChars: 4`, `lineDecorationsWidth: 2`, plus Monaco's 16 px folding column). The diff editor has no folding column, so it takes `lineDecorationsWidth: 18`, and it draws no overview strip (`renderOverviewRuler: false`). Every value is read from the host element when the editor is created; an absent or unparseable line step falls back to 20 px. The plain editor keeps `.text-body-code-sm`.
- **Current line.** The current-line band shows only while the editor has focus, in both editors (`renderLineHighlightOnlyWhenFocus`), so an editor at rest never reads as having a selected line.
- **Theme.** Colours come from the host element's computed tokens at mount and when `class` or `data-theme` changes on `<html>` or `<body>`, or the colour scheme changes. Monaco's theme is global: every editor shares the `ui` theme, which is defined and set only when its content changes, once per Monaco instance.
- **JSON Schema.** With Monaco loaded and `language` `json`, `schema` is registered with Monaco's JSON defaults (`json.jsonDefaults` since 0.55, `languages.json.jsonDefaults` before) under its own schema URI, with `fileMatch` set to the model's URI and every other entry kept, so each editor on a page keeps its own schema. It turns on `validate`, reports schema problems as warnings and never fetches a remote schema. The model gets a URI even without `path`. The entry is removed when the schema is cleared, the language changes or the editor unmounts. The plain editor does not validate.
- **`markers-change`.** The payload is `CodeEditorMarker` (1-based), never Monaco's `IMarker`; Monaco's `Hint` maps to `info`, and markers set from the `markers` prop (owner `ui`) are left out. It is a value event, so it carries no DOM event.
- **Submit.** CodeEditor listens on its root in the capture phase. A press with shortcuts off, while composing, repeated, or on a disabled editor is left alone, so Monaco keeps its own binding.
- **Diff names.** Both sides are named after the editor (`<name>, Original` and `<name>, Modified`), since Monaco leaves them empty.
- **Undo.** Each two-space indentation in the plain editor is one step of the browser's undo history.

## Examples

- Default: the plain editor with a loader-less value and markers.
- Monaco: the same with `loader` set (the monaco-editor 0.56+ worker wiring), plus a JavaScript function editor with `padLineNumbers` and coloured calls; justified because the lazy path is the main use in the console.
- WithToolbar: the console's function editor: the Code / Arguments switch in `toolbar`, `padLineNumbers`, and Run on `⌘ Enter` through `submit`.
- Diff: `diff` with `original`; justified as a distinct mode.
- Readonly: the `readonly` state.
- Invalid: an invalid `Field` with an error marker and `Field.Error`.
- Disabled: a disabled `Field`; the locked code still scrolls from the keyboard.
- Schema: a JSON document checked against `schema` with Monaco loaded; `markers-change` shows the first schema warning in the `Field.Description` (errors go to `Field.Error`). Justified: schema checking and the `markers-change` event only run in Monaco.
- Borderless: `:bordered="false"` filling a framed pane under its own toolbar, as the console's full-page function editor sits. Justified as a distinct look of the `bordered` prop.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
