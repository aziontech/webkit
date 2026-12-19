# Code Block API

> The sections of [Code Block](../code-block.md) this page holds in full: props, events and slots.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tabs` | `CodeBlockTab[]` | `[]` | Tab definitions with label, value, code, and optional language, filename, diff, or highlight metadata. |
| `defaultValue` | `string` | `undefined` | Initial active tab when uncontrolled. |
| `code` | `string` | `''` | Code of a single snippet, used when `tabs` is empty. |
| `language` | `string` | `''` | Language of the single `code` snippet (highlighting and the label header). |
| `showLineNumbers` | `boolean` | `true` | Shows a gutter with zero-padded line numbers, as wide as the widest number (at least two digits, right-aligned, tabular figures), before each code line (the same name as `code-editor`). |
| `copyAriaLabel` | `string` | `''` | Accessible name for the copy control (forwarded to CopyButton's aria-label). Empty uses the locale catalog (`Copy code`). |
| `copyable` | `boolean` | `undefined` | Shows the copy control. Unset, a `code` block shows it and an `output` block does not; turn it off for a decorative block nobody copies from. |
| `type` | `'code' \| 'output'` | `'code'` | What the block holds: `code` the reader runs or reads, or `output` — what a command prints — drawn flat and muted under an "Output" label, without a copy control. |
| `showLabel` | `boolean` | `false` | Shows a header naming the block when there is no tab strip or file name: the active tab's label, else the language's readable name (Shell, JavaScript). Docs blocks show it. |
| `title` | `string` | `''` | Text of the label header; empty uses the tab label or the language name, or "Output" for an `output` block. |
| `animateLines` | `boolean` | `false` | Staggered line entrance for website layouts: each line slides from `-8px` with opacity `0 → 1`, `40ms` apart. |
| `bordered` | `boolean` | `true` | Draw the outer card border around the block. On by default; set `:bordered="false"` to render the block flush when it sits inside a surface that already frames it. Internal dividers (tab header, filename bar) are unaffected; the label header's divider goes with the border. |
| `diffView` | `'unified' \| 'split'` | `'unified'` | How a tab with an `original` draws the diff the block computes: `unified` (one column) or `split` (side by side). |
| `size` | `'small' \| 'medium'` | `'small'` | Size of the code text and its rows: `small` (12 px on 20 px rows) or `medium` (14 px on 22 px rows, for a chat answer). |
| `fill` | `boolean` | `false` | Fills a flex column that has its own height: no height cap, and the code scrolls inside the column. |

Two-way values (`v-model`) are in [v-model](#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, code: string)` | Fires after the active tab code is copied to the clipboard. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `tab-icon` | { tab: CodeBlockTab } | Leading mark before a tab's label in the tab strip; falls back to the file icon when the tab names a file (`fileIcon`, `fileName`, or a label with an extension), and to nothing otherwise. |
