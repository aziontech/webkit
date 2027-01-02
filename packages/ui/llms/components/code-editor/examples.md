# Code Editor examples

> Every example of [Code Editor](../code-editor.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

A code field in a form, inside a `Field`: line numbers, two-space Tab indentation (Escape then Tab leaves the editor), and server diagnostics passed as `markers`, painted on their lines and listed under the editor. This is the plain editor; pass a `loader` that wires Monaco’s workers and returns `import('monaco-editor')` (the Monaco example) and Monaco takes over the same value and markers once it loads.

File: `examples/code-editor/default.vue`

## States

### Readonly

Code a person reads, selects and copies but does not change, such as a saved query: `readonly`.

File: `examples/code-editor/readonly.vue`

### Invalid

Code that cannot be saved as it is: `invalid` on the `Field` paints the danger border, an error-severity marker points at the line, and `Field.Error` says what to fix.

File: `examples/code-editor/invalid.vue`

### Disabled

Code a person cannot change while the whole form is locked, such as during a deployment: `disabled` on the `Field` greys the editor and takes the text box out of the tab order. The code stays readable: its scroll area keeps one tab stop, named by the field label, so the arrow keys scroll long lines and rows.

File: `examples/code-editor/disabled.vue`

## Layout

### Borderless

An editor that fills a pane which already frames it, as a full-page function editor does: `:bordered="false"` drops its own border and radius, the focus ring is drawn inset, `fill` takes the pane’s height and the `toolbar` band stays.

File: `examples/code-editor/borderless.vue`

## Behavior

### Monaco

The full editor, loaded lazily, for an app that ships Monaco. `loadMonaco` wires the editor, JSON and TypeScript workers with Vite’s `?worker` imports on the monaco-editor 0.56+ paths (`monaco-editor/editor/editor.worker`, `monaco-editor/languages/features/<language>/<language>.worker`; the old `monaco-editor/esm/vs/...` paths no longer resolve), sets `MonacoEnvironment`, then returns `import('monaco-editor')`. `monaco-editor` is the app’s dependency (an optional peer of Azion UI), so it never enters Azion UI’s bundle. The editor and the diff take the theme tokens and the markers; the function editor zero-pads its line numbers with `padLineNumbers` and colours function calls; the plain editor is live until Monaco mounts.

File: `examples/code-editor/monaco.vue`

### Diff

Reviewing an edit before it is saved: `diff` with `original` puts the saved version on the left (read-only) beside the edited one, side by side on a wide container and stacked on a narrow one.

File: `examples/code-editor/diff.vue`

### Schema

A JSON document checked against a JSON Schema. With Monaco loaded and `language="json"`, `schema` registers the schema for this editor’s model only (no remote fetch), Monaco underlines what breaks it, and `markers-change` hands back the problems as markers. A schema problem is a warning, as Monaco draws it (amber), so the description shows it with a warning icon; only an error-severity marker turns the `Field` invalid and fills `Field.Error`. The plain editor does not validate.

File: `examples/code-editor/schema.vue`

## Compositions

### With toolbar

The function editor of the console. The `toolbar` slot holds a Code / Arguments switch, a hint and a Run action, also `⌘ Enter` from inside the editor through `submit`, with its keycap on the button; Run shows the function’s response with the current arguments in the hint’s place. `padLineNumbers` zero-pads the gutter (01, 02…), and the markers follow the active document.

File: `examples/code-editor/with-toolbar.vue`
