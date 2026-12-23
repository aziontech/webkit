# Code Block examples

> Every example of [Code Block](../code-block.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Types](#types) · [Sizes](#sizes) · [Icons](#icons) · [Content](#content) · [Layout](#layout) · [Behavior](#behavior) · [Compositions](#compositions)

## Types

### Default

Code a reader runs or reads, in more than one language, such as one function in JavaScript and TypeScript: two tabs over a filename bar, with syntax highlighting, line numbers and copy. `type="code"` is the default.

File: `examples/code-block/default.vue`

### Output

What a command prints, on its own: `type="output"` draws the block flat and muted under an "Output" label, with no copy control unless `copyable` turns it on.

File: `examples/code-block/output.vue`

## Sizes

### Sizes

The whole scale side by side: `size="small"` (12 px code on 20 px rows, the default) for docs pages, and `size="medium"` (14 px on 22 px rows) for a chat answer.

File: `examples/code-block/sizes.vue`

## Icons

### With tab icons

One tab per coding agent, each opening its own config file with the agent mark beside its name. The `tab-icon` slot receives the tab, so the mark is chosen from `tab.value`; the marks are drawn as a mask, so they take the tab text colour in both themes.

File: `examples/code-block/with-tab-icons.vue`

## Content

### With file name

One snippet that lives in a known file: a raised filename bar names it, with no tab header.

File: `examples/code-block/with-file-name.vue`

### With diff

A change you describe line by line: the active tab’s `lineChanges` draws added and removed markers per line.

File: `examples/code-block/with-diff.vue`

### Computed diff

Two versions of one file, such as a cache configuration before and after an edit: pass them as `original` and `code` and the block computes the line diff itself. The unified view, the default, lists the removed lines before the added ones, each numbered on its own side.

File: `examples/code-block/computed-diff.vue`

### Split diff

The same computed diff with `diff-view="split"`, for a wide review pane: the original and the modified file side by side, each change paired line for line. Below 640 px of content it draws unified.

File: `examples/code-block/split-diff.vue`

### With highlighted line

A walkthrough that points at one line: `highlightedLine` gives it an info background and a leading bar.

File: `examples/code-block/with-highlighted-line.vue`

### Shell

A CLI snippet, under `language: "bash"`; `sh`, `shell`, `zsh` and `console` resolve here too. A command line is read as one: the first word is the program being run, flags modify it, an operator hands off to the next program, and the rest is data. It uses the same code-syntax palette as JavaScript, with no new syntax token.

File: `examples/code-block/shell.vue`

## Layout

### Without line numbers

A short snippet where line numbers add nothing: the same language switcher with the gutter hidden.

File: `examples/code-block/without-line-numbers.vue`

### Borderless

A block inside a surface that already frames it: `:bordered="false"` drops the outer card border. Internal dividers stay. A flush block with one snippet also has no language bar, because its host names it.

File: `examples/code-block/borderless.vue`

### Single line

One command to copy. The bar names it Shell and holds the copy control, and the command sits under it with no line number. Every command looks like this one: do not hide the bar or draw the command in a row of your own.

File: `examples/code-block/single-line.vue`

### Fill

A block inside a pane of fixed height, here 384 px: `fill` with `:bordered="false"` takes the pane’s height instead of stopping at 320 px. The CSS grammar colours the stylesheet’s selectors, properties, at-rules and values.

File: `examples/code-block/fill.vue`

## Behavior

### Without copy

A decorative block nobody copies from: `:copyable="false"` removes the copy control from the language switcher.

File: `examples/code-block/without-copy.vue`

### With animated lines

A website layout where the code enters line by line: `animateLines` staggers the entrance.

File: `examples/code-block/with-animated-lines.vue`

### Uneven tabs

Tabs that hold a different number of lines, the only case where the block changes height on a swap. The block takes the new height in one step while the new snippet enters line by line; give the tabs snippets of similar length when the page under it must not move.

File: `examples/code-block/uneven-tabs.vue`

## Compositions

### Command and output

A docs command and what it prints, as two blocks. The command block is titled "Shell" by its label header and copies only the command (the `$ ` prompt is drawn, not copied); the printout sits in a second, muted block with `type="output"`, labelled "Output" and without a copy control.

File: `examples/code-block/command-and-output.vue`

### Page JSON

A code sample on a marketing page, with no code: `CodeBlock` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so nothing is painted behind it) and `SitePage` renders the entry.

File: `examples/code-block/page-entry.vue`
