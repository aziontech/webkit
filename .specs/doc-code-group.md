---
name: doc-code-group
category: docs
structure: monolithic
status: implemented
spec_version: 7
template: 2
checksum: b39aa48bd14edb9c4f21fef69f73cc45c311f35c0924fc72d2423b3d2d2149cd
created: 2026-11-11
last_updated: 2026-12-28
---

# DocCodeGroup — Component Spec

## Purpose

One or more code samples of the same thing in different languages or package managers, rendered on `CodeBlock` so the docs inherit its header, copy control and syntax surface. One sample renders a block titled by a label header (the sample label, else the language's readable name: Shell, JavaScript, JSON); several render the joined tab strip. A sample's `output` (what its command prints) renders as a separate muted "Output" block under it, with no copy control, so the command block holds only what the reader runs.

## When to use

- The same install command for npm, pnpm and yarn.
- The same request in cURL, JavaScript and Python.

## When NOT to use

- For unrelated snippets: use one `CodeBlock` each.
- For prose that differs per platform: use `Tabs`.

## Related

- `CodeBlock`: the surface it renders on.
- `Tabs`: alternatives that are prose, not code.

## Best practices

- Label each sample with what differs (the language or the tool), not with "Example". With one sample, leave `label` empty: the header names the language.
- Keep the same order across a page.
- Do: set `language` on every sample, so the header reads "Shell" or "JavaScript" and the code is highlighted.
- Do: keep `code` to what the reader runs or pastes; the copy control copies exactly that. A leading `$ ` prompt is drawn but never copied.
- Do: put what the command prints in the sample's `output` (`{ language: 'bash', code: 'curl -I https://<your-azion-domain>', output: 'HTTP/2 200' }`), or say it in prose.
- Do: show a standalone printout (a deploy log) with `type="output"`.
- Don't: write output into `code`, never `curl -I https://example.com\n# HTTP/2 200`, never `$ azion version\nAzion CLI 4.23.0`. The lint `azion-ui/no-output-in-command` warns on it.
- Don't: turn the label header off on a docs page.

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

## Props

| Prop              | Type                   | Default  | Required | JSDoc                                                                                                                                                             |
| ----------------- | ---------------------- | -------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `samples`         | `DocCodeGroupSample[]` | `[]`     | false    | The samples, in tab order: `{ label?, language?, fileName?, code, output? }`. One renders a plain block, several render a joined tab strip; none renders nothing. |
| `showLineNumbers` | `boolean`              | —        | false    | Shows the line-number gutter. Unset, it follows `CodeBlock`: code of two lines or more shows it; a command, an output and a single line do not.                   |
| `showLabel`       | `boolean`              | `true`   | false    | Shows the label header (the sample label or the language name) on a single sample.                                                                                |
| `type`            | `'code' \| 'output'`   | `'code'` | false    | What the samples hold: `code` the reader runs, or `output` — what a command prints — drawn muted under an "Output" label, without a copy control.                 |

`DocCodeGroupSample` is `{ label?, language?, fileName?, code, output? }`: `label` falls back to the language's readable name; `output` is what `code` prints, drawn in its own "Output" block under the sample while that sample is the active tab.

The defaults are the ones of `CodeBlock`, so a sample looks the same through either: the label bar is always there and the line numbers follow the content. `samples` is this component's name for `CodeBlock`'s `tabs`, after Mintlify's `CodeGroup`.

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: from `CodeBlock` (tab selection, copied, label header, output type).
- Output: the active sample's `output` renders a second `CodeBlock` (`type="output"`, test id `${testId}__output`) under the code block (`${testId}__code`), `--spacing-xs` apart; switching tabs swaps it.
- `data-doc-block` and `data-doc-chrome` put it on the block rung and stop prose rules at its edge.

## Motion & Animations

_none_

## Tokens

| Region | Token (TOKENS.md) |
| ------ | ----------------- |
| all    | From `CodeBlock`. |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Tabs, copy button and announcements come from `CodeBlock`.
- A tab label falls back to the language's readable name, then to the sample position.

## Internationalization

- Built-in strings: the "Output" label, from `CodeBlock`'s catalog group (`codeBlock.output`, en / pt-BR / es). Every other visible string is content and arrives through props.

## Right-to-left

- Layout: code stays left-to-right inside `CodeBlock`; the strip follows the page direction.
- Keyboard: unchanged.

## Responsive

- Long lines scroll inside the block, never the page.

## Performance

- Bundle budget: the `doc-code-group` entry in `.size-limit.json` (CodeBlock included).

## Examples

- Default: one sample, titled "Shell" by its label header.
- Group: three package managers.
- WithOutput: a `curl -I` command with its `output` (`HTTP/2 200`) in the muted Output block under it. Justified addition: the `output` field is the docs pattern for a command and what it prints, and no other example renders it.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
