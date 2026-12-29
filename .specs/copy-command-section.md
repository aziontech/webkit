---
name: copy-command-section
category: section
structure: monolithic
status: implemented
spec_version: 10
template: 2
checksum: cb766aae34f6c1b453fb52cd2d1a7a37b8043ed67215ac4978af7e157bb27a2e
created: 2026-11-11
last_updated: 2026-12-29
---

# CopyCommandSection — Component Spec

## Purpose

A command or agent prompt with a copy button, under hero or section copy ("npm create azion", "Ask your agent to …"). Both are a read-only block. With `shell` a decorative `$` prompt leads the command, which keeps one line and scrolls sideways when it does not fit, with the copy button still at the end (the `CopyTextValue` part of CopyText). A prompt (`shell` off) is prose: it wraps between words, so the reader sees every word they copy.

## When to use

- Use CopyCommandSection for a one-line command or agent prompt with a copy button on a marketing page.
- The one command that starts a product, beside or instead of a call to action.
- A prompt to paste into an AI agent (`shell` off).

## When NOT to use

- For several lines or output: use `CodeBlock` or `CliTerminalSection`.
- For an editable field: use `Input`.

## Related

- `CopyButton`: the part.
- `CopyText`: a value to copy inside a page, a card or a form; the command uses its one-line scroller.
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
- The `$` is decorative (`aria-hidden`). The text is not a field; it can be selected.
- Keyboard: `Tab` reaches the copy button; a command longer than its line is a tab stop before it, a `group` named by the command, that the arrow keys scroll.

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
- Touch: the copy button is large; the text is not a field, so it stays at its code size on a phone: a command scrolls under the finger, a prompt wraps.

## Performance

- Bundle budget: the `copy-command-section` entry in `.size-limit.json`.

## Examples

- Default: a shell command.
- Prompt: `shell` off for an agent prompt.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
