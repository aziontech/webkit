---
name: code-block
category: code
structure: monolithic
status: implemented
spec_version: 23
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-33761
  node_id: 4567:33761
checksum: 73d65dedd386d9228f2339a2a63279aeac5d654bd34e62339ee4746f9d9bb235
created: 2026-05-28
last_updated: 2026-12-27
---

# CodeBlock — Component Spec

## Purpose

Use CodeBlock to show code, config or JSON the person reads or copies, including read-only diffs (a tab's `original`); for code the person edits use CodeEditor, and for build, deploy or runtime log lines use LogViewer.

Read-only code viewer for docs, API examples, and configuration previews. Supports four layouts that share one monolithic shell:

1. **Language switcher** ([4567:33761](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-33761)): tabbed snippets with a sliding pill, optional filename bar, syntax highlighting, and copy.
2. **Show filename** ([4567:30198](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-30198)): single snippet with a raised filename bar (language icon + name), no tabs.
3. **Diff** ([4567:29012](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-29012)): per-line added/removed markers (`+`/`-`), semantic row backgrounds, and a 2 px leading bar; no tabs or filename bar.
4. **Highlighted line** ([4567:31473](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-31473)): one active line with info background and leading bar; no tabs or filename bar.

Two more regions serve docs: a **label header**, a 40 px bar naming the block (`</>` + "Shell", "JavaScript", from the active tab's label or the language's readable name, or `title`), which every framed block has when there is no tab strip or filename bar, and the **output** type (`type="output"`): what a command prints, drawn flat in `--text-muted` on `--bg-canvas` under an "Output" label, with no copy control by default. A command block and its output are always two blocks.

The **label header holds the copy control** at its end, and so does the tab strip, or the filename bar when there is one, so the control never covers the first lines of code on a phone (`data-copy-gutter` marks the root only while the block has no header at all and the copy sits in a column of its own at the end of the code instead, so no line runs under it; a one-line block is the exception: its row runs the full width under the copy, so the row's hover fill reaches the edge, and the line keeps the copy's width free at its end, so short code never sits under the control, and a longer line fades out just before the copy while it scrolls, so no word shows under or past the control) and is `sticky` at the top of the nearest scroller, so a long block keeps its language and copy in view. Its divider shows only when `bordered`; unbordered, header and code share one fill (the `StreamingResponse` look).

The other regions render conditionally from tab data. Tab header appears when `tabs.length > 1`. Filename bar appears when the active tab sets `fileName`. Diff and highlight decorations come from `lineChanges` and `highlightedLine` on the active tab.

**Syntax highlighting** is driven by the active tab's `language` and resolves to one of these tokenisers, all of which emit the same seven token types (`keyword`, `string`, `function`, `type`, `punctuation`, `identifier`, `comment`) so every language shares the one `--code-syntax-*` palette:

| `language`                                | Tokenised as                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `javascript`, `js`, `typescript`, `ts`    | Expressions: keywords, strings, function calls, punctuation. `//` runs to end of line as a `comment`; a `//` inside a quoted string or a template literal stays part of the `string`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `bash`, `sh`, `shell`, `zsh`, `console`   | **Commands.** A command line has a different shape from an expression, so it is read as one: the **first word is the program** being run (`function`), and so is any program after an operator that starts a new command (`\|`, `&&`, `\|\|`, `;`); every `-f` / `--flag` and every shell language word (`if`, `for`, `export`, …) is a `keyword`; quoted text is a `string`, and a quote still open at the end of the line runs to it; a `$VAR` / `${VAR}` / `$1` / `$?` expansion is a `type` — the one thing on the line that is a value; the operators joining commands are `punctuation`; and sub-commands, paths, URLs and whitespace are `identifier`. A `#` at line start or after whitespace runs to end of line as a `comment`. A leading `$ ` prompt is a `prompt` token (drawn in the line-number colour, not selectable) and is never copied: when any line carries a prompt, the copy control copies only the prompted lines (and their `\` continuations). This adds **no** new syntax token: a CLI snippet gets the same palette a JS snippet does. |
| `hcl`, `terraform`, `tf`                  | **Configuration blocks.** The first word of a line that opens a block (`resource`, `data`, a nested `application {`) is a `keyword`; the first word before `=` is the attribute key and takes `function`, the same colour a key gets in a JavaScript config object; a word before `(` is a call (`function`); quoted labels and values are `string`; `true` / `false` / `null` and numbers are `type`; references (`azion_application.storefront.id`) and whitespace are `identifier`; brackets, `=`, `.` and `,` are `punctuation`. `#` and `//` run to end of line as a `comment`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `graphql`, `gql`                          | **Operations.** A definition word opening the line (`query`, `mutation`, `fragment`, `type`, …), a `@directive` and a fragment's `on` are `keyword`; the operation name and every field called with arguments (`httpMetrics(`, `sum(`) are `function`; a `$variable`, a capitalised type name (`DateTime`), a number and `true` / `false` / `null` are `type`; quoted text is `string`; plain fields, aliases and argument names are `identifier`; brackets, `:`, `!`, `,` and `...` are `punctuation`. `#` runs to end of line as a `comment`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `markdown`, `md`                          | One `comment` token per line. Prose inside a code block (a markdown snippet, an agent prompt) is commentary, not code, so it takes the comment colour rather than being tokenised as identifiers.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `vue`, `html`, `xml`, `svg`               | **Markup.** A tag name is a `type`, an attribute name a `function`, its quoted value a `string` (an unquoted value reads as a name, `function`); `<`, `</`, `>`, `/>` and `=` are `punctuation`, an HTML comment and a `<!DOCTYPE>` or `<?xml ?>` declaration are `comment`, and text between tags is an `identifier`, and so is whitespace. The grammar reads the whole file, so a tag whose attributes run over several lines stays a tag, a quoted value that runs over several lines stays a `string` on every line (a `>` inside it does not close the tag), a `{{ … }}` interpolation on one line is tokenised as JavaScript, and the lines of a `<script>` block, up to its `</script>` on any line, are read by the JavaScript grammar (a `<style>` block stays flat).                                                                                                                                                                                                                                                                                      |
| `json`, `jsonc`                           | **Data.** A quoted key (a string followed by `:`) is a `function`, any other quoted string a `string`, a number and `true`, `false` or `null` a `type`; braces, brackets, `:` and `,` are `punctuation`. `jsonc` also reads `//` to the end of the line as a `comment`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `sql`, `sqlite`, `postgresql`, `postgres` | **Queries.** A SQL keyword (in any case) is a `keyword`, a column type, `true` / `false` and a number a `type`, a name followed by `(` a `function`, a single-quoted value a `string`, and operators with `(`, `)`, `,`, `;`, `.` and `*` `punctuation`; a double-quoted name stays an `identifier`, and `--` runs to the end of the line as a `comment`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `python`, `py`                            | **Scripts.** A keyword and a `@decorator` are `keyword`; the name after `def` is a `function` and after `class` a `type`; a call is a `function`; a capitalised name, a number and `True`, `False` or `None` are `type`; a string, with or without an `r`, `b` or `f` prefix, is a `string`; `#` runs to the end of the line as a `comment`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `css`, `scss`, `less`                     | **Stylesheet.** The grammar reads the whole file, so a `/* … */` comment over several lines stays a `comment`; `scss` and `less` also read `//` to the end of the line as one, never the `//` of a URL. A selector (`.card > a:hover`, `#main`, `:root`, `&:focus-visible`) is a `type`; a property name, custom properties included, a `function`; an at-rule (`@media`, `@import`), `!important` and a function in a value (`var(`, `calc(`, `url(`) are `keyword`; a number with its unit, a hex colour and quoted text are `string`; other value words are `identifier`; `{ } : ; , ( )` are `punctuation`. A rule nested in a block is told from a declaration by whether `{` comes before the next `;`.                                                                                                                                                                                                                                                                                                                                                       |
| unset                                     | Flat, like anything else: a tab without `language`, and a `code` block with an empty `language`, keep one colour per line apart from their line comments.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| anything else                             | Flat: one `identifier` token per line, except that a `#` or `//` opening a comment (at the start of the line, or after whitespace or `;`) runs to the end of the line as a `comment`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## When to use

- Read-only code in docs, API examples or configuration previews that readers copy from.
- The same snippet in several languages, switched by tabs (one `tabs` entry per language).
- Showing a change as a diff (`lineChanges`) or pointing at one line (`highlightedLine`) on the active tab.
- Showing what changed between two versions of a file (a configuration before and after a deploy, the code a release replaces) by passing the previous version as the tab's `original`: the block computes the line diff itself and draws it unified or side by side (`diffView`).

## When NOT to use

- The content is build or deploy output with timestamps and log levels: use `log-viewer`.
- It is a marketing band that pairs a claim with its code: use `feature-scroll-section` with code items.
- It is a terminal session of CLI commands on a product page: use `cli-terminal-section`.
- You only need to copy one short value (a token, an ID) without showing a block: use `copy-button`.
- The reader edits the new version beside the old one: use `code-editor` in diff mode. A read-only diff is always this block with `original`, never a read-only code editor.

## Related

- `copy-button`: the copy control CodeBlock embeds; use it alone for one-line values.
- `code-editor`: the editable surface; its diff mode is for editing beside an original, while a read-only diff is this block.
- `log-viewer`: terminal-style viewer for CI and deploy logs.
- `feature-scroll-section`: page section whose steps can each pin a code sample (`code`).
- `scroll-area`: the scroll container the code region runs in.

## Best practices

- Put the source on each tab's `code`. For one snippet without tabs, pass the root's `code` and `language` instead; they are read only while `tabs` is empty. A tab without a `value`, or with neither a `code` nor an `original`, is dropped. With nothing to copy, as in a deleted file, the copy control is not drawn.
- Set `language` on every tab. JavaScript/TypeScript, shell, HCL, GraphQL, Markdown, JSON/JSONC, SQL, Python, CSS (SCSS, Less) and markup (Vue, HTML, XML, SVG) are tokenised; anything else, and a block with no `language`, renders as flat text with its line comments marked (a `#` or `//` line comment takes the comment colour), and its label header reads `codeBlock.plainText` ("Text").
- Use `default-value` for the initial tab, and `v-model` only when something outside the block must follow the selected tab.
- Prefer `original` to a hand-written `lineChanges` list whenever both versions are at hand: the diff stays right when either version changes. Keep `unified` in narrow columns and use `split` where the block has room for two columns of code.
- Set `:copyable="false"` on decorative blocks, and `:bordered="false"` when the block sits inside a surface that already frames it.
- Keep `animate-lines` for marketing layouts; leave it off in docs and console screens.
- Do: keep a command block to what the reader runs, the copy control copies exactly that. Put what it prints in a second block with `type="output"` (or in prose).
- Don't: write expected output into the command, as a `# HTTP/2 200` comment or as unprompted lines after a `$ ` prompt, the reader pastes it into the terminal. The `azion-ui/no-output-in-command` lint warns on it.
- Do: set `fill` and `:bordered="false"` when the block reads a whole file in a pane that has its own height (a source viewer, a full-page diff); the block then takes the pane's height instead of stopping at 320 px.
- Do: show the same command the same way everywhere. A framed block always has its bar (tabs, file name or language, with the copy control at its end) over the code, one line or many, and a command has no line numbers; both are the defaults, so pass neither `show-label` nor `show-line-numbers`. Set `title` only when the language name is not the right title.
- Don't: turn `show-label` off on a framed block or draw a command by hand in a bordered row; only a flush block (`:bordered="false"`) inside a frame that already names it goes without a bar.

## Usage

One snippet takes its source straight from **`code`** and **`language`**:

```vue
<script setup>
  import CodeBlock from '@aziontech/ui/code-block'

  const code = `export default {
  async fetch(request) {
    return new Response('OK')
  }
}`
</script>

<template>
  <CodeBlock
    :code="code"
    language="javascript"
  />
</template>
```

For several languages or files, pass one entry per snippet in **`tabs`** (each with its own `code`; `code` and `language` are ignored when `tabs` is set). Use `v-model` to control the active tab:

```vue
<script setup>
  import CodeBlock from '@aziontech/ui/code-block'

  const tabs = [
    {
      label: 'JavaScript',
      value: 'js',
      language: 'javascript',
      fileName: 'handler.js',
      code: 'export default {}'
    },
    {
      label: 'TypeScript',
      value: 'ts',
      language: 'typescript',
      fileName: 'handler.ts',
      code: 'export default {}'
    }
  ]
</script>

<template>
  <CodeBlock
    :tabs="tabs"
    default-value="js"
  />
</template>
```

Replace `tabs[n].code` (or `code`) or rebuild `tabs` when the source should update reactively.

**Docs tag and page JSON** (rule `azion-ui-content-channels`). Markdown writes a code fence, which renders `DocCodeGroup`. From the site's page JSON it is the `CodeBlock` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it); the props are data (`code`, `language`, `title`, `tabs`), and the `tab-icon` slot and the events stay Vue.

## Props

| Prop              | Type                   | Default     | Required | JSDoc                                                                                                                                                                                                                                                                               |
| ----------------- | ---------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tabs`            | `CodeBlockTab[]`       | `[]`        | false    | Tab definitions with label, value, code, and optional language, filename, diff, or highlight metadata.                                                                                                                                                                              |
| `defaultValue`    | `string`               | `undefined` | false    | Initial active tab when uncontrolled.                                                                                                                                                                                                                                               |
| `code`            | `string`               | `''`        | false    | Code of a single snippet, used when `tabs` is empty.                                                                                                                                                                                                                                |
| `language`        | `string`               | `''`        | false    | Language of the single `code` snippet (highlighting and the label header).                                                                                                                                                                                                          |
| `showLineNumbers` | `boolean`              | —           | false    | Shows a gutter with zero-padded line numbers, as wide as the widest number (at least two digits, right-aligned, tabular figures), before each code line (the same name as `code-editor`). Unset, code of two lines or more shows it; a command, an output and a single line do not. |
| `copyAriaLabel`   | `string`               | `''`        | false    | Accessible name for the copy control (forwarded to CopyButton's aria-label). Empty uses the locale catalog (`Copy code`).                                                                                                                                                           |
| `copyable`        | `boolean`              | `undefined` | false    | Shows the copy control. Unset, a `code` block shows it and an `output` block does not; turn it off for a decorative block nobody copies from.                                                                                                                                       |
| `type`            | `'code' \| 'output'`   | `'code'`    | false    | What the block holds: `code` the reader runs or reads, or `output` — what a command prints — drawn flat and muted under an "Output" label, without a copy control.                                                                                                                  |
| `showLabel`       | `boolean`              | —           | false    | Shows a header naming the block when there is no tab strip or file name: the active tab's label, else the language's readable name (Shell, JavaScript). Unset, a block that draws its own frame shows it, and a flush block (`bordered` off) does not, because its host names it.   |
| `title`           | `string`               | `''`        | false    | Text of the label header; empty uses the tab label or the language name, or "Output" for an `output` block.                                                                                                                                                                         |
| `animateLines`    | `boolean`              | `false`     | false    | Staggered line entrance for website layouts: each line slides from `-8px` with opacity `0 → 1`, `40ms` apart.                                                                                                                                                                       |
| `bordered`        | `boolean`              | `true`      | false    | Draw the outer card border around the block. On by default; set `:bordered="false"` to render the block flush when it sits inside a surface that already frames it. Internal dividers (tab header, filename bar) are unaffected; the label header's divider goes with the border.   |
| `diffView`        | `'unified' \| 'split'` | `'unified'` | false    | How a tab with an `original` draws the diff the block computes: `unified` (one column) or `split` (side by side).                                                                                                                                                                   |
| `size`            | `'small' \| 'medium'`  | `'small'`   | false    | Size of the code text and its rows: `small` (12 px on 20 px rows) or `medium` (14 px on 22 px rows, for a chat answer).                                                                                                                                                             |
| `fill`            | `boolean`              | `false`     | false    | Fills a flex column that has its own height: no height cap, and the code scrolls inside the column.                                                                                                                                                                                 |

## Type shapes

### `CodeBlockTab`

| Field             | Type                    | Required | Notes                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------- | ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `label`           | `string`                | true     | Tab label, shown as written (`.text-label-sm`).                                                                                                                                                                                                                                                                                                                                                                                |
| `value`           | `string`                | true     | Stable tab id for `v-model`.                                                                                                                                                                                                                                                                                                                                                                                                   |
| `code`            | `string`                | true     | Raw source; split on `\n` for rendering. Newlines at its end (and at the end of `original`) draw no row and are not copied.                                                                                                                                                                                                                                                                                                    |
| `language`        | `string`                | false    | Drives syntax highlighting and default file icon when `fileIcon` is omitted.                                                                                                                                                                                                                                                                                                                                                   |
| `fileName`        | `string`                | false    | When set on the active tab, renders the 40 px filename bar below the tab header (or as the top region when tabs are hidden). A long name stays on one line, ends in an ellipsis and reads whole in its `title`.                                                                                                                                                                                                                |
| `fileIcon`        | `string`                | false    | Icon for the filename bar and the tab (Azion icon class, e.g. `'az az-file'`). When omitted it follows the language, else the extension of `fileName` or of a label that names a file: `az-color az-vue`, `az-color az-typescript`, `az-color az-javascript`, `az az-json`, `az-color az-html`, `az az-terminal` for shell, and `az az-file` for a language without a glyph (Markdown, CSS, YAML).                             |
| `highlightedLine` | `number`                | false    | 1-based line index. Applies info background + leading bar on that row (Figma: Highlighted).                                                                                                                                                                                                                                                                                                                                    |
| `lineChanges`     | `CodeBlockLineChange[]` | false    | Per-line diff metadata. When non-empty, renders diff gutter markers and row backgrounds (Figma: Diff).                                                                                                                                                                                                                                                                                                                         |
| `original`        | `string`                | false    | The previous version of `code`. When set, the block computes a line diff of `original` against `code` in-house (Myers, no dependency) and draws it per `diffView`; `lineChanges` is ignored on that tab, and `highlightedLine` counts lines of `code`. Copy copies `code`. An empty `original` is a new file (every line added); an empty `code` beside an `original` is a deleted file (every line removed, no copy control). |

### `CodeBlockLineChange`

| Field             | Type                    | Required | Notes                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------- | ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `line`   | `number`               | true     | 1-based line index.                                                      |
| `change` | `'added' \| 'removed'` | true | `added` → success row + `+` marker; `removed` → danger row + `-` marker. |

## v-model

| Model     | Type                  | Default     | Emits               | Notes                                                                                                                                         |
| --------- | --------------------- | ----------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `string \| undefined` | `undefined` | `update:modelValue` | Active tab `value` via `defineModel`. While unbound (`undefined`) the block is uncontrolled: it starts at `defaultValue`, else the first tab. |

## Events

| Event  | Payload                             | Notes                                                       |
| ------ | ----------------------------------- | ----------------------------------------------------------- |
| `copy` | `(event: MouseEvent, code: string)` | Fires after the active tab code is copied to the clipboard. |

## Slots

| Slot       | Scope                   | Notes                                                                                                                                                                                       |
| ---------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tab-icon` | `{ tab: CodeBlockTab }` | Leading mark before a tab's label in the tab strip; falls back to the file icon when the tab names a file (`fileIcon`, `fileName`, or a label with an extension), and to nothing otherwise. |

## States

- Visual states: `default`, `hover`, `focus-visible` on tabs and copy control
- Stacking: the root is its own stacking context (`isolate`), so its sticky header and copy control never paint over what the page lays above the block
- `data-state` on tabs: `active` | `inactive`; the active tab's text colour switches on `data-[state=active]:` in the tab's flat class, never a `:class` ternary
- `data-state` on code lines: `default` | `added` | `removed` | `highlighted`; in the split view a side with no line opposite a change is `empty` (`var(--bg-canvas)`)
- `data-split` on the panel when the active tab with an `original` draws side by side. A `split` diff draws unified while the content is narrower than 640px (an unmeasured block, as in the server render, draws split)
- `data-disabled` not used (tabs are not disabled in v2)
- `data-copy-gutter` on the root while the copy control floats over the code (no label header, tab strip or filename bar); the scroll area and every line keep its width free, except in a one-line block (`data-single-line` on the scroll area and on the copy anchor, which then drops its fill), where the scroll area spans the full width, only the line keeps the copy's width free, and a cover in the block's own fill, pinned to the end of the view with a 24px fade, hides the code that runs under the copy
- `data-type` on the root: `code` | `output`; `output` paints the shell `--bg-canvas` and every line flat in `--text-muted`
- `data-size` on the root mirrors `size`; `medium` sets code lines and line numbers to `.text-label-code-md`; headers and tabs keep their size
- `data-fill` on the root mirrors `fill`; the content shell drops its height cap and grows with the column, the panel takes at least the scroll area's height, and a split diff's two sides run to its bottom

### Layout rules (derived from Figma)

| Region                                                                                                                                                                             | Visible when                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Tab header (`CodeBlockHeader`, 40 px strip: a 32 px tab over a 4 px inset)                                                                                                         | `tabs.length > 1`                                                        |
| Filename bar (`FileName`, 40 px)                                                                                                                                                   | active tab has `fileName`                                                |
| Label header (40 px, the icon of the file a `title` names, else the language icon (`az az-code` when the language has none) / `az az-align-left` + label, copy at the end, sticky) | no tab strip, no `fileName`, and `showLabel`, `title` or `type="output"` |
| Diff gutter (`+`/`-` + 8 px spacer on unchanged lines)                                                                                                                             | active tab `lineChanges.length > 0`, or the active tab has an `original` |
| Unified diff (removed lines from `original` before the added lines of `code` in each change, numbered on their own side)                                                           | active tab has an `original` and `diffView="unified"`                    |
| Split diff (two columns, Original and Modified, rows aligned, a change paired line for line)                                                                                       | active tab has an `original` and `diffView="split"`                      |
| Line highlight (info background + 2 px leading bar)                                                                                                                                | active tab `highlightedLine` is set                                      |

When only one tab is provided and it has no `fileName`, the shell is code content + copy only (minimal block). With a tab strip or a filename bar the copy control (`variant="ghost"` `size="small"`) sits at the end of that header row, the filename bar first.

Code content scrolls inside `@aziontech/ui/scroll-area` (`orientation="both"`, capped at a `320 px` max height so shorter snippets fit their content and taller ones scroll; with `fill` there is no cap and the block takes the height of the flex column it sits in). Lines never wrap (`whitespace-pre`); on narrow viewports the scroll region grows horizontally so long lines stay on one row.

**The shell is fluid: it takes the width its container gives it and never grows past it.** Long lines are a scroll, never a wider block, so the root is a size container (`@container`, i.e. inline-size containment) and its code width is invisible to the layout above it. Without that, the block's intrinsic width leaks upward: an `auto`-sized grid track or flex row (a one-column `grid` on mobile, a `md:grid-cols-2` panel below its breakpoint) sizes itself to the widest code line and the block overflows the viewport instead of scrolling, a consumer's `min-w-0` on the wrapper cannot fix it, because `min-width` is a floor on the intrinsic contribution, not a cap. In a block with no header, the copy control (a `CopyButton`, `variant="outline"` `size="small"`) is absolutely positioned on the non-scrolling content shell (`__content`) so it stays pinned top-right while lines scroll. **On a single-line block it centres on that row instead** (`data-single-line` on the anchor): the shell is 44 px, the control 28 px, so the `--spacing-sm` top inset would leave it 4 px below the line's own centre. Every line reserves the control's footprint at its end (`pe-11`, 44 px: the 28 px control, its 12 px inset and a 4 px gap). In a multi-line block the scroll area also stops short of the control (`me-10`), so no line scrolls under it. A one-line block drops that margin (`data-single-line` on the scroll area) so its row and hover fill reach the edge: the copy anchor turns transparent, a long line scrolls under the control's own opaque surface, and it scrolls clear at its end, so every character stays reachable. With `copyable` off (`data-copyable` absent on the root) the control is not rendered and lines reserve only `--spacing-sm` on their right.

- Computed diff: the common head and tail are trimmed, then the middle runs the Myers line diff; past 1,000 edits it falls back to the whole middle removed then added, so a rewrite stays linear. A 5,000-line pair with a few hundred edits diffs in a few milliseconds.

- Consumer attributes land on the root (`v-bind="$attrs"`), so a page-JSON scene can mark it `data-plain-ground` (RV-T2-1).

## Motion & Animations

| Trigger                                                                                                | Animation / Transition                                                                                                                      | Token (see `contributing/docs/TOKENS.md` § Animations)                              | Reduced-motion fallback                                                                                                             |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| tab change (indicator)                                                                                 | sliding pill via `transition-transform` on its class                                                                                        | `duration-moderate-02` · `ease-productive-entrance` (TOKENS.md § Motion primitives) | `motion-reduce:transition-none`                                                                                                     |
| tab panel change — a tab click, a controlled `value` change, or the active tab's `code` being replaced | content enters **line by line**: each row slides from the direction of travel + fades, `24ms` a line, the step capped at 12 lines           | `duration-moderate-02` · `ease-productive-entrance` (TOKENS.md § Motion primitives) | no line motion: the lines swap in one step (`motion-reduce:translate-none motion-reduce:opacity-100 motion-reduce:transition-none`) |
| tab panel height — on the same triggers as the panel change                                            | none: the shell takes the new panel's height in one step and the line entrance carries the motion, so no layout property animates (R1-F9-2) | —                                                                                   | —                                                                                                                                   |
| tab label hover                                                                                        | `transition-colors duration-fast-02 ease-productive-entrance`                                                                               | `duration-fast-02` · `ease-productive-entrance`                                     | `motion-reduce:transition-none`                                                                                                     |
| code line hover                                                                                        | `transition-opacity duration-fast-02 ease-productive-entrance` on row ghost layer (`--bg-hover`), none on added or removed lines            | `duration-fast-02` · `ease-productive-entrance` (TOKENS.md § Interactive states)    | `motion-reduce:transition-none`                                                                                                     |
| line entrance (`animateLines`)                                                                         | per-line slide from `-8px` + opacity, staggered `40ms`                                                                                      | `duration-moderate-02` · `ease-productive-entrance`                                 | no line motion: every line shows at once (`motion-reduce:translate-none motion-reduce:opacity-100 motion-reduce:transition-none`)   |

## Tokens

| Region                   | Token (TOKENS.md)                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------- |
| tab typography           | `.text-label-sm`                                                                       |
| filename typography      | `.text-label-code-sm`                                                                  |
| code typography          | `.text-label-code-sm`; `.text-label-code-md` at `size="medium"`                        |
| shell surface            | `var(--bg-surface)`                                                                    |
| filename bar surface     | `var(--bg-surface-raised)`                                                             |
| label header             | `.text-label-code-sm`, `var(--text-muted)`, `var(--border-default)` divider            |
| output shell / text      | `var(--bg-canvas)` · `var(--text-muted)`                                               |
| shell prompt `$ `        | `var(--code-syntax-line-number)`                                                       |
| border                   | `var(--border-default)`                                                                |
| tab strip surface        | `var(--bg-canvas)`                                                                     |
| tab indicator (pill)     | `var(--bg-surface)` fill · `var(--border-default)` hairline · `var(--shadow-sm)`       |
| text default / muted     | `var(--text-default)` / `var(--text-muted)`                                            |
| spacing                  | `var(--spacing-2xs)` / `var(--spacing-xs)` / `var(--spacing-sm)` / `var(--spacing-lg)` |
| shape                    | `var(--shape-control)` / `var(--shape-button)`                                         |
| ring                     | `var(--ring-color)`                                                                    |
| syntax keyword           | `var(--code-syntax-keyword)`                                                           |
| syntax string            | `var(--code-syntax-string)`                                                            |
| syntax function          | `var(--code-syntax-function)`                                                          |
| syntax type              | `var(--code-syntax-type)`                                                              |
| syntax punctuation       | `var(--code-syntax-punctuation)`                                                       |
| syntax identifier        | `var(--code-syntax-identifier)`                                                        |
| syntax comment           | `var(--code-syntax-comment)`                                                           |
| syntax line number       | `var(--code-syntax-line-number)`                                                       |
| diff removed row         | `var(--danger)`                                                                        |
| diff removed leading bar | `var(--danger-border)`                                                                 |
| diff removed marker      | `var(--danger-foreground)`                                                             |
| diff added row           | `var(--success)`                                                                       |
| diff added leading bar   | `var(--success-border)`                                                                |
| diff added marker        | `var(--success-foreground)`                                                            |
| highlighted row          | `var(--info)`                                                                          |
| highlighted leading bar  | `var(--info-border)`                                                                   |

One code size across the code components (CodeBlock, CodeEditor, LogViewer, Trace and the docs source viewer): code text and line numbers are 12 px Roboto Mono (`--text-body-code-sm-font-size`, set by `.text-body-code-sm` or `.text-label-code-sm`), never a raw size. The one second step is `size="medium"` (14 px), for chat answers (OD-1129-14). A file name in a header or tab is code too (`.text-label-code-sm`, `var(--text-muted)` or `var(--text-default)`); a tab that names a choice (npm, pnpm) is a label (`.text-label-sm`).

## Theme gaps

| Gap                                                                                                                                                                                                      | Shipped instead                                                                                                                                                                                                                                           | Why                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The Figma Language switcher frame ([4567:33761](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-33761)) draws the active tab as a 2 px underline on a `var(--bg-surface)` strip. | A sliding **pill**: the strip steps down to `var(--bg-canvas)` and the active tab carries `var(--bg-surface)` — the code surface itself — under a `var(--border-default)` hairline and `var(--shadow-sm)`, behind a sentence-case `.text-label-sm` label. | The pill ties the tab to the panel it opens (the active tab _is_ the surface below it), which an underline on the same fill cannot say; and it is the anatomy the docs layer's reference reads as. The motion is unchanged — the same measured `transform` / `width` slide, only the indicator's shape and fill differ. Figma frame to be updated to match; raise with design before the next spec revision. |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-offset` on the tabs and `focus-ring-inset` on the scrollable code area
- Keyboard map: `Tab` focuses tabs and copy; `ArrowLeft`/`ArrowRight`/`Home`/`End` move between tabs; `Enter`/`Space` activates tab; copy uses `Enter`/`Space` on the CopyButton (native `<button>`); when focus is in the code scroll region, `ArrowUp`/`ArrowDown`/`PageUp`/`PageDown`/`Home`/`End` scroll vertically and `ArrowLeft`/`ArrowRight` scroll horizontally via ScrollArea.
- ARIA: tab list uses `role="tablist"` when visible; tabs use `role="tab"` with `aria-selected`; panel uses `role="tabpanel"` with `aria-labelledby`. Tab and panel ids come from `useId()` (`<uid>-tab-<index>`, one `<uid>-panel`), so two tabbed blocks on one page never share an id and a tab value with spaces is still a valid id; only the selected tab carries `aria-controls`, pointing at the one rendered panel; copy uses CopyButton `ariaLabel` (forwarded to its inner IconButton); diff `+`/`-` markers are `aria-hidden="true"` and every added or removed line also carries a visually hidden `Added` / `Removed` so the change is read, not only seen. In the split view each column is a named `group` (`Original`, `Modified`) and a focusable scroll region (`tabindex="0"`, the same focus ring) so its long lines scroll from the keyboard.
- Contrast ≥4.5:1 for code text on surface, including syntax token colors and diff/highlight row backgrounds in light and dark. Row backgrounds for `added`, `removed` and `highlighted` are the feedback fills at 40% (`bg-(--success)/40`, `bg-(--danger)/40`, `bg-(--info)/40`): at full strength the light fills (`--danger` `#F3A5A5`, `--info` `#99C9FF`) put the line numbers and the `function` and `type` syntax colours under 4.5:1 (3.93:1 for a line number on a removed row); at 40% every syntax colour clears 4.5:1 in light and dark (the lowest, the light `function` orange `#B03C02` on a removed row, is 4.6:1).
- `motion-reduce:transition-none` on the indicator and `motion-reduce:translate-none motion-reduce:opacity-100 motion-reduce:transition-none` on the lines; the transitions live in the classes, never in an inline `transition`, so the fallback wins. The staggers are fractions of `duration-moderate-02` (`24ms` is a tenth, `40ms` a sixth); only the per-line `transition-delay` is inline.
- Under `prefers-reduced-motion` the block runs no line motion at all, on entrance (`animateLines`) and on a tab swap: every line renders fully visible immediately.
- Copy control uses CopyButton `size="small"` (28×28 px).
- WAI-ARIA patterns: `tabs`.

## Internationalization

| Key                   | English source | Override prop   |
| --------------------- | -------------- | --------------- |
| `codeBlock.copy`      | Copy code      | `copyAriaLabel` |
| `codeBlock.output`    | Output         | `title`         |
| `codeBlock.added`     | Added          | —               |
| `codeBlock.removed`   | Removed        | —               |
| `codeBlock.original`  | Original       | —               |
| `codeBlock.modified`  | Modified       | —               |
| `codeBlock.plainText` | Text           | —               |

- Formatting: line numbers are zero-padded digits; code is user data and is never translated.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: none mirror.
- Keyboard: `ArrowRight`/`ArrowLeft` move between the file tabs, swapped under `dir="rtl"` (`logicalArrowKey`); the tab indicator is anchored with a physical `left: 0` and moved by `offsetLeft`.
- Motion: the panel slide between tabs mirrors (`rtl:` flips the `translate-x` presets).
- User data: code lines render `dir="ltr"`, and so does the content shell that holds the floating copy, so under `dir="rtl"` the copy stays at the end of the line and never covers its start. While the copy floats (`data-copy-gutter`) the scroll area stops short of it (`me-10`) and every line keeps its width free at its end (`pe-11`); a one-line block keeps it free on the line only (`data-single-line`); a copy in the label header needs no gutter.

## Responsive

- Container queries: the root is a size container (`@container`), so long lines scroll inside the block instead of widening the layout above it.
- Narrow (≤ 640 px or a narrow container): the shell takes the container width; lines never wrap and scroll horizontally inside `scroll-area`; the tab strip keeps one row and scrolls sideways when its tabs are wider than the block (`data-scrollable`), with the selected or focused tab brought into view. The split view halves the width, so it suits wide containers; `unified` is the narrow form. Below `var(--container-sm)` of block width the lines keep a `var(--spacing-sm)` inline inset instead of `var(--spacing-lg)`, so a phone shows more of each line, and the label bar starts on that same inset. A one-line block with no header (an install command) keeps its copy control floating at the end of the row: on a phone a long command runs under the control and shows on either side of it, and scrolling to the end of the line brings the last character clear of it.
- Touch: the tab strip, the file name bar and the label header are 40 px tall, 48 px on a coarse pointer; tabs are 32 px tall and answer across 44 px, and each tab carries a `data-slot="touch-target"` layer that a scaled-down `ConsoleMockup` frame scales back up; the layer is narrowed by the frame's scale first, so it grows only in height and never takes a neighbouring tab's taps. The copy control is a 28 px CopyButton with its own touch target.
- Reflow: no page-level horizontal scroll at 320 px; the code region scrolls on its own (code is an allowed two-dimensional exception, WCAG 1.4.10).

## Performance

- Bundle budget: the `code-block` entry in `.size-limit.json` (initial chunk; the line diff is part of the entry; no dependency).
- Runtime budget: above 300 lines the panel mounts lines in chunks of 100 as they scroll near view (unmounted chunks keep an estimated 24 px per line), so a 5,000-line file mounts and switches tabs within the `code-block-5k-lines` budget of `perf-budgets.json`; a 5,000-line pair mounts as a split diff and switches to unified within `code-block-diff-5k-lines`. Both views mount their rows in chunks. Copy always copies the whole file.
- Heavy parts: the highlighter is a small in-house tokeniser; no editor or highlighting library.

## Examples

- Default: language switcher: two tabs, `fileName` on each tab, JavaScript sample, copy affordance (Figma: Language Switcher).
- Output: what a command prints, on its own: `type="output"` draws the block flat and muted under an "Output" label, with no copy control unless `copyable` turns it on.
- Sizes: one snippet at `small` and `medium`.
- WithTabIcons: one tab per coding agent, each opening its own config file with the agent mark beside its name.
- WithFileName: single tab with `fileName` and no tab header (Figma: Show filename).
- WithDiff: single tab with `lineChanges` for added/removed rows (Figma: Diff).
- ComputedDiff: composite: one cache configuration before and after, passed as `original` and `code`, shown unified and split (`diffView`); justified because the computed diff and the split view are rendered surfaces no other example shows.
- SplitDiff: the same computed diff with `diff-view="split"`, for a wide review pane: the original and the modified file side by side, each change paired line for line.
- WithHighlightedLine: single tab with `highlightedLine={6}` (Figma: Highlighted).
- Shell: single tab with `language: 'bash'`; justified because the command tokeniser is a distinct rendered surface from the expression one (program, flags, operator hand-off, expansion, trailing comment) that no JavaScript sample exercises.
- WithoutLineNumbers: same Default sample with `show-line-numbers` off.
- Borderless: Default sample with `bordered={false}`; the outer card border is dropped so the block sits flush inside a surface that already frames it.
- SingleLine: one `bash` line passed as `code` + `language` (the single-snippet API), no tabs and no filename bar: the one form of a command, a language bar with the copy control over an unnumbered line.
- Fill: a CSS file with `fill` and `bordered={false}` in a fixed-height pane; justified because `fill` is a distinct geometry (no height cap, the block takes the column) and the stylesheet grammar is a distinct tokeniser no other example exercises.
- WithoutCopy: same Default sample with `copyable={false}`; the copy control is not rendered and lines reserve only `--spacing-sm` on their right.
- WithAnimatedLines: single tab with `animateLines={true}` for staggered website entrance.
- UnevenTabs: two tabs whose snippets have different line counts; the only geometry where the shell's height changes on a swap, so it is what exercises the height change and the per-line entrance together.
- CommandAndOutput: a `$ `-prompted `curl -I` command ("Shell" header) and, under it, a second block with `type="output"` holding `HTTP/2 200`; justified because the label header and the output type are two rendered surfaces no other example shows, and they are the docs pattern for a command and what it prints.
- Page JSON: a `CodeBlock` scene with a function in a `console-showcase-section` entry with `texture: "none"`, rendered by `SitePage`, with the JSON shown. Justified: the site channel.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
