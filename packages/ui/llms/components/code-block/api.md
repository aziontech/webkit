# Code Block API

> The sections of [Code Block](../code-block.md) this page holds in full: how it works, props, events and slots.

## Overview

**Language switcher** ([4567:33761](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-33761)): tabbed snippets with a sliding pill, optional filename bar, syntax highlighting, and copy. 2. **Show filename** ([4567:30198](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-30198)): single snippet with a raised filename bar (language icon + name), no tabs. 3. **Diff** ([4567:29012](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-29012)): per-line added/removed markers (`+`/`-`), semantic row backgrounds, and a 2 px leading bar; no tabs or filename bar. 4. **Highlighted line** ([4567:31473](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-31473)): one active line with info background and leading bar; no tabs or filename bar. Two more regions serve docs: a **label header**, a 40 px bar naming the block (`</>` + "Shell", "JavaScript", from the active tab's label or the language's readable name, or `title`), which every framed block has when there is no tab strip or filename bar, and the **output** type (`type="output"`): what a command prints, drawn flat in `--text-muted` on `--bg-canvas` under an "Output" label, with no copy control by default. A command block and its output are always two blocks. The **label header holds the copy control** at its end, and so does the tab strip, or the filename bar when there is one, so the control never covers the first lines of code on a phone (`data-copy-gutter` marks the root only while the block has no header at all and the copy sits in a column of its own at the end of the code instead, so no line runs under it; a one-line block is the exception: its row runs the full width under the copy, so the row's hover fill reaches the edge, and the line keeps the copy's width free at its end, so short code never sits under the control, and a longer line fades out just before the copy while it scrolls, so no word shows under or past the control) and is `sticky` at the top of the nearest scroller, so a long block keeps its language and copy in view. Its divider shows only when `bordered`; unbordered, header and code share one fill (the `StreamingResponse` look). The other regions render conditionally from tab data. Tab header appears when `tabs.length > 1`. Filename bar appears when the active tab sets `fileName`. Diff and highlight decorations come from `lineChanges` and `highlightedLine` on the active tab. **Syntax highlighting** is driven by the active tab's `language` and resolves to one of these tokenisers, all of which emit the same seven token types (`keyword`, `string`, `function`, `type`, `punctuation`, `identifier`, `comment`) so every language shares the one `--code-syntax-*` palette:

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tabs` | `CodeBlockTab[]` | `[]` | Tab definitions with label, value, code, and optional language, filename, diff, or highlight metadata. |
| `defaultValue` | `string` | `undefined` | Initial active tab when uncontrolled. |
| `code` | `string` | `''` | Code of a single snippet, used when `tabs` is empty. |
| `language` | `string` | `''` | Language of the single `code` snippet (highlighting and the label header). |
| `showLineNumbers` | `boolean` |  | Shows a gutter with zero-padded line numbers, as wide as the widest number (at least two digits, right-aligned, tabular figures), before each code line (the same name as `code-editor`). Unset, code of two lines or more shows it; a command, an output and a single line do not. |
| `copyAriaLabel` | `string` | `''` | Accessible name for the copy control (forwarded to CopyButton's aria-label). Empty uses the locale catalog (`Copy code`). |
| `copyable` | `boolean` | `undefined` | Shows the copy control. Unset, a `code` block shows it and an `output` block does not; turn it off for a decorative block nobody copies from. |
| `type` | `'code' \| 'output'` | `'code'` | What the block holds: `code` the reader runs or reads, or `output` — what a command prints — drawn flat and muted under an "Output" label, without a copy control. |
| `showLabel` | `boolean` |  | Shows a header naming the block when there is no tab strip or file name: the active tab's label, else the language's readable name (Shell, JavaScript). Unset, a block that draws its own frame shows it, and a flush block (`bordered` off) does not, because its host names it. |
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
