---
title: "Code Block"
description: "Use CodeBlock to show code, config or JSON the person reads or copies, including read-only diffs (a tab's `original`); for code the person edits use CodeEditor, and for build, deploy or runtime log lines use LogViewer."
import: "@aziontech/ui/code-block"
structure: monolithic
stability: ga
url: https://design.azion.run/components/code-block
md_url: https://design.azion.run/components/code-block.md
json_url: https://design.azion.run/components/code-block.json
---

# Code Block

> Use CodeBlock to show code, config or JSON the person reads or copies, including read-only diffs (a tab's `original`); for code the person edits use CodeEditor, and for build, deploy or runtime log lines use LogViewer. Read-only code viewer for docs, API examples, and configuration previews. Supports four layouts that share one monolithic shell: 1.

- Import: `import CodeBlock from '@aziontech/ui/code-block'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [code-block.json](code-block.json)

**Language switcher** ([4567:33761](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-33761)): tabbed snippets with a sliding pill, optional filename bar, syntax highlighting, and copy. 2. **Show filename** ([4567:30198](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-30198)): single snippet with a raised filename bar (language icon + name), no tabs. 3. **Diff** ([4567:29012](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-29012)): per-line added/removed markers (`+`/`-`), semantic row backgrounds, and a 2 px leading bar; no tabs or filename bar. 4. **Highlighted line** ([4567:31473](https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=4567-31473)): one active line with info background and leading bar; no tabs or filename bar. Two more regions serve docs: a **label header**, a 40 px bar naming the block (`</>` + "Shell", "JavaScript", from the active tab's label or the language's readable name, or `title`) when `showLabel` is on and there is no tab strip or filename bar, and the **output** type (`type="output"`): what a command prints, drawn flat in `--text-muted` on `--bg-canvas` under an "Output" label, with no copy control by default. A command block and its output are always two blocks. The **label header holds the copy control** at its end, and so does the tab strip, or the filename bar when there is one, so the control never covers the first lines of code on a phone (`data-copy-gutter` marks the root only while the block has no header at all and the copy sits in a column of its own at the end of the code instead, so no line runs under it; a one-line block is the exception: its row runs the full width under the copy, so the row's hover fill reaches the edge, and the line keeps the copy's width free at its end, so short code never sits under the control, and a longer line fades out just before the copy while it scrolls, so no word shows under or past the control) and is `sticky` at the top of the nearest scroller, so a long block keeps its language and copy in view. Its divider shows only when `bordered`; unbordered, header and code share one fill (the `StreamingResponse` look). The other regions render conditionally from tab data. Tab header appears when `tabs.length > 1`. Filename bar appears when the active tab sets `fileName`. Diff and highlight decorations come from `lineChanges` and `highlightedLine` on the active tab. **Syntax highlighting** is driven by the active tab's `language` and resolves to one of these tokenisers, all of which emit the same seven token types (`keyword`, `string`, `function`, `type`, `punctuation`, `identifier`, `comment`) so every language shares the one `--code-syntax-*` palette:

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
    show-label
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

**Three ways in**. Markdown writes a code fence, which renders `DocCodeGroup`. From the site's page JSON it is the `CodeBlock` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it); the props are data (`code`, `language`, `title`, `tabs`), and the `tab-icon` slot and the events stay Vue.

## When to use

- Read-only code in docs, API examples or configuration previews that readers copy from.
- The same snippet in several languages, switched by tabs (one `tabs` entry per language).
- Showing a change as a diff (`lineChanges`) or pointing at one line (`highlightedLine`) on the active tab.
- Showing what changed between two versions of a file (a configuration before and after a deploy, the code a release replaces) by passing the previous version as the tab's `original`: the block computes the line diff itself and draws it unified or side by side (`diffView`).

## When not to use

- The content is build or deploy output with timestamps and log levels: use `log-viewer`.
- It is a marketing band that pairs a claim with its code: use `feature-scroll-section` with code items.
- It is a terminal session of CLI commands on a product page: use `cli-terminal-section`.
- You only need to copy one short value (a token, an ID) without showing a block: use `copy-button`.
- The reader edits the new version beside the old one: use `code-editor` in diff mode. A read-only diff is always this block with `original`, never a read-only code editor.

## Do

- Put the source on each tab's `code`. There is no top-level `code` prop, and a tab without a `value` or a `code` is dropped.
- Set `language` on every tab. JavaScript/TypeScript, shell, HCL, GraphQL, Markdown, JSON/JSONC, SQL, Python, CSS (SCSS, Less) and markup (Vue, HTML, XML, SVG) are tokenised; anything else, and a block with no `language`, renders as flat text with its line comments marked (a `#` or `//` line comment takes the comment colour), and its label header reads `codeBlock.plainText` ("Text").
- Use `default-value` for the initial tab, and `v-model` only when something outside the block must follow the selected tab.
- Prefer `original` to a hand-written `lineChanges` list whenever both versions are at hand: the diff stays right when either version changes. Keep `unified` in narrow columns and use `split` where the block has room for two columns of code.
- Set `:copyable="false"` on decorative blocks, and `:bordered="false"` when the block sits inside a surface that already frames it.
- Keep `animate-lines` for marketing layouts; leave it off in docs and console screens.
- Do: keep a command block to what the reader runs, the copy control copies exactly that. Put what it prints in a second block with `type="output"` (or in prose).
- Don't: write expected output into the command, as a `# HTTP/2 200` comment or as unprompted lines after a `$ ` prompt, the reader pastes it into the terminal. The `azion-ui/no-output-in-command` lint warns on it.
- Do: set `fill` and `:bordered="false"` when the block reads a whole file in a pane that has its own height (a source viewer, a full-page diff); the block then takes the pane's height instead of stopping at 320 px.
- Do: turn `show-label` on in docs (`DocCodeGroup` does by default) so every block is titled with its language; set `title` only when the language name is not the right title.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `border` is now `bordered`.
- `value` is now `modelValue`.
- `lineNumbers` is now `showLineNumbers`.
- `kind` is now `type`.

## Related

- [copy-button](copy-button.md): the copy control CodeBlock embeds; use it alone for one-line values.
- [code-editor](code-editor.md): the editable surface; its diff mode is for editing beside an original, while a read-only diff is this block.
- [log-viewer](log-viewer.md): terminal-style viewer for CI and deploy logs.
- [feature-scroll-section](feature-scroll-section.md): page section whose steps can each pin a code sample (`code`).
- [scroll-area](scroll-area.md): the scroll container the code region runs in.

## API

Props, events and slots, with their types and defaults: [code-block/api.md](code-block/api.md).

- Props: `tabs`, `defaultValue`, `code`, `language`, `showLineNumbers`, `copyAriaLabel`, `copyable`, `type`, `showLabel`, `title`, `animateLines`, `bordered`, `diffView`, `size`, `fill`, `modelValue`
- Events: `copy`
- Slots: `tab-icon`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string \| undefined` | `undefined` | `update:modelValue` | Active tab `value` via `defineModel`. While unbound (`undefined`) the block is uncontrolled: it starts at `defaultValue`, else the first tab. |

## States

- Visual states: `default`, `hover`, `focus-visible` on tabs and copy control
- `data-split` on the panel when the active tab with an `original` draws side by side. A `split` diff draws unified while the content is narrower than 640px (an unmeasured block, as in the server render, draws split)
- `data-disabled` not used (tabs are not disabled in v2)
- `data-copy-gutter` on the root while the copy control floats over the code (no label header, tab strip or filename bar); the scroll area and every line keep its width free, except in a one-line block (`data-single-line` on the scroll area and on the copy anchor, which then drops its fill), where the scroll area spans the full width, only the line keeps the copy's width free, and a cover in the block's own fill, pinned to the end of the view with a 24px fade, hides the code that runs under the copy
- `data-size` on the root mirrors `size`; `medium` sets code lines and line numbers to `.text-label-code-md`; headers and tabs keep their size
- `data-fill` on the root mirrors `fill`; the content shell drops its height cap and grows with the column, the panel takes at least the scroll area's height, and a split diff's two sides run to its bottom

#### Layout rules (derived from Figma)

| Region | Visible when |
| --- | --- |
| Tab header (`CodeBlockHeader`, 40 px strip: a 32 px tab over a 4 px inset) | `tabs.length > 1` |
| Filename bar (`FileName`, 40 px) | active tab has `fileName` |
| Label header (40 px, the icon of the file a `title` names, else the language icon (`az az-code` when the language has none) / `az az-align-left` + label, copy at the end, sticky) | no tab strip, no `fileName`, and `showLabel`, `title` or `type="output"` |
| Diff gutter (`+`/`-` + 8 px spacer on unchanged lines) | active tab `lineChanges.length > 0`, or the active tab has an `original` |
| Unified diff (removed lines from `original` before the added lines of `code` in each change, numbered on their own side) | active tab has an `original` and `diffView="unified"` |
| Split diff (two columns, Original and Modified, rows aligned, a change paired line for line) | active tab has an `original` and `diffView="split"` |
| Line highlight (info background + 2 px leading bar) | active tab `highlightedLine` is set |

When only one tab is provided and it has no `fileName`, the shell is code content + copy only (minimal block). With a tab strip or a filename bar the copy control (`variant="ghost"` `size="small"`) sits at the end of that header row, the filename bar first.

Code content scrolls inside `@aziontech/ui/scroll-area` (`orientation="both"`, capped at a `320 px` max height so shorter snippets fit their content and taller ones scroll; with `fill` there is no cap and the block takes the height of the flex column it sits in). Lines never wrap (`whitespace-pre`); on narrow viewports the scroll region grows horizontally so long lines stay on one row.

**The shell is fluid: it takes the width its container gives it and never grows past it.** Long lines are a scroll, never a wider block, so the root is a size container (`@container`, i.e. inline-size containment) and its code width is invisible to the layout above it. Without that, the block's intrinsic width leaks upward: an `auto`-sized grid track or flex row (a one-column `grid` on mobile, a `md:grid-cols-2` panel below its breakpoint) sizes itself to the widest code line and the block overflows the viewport instead of scrolling, a consumer's `min-w-0` on the wrapper cannot fix it, because `min-width` is a floor on the intrinsic contribution, not a cap. In a block with no header, the copy control (a `CopyButton`, `variant="outline"` `size="small"`) is absolutely positioned on the non-scrolling content shell (`__content`) so it stays pinned top-right while lines scroll. **On a single-line block it centres on that row instead** (`data-single-line` on the anchor): the shell is 44 px, the control 28 px, so the `--spacing-sm` top inset would leave it 4 px below the line's own centre. Every line reserves the control's footprint at its end (`pe-11`, 44 px: the 28 px control, its 12 px inset and a 4 px gap). In a multi-line block the scroll area also stops short of the control (`me-10`), so no line scrolls under it. A one-line block drops that margin (`data-single-line` on the scroll area) so its row and hover fill reach the edge: the copy anchor turns transparent, a long line scrolls under the control's own opaque surface, and it scrolls clear at its end, so every character stays reachable. With `copyable` off (`data-copyable` absent on the root) the control is not rendered and lines reserve only `--spacing-sm` on their right.

- Computed diff: the common head and tail are trimmed, then the middle runs the Myers line diff; past 1,000 edits it falls back to the whole middle removed then added, so a rewrite stays linear. A 5,000-line pair with a few hundred edits diffs in a few milliseconds.

- Consumer attributes land on the root (`v-bind="$attrs"`), so a page-JSON scene can mark it `data-plain-ground`.

## Accessibility

- Keyboard map: `Tab` focuses tabs and copy; `ArrowLeft`/`ArrowRight`/`Home`/`End` move between tabs; `Enter`/`Space` activates tab; copy uses `Enter`/`Space` on the CopyButton (native `<button>`); when focus is in the code scroll region, `ArrowUp`/`ArrowDown`/`PageUp`/`PageDown`/`Home`/`End` scroll vertically and `ArrowLeft`/`ArrowRight` scroll horizontally via ScrollArea.
- ARIA: tab list uses `role="tablist"` when visible; tabs use `role="tab"` with `aria-selected`; panel uses `role="tabpanel"` with `aria-labelledby`. Tab and panel ids come from `useId()` (`<uid>-tab-<index>`, one `<uid>-panel`), so two tabbed blocks on one page never share an id and a tab value with spaces is still a valid id; only the selected tab carries `aria-controls`, pointing at the one rendered panel; copy uses CopyButton `ariaLabel` (forwarded to its inner IconButton); diff `+`/`-` markers are `aria-hidden="true"` and every added or removed line also carries a visually hidden `Added` / `Removed` so the change is read, not only seen. In the split view each column is a named `group` (`Original`, `Modified`) and a focusable scroll region (`tabindex="0"`, the same focus ring) so its long lines scroll from the keyboard.
- Under `prefers-reduced-motion` the block runs no line motion at all, on entrance (`animateLines`) and on a tab swap: every line renders fully visible immediately.
- Copy control uses CopyButton `size="small"` (28×28 px).
- WAI-ARIA patterns: `tabs`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: none mirror.
- Keyboard: `ArrowRight`/`ArrowLeft` move between the file tabs, swapped under `dir="rtl"` (`logicalArrowKey`); the tab indicator is anchored with a physical `left: 0` and moved by `offsetLeft`.
- Motion: the panel slide between tabs mirrors (`rtl:` flips the `translate-x` presets).
- User data: code lines render `dir="ltr"`, and so does the content shell that holds the floating copy, so under `dir="rtl"` the copy stays at the end of the line and never covers its start. While the copy floats (`data-copy-gutter`) the scroll area stops short of it (`me-10`) and every line keeps its width free at its end (`pe-11`); a one-line block keeps it free on the line only (`data-single-line`); a copy in the label header needs no gutter.

## Responsive

- Container queries: the root is a size container (`@container`), so long lines scroll inside the block instead of widening the layout above it.
- Narrow (≤ 640 px or a narrow container): the shell takes the container width; lines never wrap and scroll horizontally inside `scroll-area`; the tab strip keeps one row. The split view halves the width, so it suits wide containers; `unified` is the narrow form. Below `var(--container-sm)` of block width the lines keep a `var(--spacing-sm)` inline inset instead of `var(--spacing-lg)`, so a phone shows more of each line. A one-line block with no header (an install command) keeps its copy control floating at the end of the row: on a phone a long command runs under the control and shows on either side of it, and scrolling to the end of the line brings the last character clear of it.
- Touch: tabs are 32 px tall inside the 40 px strip (44 px on a coarse pointer), and each tab carries a `data-slot="touch-target"` layer that a scaled-down `ConsoleMockup` frame scales back up; the layer is narrowed by the frame's scale first, so it grows only in height and never takes a neighbouring tab's taps. The copy control is a 28 px CopyButton with its own touch target.
- Reflow: no page-level horizontal scroll at 320 px; the code region scrolls on its own (code is an allowed two-dimensional exception, WCAG 1.4.10).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `codeBlock.copy` | Copy code | `copyAriaLabel` |
| `codeBlock.output` | Output | `title` |
| `codeBlock.added` | Added | — |
| `codeBlock.removed` | Removed | — |
| `codeBlock.original` | Original | — |
| `codeBlock.modified` | Modified | — |
| `codeBlock.plainText` | Text | — |

- Formatting: line numbers are zero-padded digits; code is user data and is never translated.

## Examples

19 examples: Default, Output, Sizes, With tab icons, With file name, With diff, Computed diff, Split diff, With highlighted line, Shell, Without line numbers, Borderless, Single line, Fill, Without copy, With animated lines, Uneven tabs, Command and output, Page JSON. Each one with its summary and code: [code-block/examples.md](code-block/examples.md).
