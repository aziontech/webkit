---
title: "Doc Code Group"
description: "One or more code samples of the same thing in different languages or package managers, rendered on `CodeBlock` so the docs inherit its header, copy control and syntax surface."
import: "@aziontech/ui/doc-code-group"
structure: monolithic
stability: ga
url: https://design.azion.run/components/doc-code-group
md_url: https://design.azion.run/components/doc-code-group.md
json_url: https://design.azion.run/components/doc-code-group.json
---

# Doc Code Group

> One or more code samples of the same thing in different languages or package managers, rendered on `CodeBlock` so the docs inherit its header, copy control and syntax surface. One sample renders a block titled by a label header (the sample label, else the language's readable name: Shell, JavaScript, JSON); several render the joined tab strip. A sample's `output` (what its command prints) renders as a separate muted "Output" block under it, with no copy control, so the command block holds only what the reader runs.

- Import: `import DocCodeGroup from '@aziontech/ui/doc-code-group'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX)
- API as JSON: [doc-code-group.json](doc-code-group.json)

## Usage

```vue
<script setup>
  import DocCodeGroup from '@aziontech/ui/doc-code-group'
</script>

<template>
  <DocCodeGroup
    :samples="[
      { label: 'npm', language: 'bash', code: 'npm install @aziontech/ui' },
      { label: 'pnpm', language: 'bash', code: 'pnpm add @aziontech/ui' }
    ]"
  />
</template>
```

## When to use

- The same install command for npm, pnpm and yarn.
- The same request in cURL, JavaScript and Python.

## When not to use

- For unrelated snippets: use one `CodeBlock` each.
- For prose that differs per platform: use `Tabs`.

## Do

- Label each sample with what differs (the language or the tool), not with "Example". With one sample, leave `label` empty: the header names the language.
- Keep the same order across a page.
- Do: set `language` on every sample, so the header reads "Shell" or "JavaScript" and the code is highlighted.
- Do: keep `code` to what the reader runs or pastes; the copy control copies exactly that. A leading `$ ` prompt is drawn but never copied.
- Do: put what the command prints in the sample's `output` (`{ language: 'bash', code: 'curl -I https://<your-azion-domain>', output: 'HTTP/2 200' }`), or say it in prose.
- Do: show a standalone printout (a deploy log) with `type="output"`.
- Don't: write output into `code`, never `curl -I https://example.com\n# HTTP/2 200`, never `$ azion version\nAzion CLI 4.23.0`. The lint `azion-ui/no-output-in-command` warns on it.
- Don't: turn the label header off on a docs page.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `type`.

## Related

- `CodeBlock`: the surface it renders on.
- `Tabs`: alternatives that are prose, not code.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `samples` | `DocCodeGroupSample[]` | `[]` | The samples, in tab order: `{ label?, language?, fileName?, code, output? }`. One renders a plain block, several render a joined tab strip; none renders nothing. |
| `showLineNumbers` | `boolean` |  | Shows the line-number gutter. Unset, it follows `CodeBlock`: code of two lines or more shows it; a command, an output and a single line do not. |
| `showLabel` | `boolean` | `true` | Shows the label header (the sample label or the language name) on a single sample. |
| `type` | `'code' \| 'output'` | `'code'` | What the samples hold: `code` the reader runs, or `output` — what a command prints — drawn muted under an "Output" label, without a copy control. |

## States

- Visual states: from `CodeBlock` (tab selection, copied, label header, output type).
- Output: the active sample's `output` renders a second `CodeBlock` (`type="output"`, test id `${testId}__output`) under the code block (`${testId}__code`), `--spacing-xs` apart; switching tabs swaps it.
- `data-doc-block` and `data-doc-chrome` put it on the block rung and stop prose rules at its edge.

## Accessibility

- Tabs, copy button and announcements come from `CodeBlock`.
- A tab label falls back to the language's readable name, then to the sample position.

## Right-to-left

- Layout: code stays left-to-right inside `CodeBlock`; the strip follows the page direction.

## Responsive

- Long lines scroll inside the block, never the page.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use a single sample for one command: it renders a code block titled by its language ("Shell") with its copy control.

File: `examples/doc-code-group/default.vue`

### Content

#### Group

Use several samples when the same step differs by tool, such as one install command for three package managers: they join in one tab strip labelled by what differs.

File: `examples/doc-code-group/group.vue`

#### With output

Use a sample's `output` to show what a command prints: `code` holds only the `curl` the reader runs, and `output` renders under it as a muted "Output" block with no copy control.

File: `examples/doc-code-group/with-output.vue`
