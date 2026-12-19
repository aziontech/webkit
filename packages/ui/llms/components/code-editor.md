---
title: "Code Editor"
description: "Use CodeEditor only when the person edits the code (its diff mode is for editing one side beside the original); to show code, config or JSON the person reads or copies, including read-only diffs, use CodeBlock, and fo…"
import: "@aziontech/ui/code-editor"
structure: monolithic
stability: ga
url: https://design.azion.run/components/code-editor
md_url: https://design.azion.run/components/code-editor.md
json_url: https://design.azion.run/components/code-editor.json
---

# Code Editor

> Use CodeEditor only when the person edits the code (its diff mode is for editing one side beside the original); to show code, config or JSON the person reads or copies, including read-only diffs, use CodeBlock, and for build, deploy or runtime log lines use LogViewer. An editable code surface with line numbers, diagnostics and a read-only and a diff mode. It is a plain-text editor first: a monospace textarea with a line-number gutter that works on the server, without JavaScript and on any device. When the app passes a `loader` (a function that wires Monaco's workers and returns `import('monaco-editor')`), Monaco is loaded lazily, painted with the design tokens and takes over the same value, markers and options; until it loads, or if it fails, the plain editor stays in place. It differs from `code-block`, which only shows code.

- Import: `import CodeEditor from '@aziontech/ui/code-editor'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [code-editor.json](code-editor.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [Sub-components](#sub-components) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

## When to use

- Editing a function, a script, a SQL query, a JSON or YAML document inside the product.
- Editing code beside the version it changes (diff mode): the saved version stays on the left, read-only, and the edit happens on the right, for example a function changed before a deploy.
- Code that the server validates: the diagnostics come back as `markers` and show on their lines and in a list.
- A JSON document with a known shape (a function's argument schema, a configuration file): pass its JSON Schema as `schema` and Monaco checks the document against it as the user types.
- A read-only view of code that still needs the editor's navigation (find, folding) once Monaco is loaded.

## When not to use

- Showing a snippet to copy, with tabs and a file name: use `code-block`.
- Showing a read-only change between two versions (what a release or a revert changes, a configuration before and after): use `code-block` with the tab's `original`; diff mode is for editing beside the original, not for reviewing a change nobody edits.
- A one-line value such as a header, a regex or a path: use `input` inside a `field`.
- Free prose or a description: use `textarea`.
- A stream of log lines: use `log-viewer`.
- A form generated from a JSON schema: use `schema-form` (the arguments tab of a function pairs both).
- In a docs Markdown page or the site's page JSON. CodeEditor is app-only: the person edits code in it, so it has no `DocMarkdown` tag and no page JSON entry. A docs page shows code as a code fence (`DocCodeGroup`); the site uses `CodeBlock`.

## Do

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

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `lineNumbers` is now `showLineNumbers`.
- Event `@validate` is now `@markers-change`.

## Related

- [code-block](code-block.md): read-only snippets with copy; same syntax colour tokens.
- [textarea](textarea.md): plain multi-line text; the fallback editor is built in its spirit but keeps code typography and a gutter.
- [field](field.md): wraps the editor with a label, a description and an error; the editor reads id, `aria-describedby`, invalid and disabled from it.
- [toggle-group](toggle-group.md): the document switch (Code / Arguments) placed in the `toolbar` slot.
- [log-viewer](log-viewer.md): output of a run next to the editor.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `language` | `string` | `'plaintext'` | Monaco language id (`javascript`, `typescript`, `json`, `sql`, `lua`, `yaml`…). The fallback ignores it. |
| `loader` | `() => Promise<CodeEditorMonaco>` | `undefined` | Loads Monaco lazily; without it the plain editor is the editor. Read once, at mount. |
| `readonly` | `boolean` | `false` | The code can be read, selected and copied but not changed. |
| `disabled` | `boolean` | `false` | Locks the editor; the text box leaves the tab order and the scroll area keeps one stop. |
| `invalid` | `boolean` | `false` | Paints the danger border; also set by a surrounding `Field`. |
| `diff` | `boolean` | `false` | Shows `original` beside the value as a side-by-side diff. A change remounts Monaco. |
| `original` | `string` | `''` | The left side of the diff. |
| `markers` | `CodeEditorMarker[]` | `[]` | Diagnostics shown on their lines and in the problems list. |
| `height` | `string` | `'16rem'` | CSS height of the editing area. |
| `fill` | `boolean` | `false` | Fills a flex column instead of using `height`. |
| `bordered` | `boolean` | `true` | Draws the frame: border, corner radius and an offset focus ring. Off, the editor sits flush in its pane. |
| `showLineNumbers` | `boolean` | `true` | Shows the line-number gutter. |
| `padLineNumbers` | `boolean` | `false` | Zero-pads line numbers to two digits (01, 02…), as the console's full-page function and arguments editors do. |
| `path` | `string` | `''` | Model path for Monaco language services (`index.ts`, `args.json`). A change remounts Monaco. |
| `schema` | `Record<string, unknown>` | `undefined` | JSON Schema the value is checked against when `language` is `json` and Monaco is loaded. |
| `ariaLabel` | `string` | `''` | Accessible name when no `Field` label names it. Empty uses the locale catalog. |

Two-way values (`v-model`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `ready` | `unknown` | Monaco mounted; the payload is the editor instance (for actions). |
| `load-error` | `unknown` | The loader rejected; the plain editor stays. |
| `markers-change` | `CodeEditorMarker[]` | The diagnostics Monaco's language services (JSON syntax and `schema`, TypeScript) put on the value, as markers sorted by line, each time they change. The `markers` prop is not echoed back; the plain editor never fires it. |
| `submit` | `(event: KeyboardEvent)` | `⌘ Enter` (`Ctrl Enter` off Apple) in either editor, while the keyboard-shortcuts switch is on (`useShortcutsEnabled`) and the editor is not disabled: run the action the editor's form or page submits (Run, Save, Create). In Monaco the press no longer inserts a line below; the editor stops Monaco's binding and dispatches a copy of the press from its root, so a page shortcut bound with `useShortcuts('meta+enter')` (a form dialog, a drawer, a query editor) runs as it does from any other field. Bind `submit` or the page shortcut, not both. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `toolbar` | — | A bar above the editing area: a document switch, the file name, a Format or Run action. |

## Sub-components

_none_: monolithic. The gutter, the fallback textarea, the Monaco host, the toolbar bar and the problems list are fixed parts.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string` | `''` | `update:modelValue` | The code via `defineModel`. Updated on every edit, from the plain editor or from Monaco. |

## States

- Visual states: `default`, `focus-visible` (ring on the frame), `invalid`, `readonly`, `disabled`, `loading` (Monaco on the way, the plain editor is live)
- `data-mode`: `plain` | `loading` | `monaco`, which editor is live
- `data-invalid`, `data-readonly`, `data-disabled`, `data-diff`, `data-fill`, `data-bordered` mirror their props
- Borderless (`bordered` false): no border and no radius; the focus ring is drawn inset so a pane edge never clips it
- Each gutter line with a marker carries `data-severity` (`danger` | `warning` | `info`)
- Load failure: the plain editor stays and a muted note says the full editor could not load

## Accessibility

- Keyboard map (plain editor): typing edits; `Tab` inserts two spaces and `Shift+Tab` removes them at the line start; `Escape` releases the trap so the next `Tab` / `Shift+Tab` leaves the editor (WCAG 2.1.2); the problems list buttons move the caret to the marker's line; `⌘ Enter` (`Ctrl Enter` off Apple) is the submit shortcut in both editors, and the editing text box (the plain textarea, and Monaco's input once it loads) carries `aria-keyshortcuts="Meta+Enter Control+Enter"` only while shortcuts are on and the editor is not disabled (rule `azion-ui-keyboard`: `Enter` is a new line, `⌘ Enter` submits). Monaco runs in tab-focus mode by default, so `Tab` moves focus out unless the user toggles it with `Ctrl+M`.
- ARIA: the textarea is a native multi-line text box named by the `Field` label or `ariaLabel`; `aria-invalid`, `aria-readonly` and `aria-describedby` (the field's description plus the problems summary); the gutter is `aria-hidden`; the problems list is a named list; the problem count is a polite `status`. Monaco's input carries the same wiring once it loads: the `Field` id (so the label still names it), `aria-describedby` and `aria-invalid`, updated when the field changes; disabled, it gets `tabindex="-1"` and leaves the tab order as the textarea does. A disabled plain editor's scroll area (`${testId}__scroller`) takes the one tab stop instead (`tabindex="0"`, `role="group"`, named by `ariaLabel` or the `Field` label, by the side's label in a diff), so long code stays reachable and scrolls with the arrow keys (axe `scrollable-region-focusable`); the frame draws its focus ring.
- Focus and caret survive a remount: when Monaco takes over from a focused plain editor, and when a change to `diff` or `path` remounts Monaco (the editor kind and the model URI are fixed at creation), the new editor gets the caret, the scroll position and the focus back. `loader` is read once, at mount: an inline arrow in a parent template is a new function on every render and would otherwise remount Monaco on each one.
- Diagnostics are never colour only: each one is a list item with its line and severity in text. A problem message wraps onto as many lines as it needs (never truncated), so the full fix text reads on a phone. Schema problems reach the user through Monaco's own hover and, when the app shows them, through `markers-change` in the `Field` (a warning in its description, an error in `Field.Error`).

## Right-to-left

- Code: the textarea and Monaco host are `dir="ltr"` (code reads left to right in every locale); the toolbar and problems list follow the page direction.
- User data: problem messages sit in `<bdi>`.

## Responsive

- Container queries: `@container/code-editor` on the root; in diff mode the two panes sit side by side from `@lg` and stack below; stacked, the area is twice `height` tall, so each pane keeps the full `height` instead of half (without `fill`).
- Narrow: the editing area keeps its height and scrolls in both axes; long lines never wrap in code.
- Touch: problem buttons are 32 px high (44 px on `pointer: coarse`).
- Reflow: the page never scrolls horizontally; the editor scrolls inside its frame.
- Touch: on coarse pointers (`pointer-coarse:`) the editing area and its line numbers step up to 16 px with a 1.5 line height (`text-body-code-lg`), so lines and line numbers never touch and iOS Safari does not zoom the page when the editor takes focus; fine pointers keep the dense size.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `codeEditor.label` | Code editor | `ariaLabel` |
| `codeEditor.original` | Original | — |
| `codeEditor.modified` | Modified | — |
| `codeEditor.sideLabel` | {name}, {side} | — |
| `codeEditor.problems` | Problems | — |
| `codeEditor.problemCount` | No problems / {count} problem / {count} problems (plural) | — |
| `codeEditor.line` | Line {line} | — |
| `codeEditor.error` / `warning` / `info` | Error / Warning / Info | — |
| `codeEditor.loading` | Loading the full editor… | — |
| `codeEditor.loadFailed` | The full editor could not load. You can keep editing here. | — |
| `codeEditor.tabHint` | Press Escape, then Tab, to leave the editor. | — |

- Formatting: the problem count goes through the plural rules of the active locale.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

A code field in a form, inside a `Field`: line numbers, two-space Tab indentation (Escape then Tab leaves the editor), and server diagnostics passed as `markers`, painted on their lines and listed under the editor. This is the plain editor; pass a `loader` that wires Monaco’s workers and returns `import('monaco-editor')` (the Monaco example) and Monaco takes over the same value and markers once it loads.

File: `examples/code-editor/default.vue`

### States

#### Readonly

Code a person reads, selects and copies but does not change, such as a saved query: `readonly`.

File: `examples/code-editor/readonly.vue`

#### Invalid

Code that cannot be saved as it is: `invalid` on the `Field` paints the danger border, an error-severity marker points at the line, and `Field.Error` says what to fix.

File: `examples/code-editor/invalid.vue`

#### Disabled

Code a person cannot change while the whole form is locked, such as during a deployment: `disabled` on the `Field` greys the editor and takes the text box out of the tab order. The code stays readable: its scroll area keeps one tab stop, named by the field label, so the arrow keys scroll long lines and rows.

File: `examples/code-editor/disabled.vue`

### Layout

#### Borderless

An editor that fills a pane which already frames it, as a full-page function editor does: `:bordered="false"` drops its own border and radius, the focus ring is drawn inset, `fill` takes the pane’s height and the `toolbar` band stays.

File: `examples/code-editor/borderless.vue`

### Behavior

#### Monaco

The full editor, loaded lazily, for an app that ships Monaco. `loadMonaco` wires the editor, JSON and TypeScript workers with Vite’s `?worker` imports on the monaco-editor 0.56+ paths (`monaco-editor/editor/editor.worker`, `monaco-editor/languages/features/<language>/<language>.worker`; the old `monaco-editor/esm/vs/...` paths no longer resolve), sets `MonacoEnvironment`, then returns `import('monaco-editor')`. `monaco-editor` is the app’s dependency (an optional peer of Azion UI), so it never enters Azion UI’s bundle. The editor and the diff take the theme tokens and the markers; the function editor zero-pads its line numbers with `padLineNumbers` and colours function calls; the plain editor is live until Monaco mounts.

File: `examples/code-editor/monaco.vue`

#### Diff

Reviewing an edit before it is saved: `diff` with `original` puts the saved version on the left (read-only) beside the edited one, side by side on a wide container and stacked on a narrow one.

File: `examples/code-editor/diff.vue`

#### Schema

A JSON document checked against a JSON Schema. With Monaco loaded and `language="json"`, `schema` registers the schema for this editor’s model only (no remote fetch), Monaco underlines what breaks it, and `markers-change` hands back the problems as markers. A schema problem is a warning, as Monaco draws it (amber), so the description shows it with a warning icon; only an error-severity marker turns the `Field` invalid and fills `Field.Error`. The plain editor does not validate.

File: `examples/code-editor/schema.vue`

### Compositions

#### With toolbar

The function editor of the console. The `toolbar` slot holds a Code / Arguments switch, a hint and a Run action, also `⌘ Enter` from inside the editor through `submit`, with its keycap on the button; Run shows the function’s response with the current arguments in the hint’s place. `padLineNumbers` zero-pads the gutter (01, 02…), and the markers follow the active document.

File: `examples/code-editor/with-toolbar.vue`
