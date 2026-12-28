---
name: copy-command-section
category: section
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: c3cfb77cd52bd547d1826a477bc8e4417e052d80d00bfee6f95220e6385e6da4
created: 2026-11-11
last_updated: 2026-12-28
---

# CopyCommandSection — Component Spec

## Purpose

A command or agent prompt with a copy button, under hero or section copy ("npm create azion", "Ask your agent to …"). Both are a read-only block that wraps, so the reader sees every word they copy; with `shell` a decorative `$` prompt leads the command; both wrap between words (`npm create azion@latest` breaks at its spaces, never inside a token), and only a single token wider than the whole field breaks inside it.

## When to use

- Use CopyCommandSection for a one-line command or agent prompt with a copy button on a marketing page.
- The one command that starts a product, beside or instead of a call to action.
- A prompt to paste into an AI agent (`shell` off).

## When NOT to use

- For several lines or output: use `CodeBlock` or `CliTerminalSection`.
- For an editable field: use `Input`.

## Related

- `CopyButton`: the part.
- `CliTerminalSection`: a full terminal session.

## Best practices

- One line that works when pasted as is.
- Place it in a hero or module-header actions slot.

## Usage

```vue
<script setup>
  import CopyCommandSection from '@aziontech/ui/copy-command-section'
</script>

<template>
  <CopyCommandSection value="npm create azion@latest" />
</template>
```

## Props

| Prop    | Type      | Default | Required | JSDoc                                                                             |
| ------- | --------- | ------- | -------- | --------------------------------------------------------------------------------- |
| `value` | `string`  | —       | true     | Text on the line, copied as written.                                              |
| `shell` | `boolean` | `true`  | false    | Draws the shell prompt before the text; turn off for a prompt meant for an agent. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Read-only text; the copy button shows its copied state (from `CopyButton`).

## Motion & Animations

_none_

## Tokens

| Region | Token (TOKENS.md)                            |
| ------ | -------------------------------------------- |
| field  | `var(--bg-surface)`                          |
| text   | `.text-label-code-sm`, `var(--text-default)` |
| width  | `var(--container-md)`                        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- The read-only block is a group named "Command" or "Prompt"; the copy button is named "Copy command" or "Copy prompt".
- The `$` is decorative (`aria-hidden`). The text is a plain paragraph inside the group, not a field, so it takes no focus; it can still be selected.
- Keyboard: `Tab` reaches the copy button only.

## Internationalization

| Key                              | English source | Override prop |
| -------------------------------- | -------------- | ------------- |
| `copyCommandSection.command`     | `Command`      | —             |
| `copyCommandSection.prompt`      | `Prompt`       | —             |
| `copyCommandSection.copyCommand` | `Copy command` | —             |
| `copyCommandSection.copyPrompt`  | `Copy prompt`  | —             |

- The command itself is content.

## Right-to-left

- Layout: logical utilities.
- A shell command (`shell`) is `dir="ltr"` so it keeps its order inside right-to-left pages; a natural-language prompt (`shell` off) is `dir="auto"`, so an Arabic or Hebrew prompt reads right to left with its punctuation in place.
- Keyboard: unchanged.

## Responsive

- Fills its column up to `--container-md`; a command is fixed at that width from large, a prompt keeps the width of its column and grows in height.
- Touch: the copy button is large; the text is not a field, so it takes no focus and stays at its code size on a phone, wrapping instead of being cut.

## Performance

- Bundle budget: the `copy-command-section` entry in `.size-limit.json`.

## Examples

- Default: a shell command.
- Prompt: `shell` off for an agent prompt.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
