---
title: "Copy Command Section"
description: "A command or agent prompt with a copy button, under hero or section copy (\"npm create azion\", \"Ask your agent to …\")."
import: "@aziontech/ui/copy-command-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/copy-command-section
md_url: https://design.azion.run/components/copy-command-section.md
json_url: https://design.azion.run/components/copy-command-section.json
---

# Copy Command Section

> A command or agent prompt with a copy button, under hero or section copy ("npm create azion", "Ask your agent to …"). Both are a read-only block. With `shell` a decorative `$` prompt leads the command, which keeps one line and scrolls sideways when it does not fit, with the copy button still at the end (the `CopyTextValue` part of CopyText). A prompt (`shell` off) is prose: it wraps between words, so the reader sees every word they copy.

- Import: `import CopyCommandSection from '@aziontech/ui/copy-command-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [copy-command-section.json](copy-command-section.json)

## Usage

```vue
<script setup>
  import CopyCommandSection from '@aziontech/ui/copy-command-section'
</script>

<template>
  <CopyCommandSection value="npm create azion@latest" />
</template>
```

## When to use

- Use CopyCommandSection for a one-line command or agent prompt with a copy button on a marketing page.
- The one command that starts a product, beside or instead of a call to action.
- A prompt to paste into an AI agent (`shell` off).

## When not to use

- For several lines or output: use `CodeBlock` or `CliTerminalSection`.
- For an editable field: use `Input`.

## Do

- One line that works when pasted as is.
- Place it in a hero or module-header actions slot.

## Related

- `CopyButton`: the part.
- `CopyText`: a value to copy inside a page, a card or a form; the command uses its one-line scroller.
- `CliTerminalSection`: a full terminal session.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` |  | **Required.** Text on the line, copied as written. |
| `shell` | `boolean` | `true` | Draws the shell prompt before the text; turn off for a prompt meant for an agent. |

## States

- Read-only text; the copy button shows its copied state (from `CopyButton`).

## Accessibility

- The read-only block is a group named "Command" or "Prompt"; the copy button is named "Copy command" or "Copy prompt".
- The `$` is decorative (`aria-hidden`). The text is not a field; it can be selected.
- Keyboard: `Tab` reaches the copy button; a command longer than its line is a tab stop before it, a `group` named by the command, that the arrow keys scroll.

## Right-to-left

- Layout: logical utilities.
- A shell command (`shell`) is `dir="ltr"` so it keeps its order inside right-to-left pages; a natural-language prompt (`shell` off) is `dir="auto"`, so an Arabic or Hebrew prompt reads right to left with its punctuation in place.

## Responsive

- Fills its column up to `--container-md`; a command is fixed at that width from large, a prompt keeps the width of its column and grows in height.
- Touch: the copy button is large; the text is not a field, so it stays at its code size on a phone: a command scrolls under the finger, a prompt wraps.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `copyCommandSection.command` | `Command` | — |
| `copyCommandSection.prompt` | `Prompt` | — |
| `copyCommandSection.copyCommand` | `Copy command` | — |
| `copyCommandSection.copyPrompt` | `Copy prompt` | — |

- The command itself is content.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it in a hero's actions row to hand over one shell command: the `$` prompt and a copy button.

File: `examples/copy-command-section/default.vue`

### Content

#### Prompt

Turn `shell` off when the line is a prompt for an AI agent: no `$`, and the field and copy button are named Prompt.

File: `examples/copy-command-section/prompt.vue`
