# Markdown Editor examples

> Every example of [Markdown Editor](../markdown-editor.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it for a reply or a note that people write in Markdown. One box holds the text and the toolbar: people format the selection from the buttons or with Ctrl/⌘+B, I and K, hide the buttons with Show formatting, and type @ to mention a teammate from `mentions`, each with an avatar. The `footer` slot holds attach, a reaction added through `insert()`, schedule and send; Enter sends and Shift+Enter adds a new line.

File: `examples/markdown-editor/default.vue`

## States

### Disabled

Use `disabled` when the note cannot be written right now. It turns off the field, the toolbar, the Expand button and the mention menu.

File: `examples/markdown-editor/disabled.vue`

### Readonly

Use `readonly` to show a note someone wrote. It renders the Markdown in place of the field and hides the toolbar, so a reader sees the formatted note. This note uses every format.

File: `examples/markdown-editor/readonly.vue`

### Invalid

Use it inside a `Field` with an error when the text breaks a rule, such as an empty required reply. `invalid` draws the danger border on the editor box.

File: `examples/markdown-editor/invalid.vue`

## Compositions

### With footer

Use the `footer` slot for what the writer must know or do beside the formatting buttons. It renders on the toolbar row inside the box; here a line of muted text says who reads an internal note.

File: `examples/markdown-editor/with-footer.vue`
