# Copy Command Section

> A command or agent prompt with a copy button, under hero or section copy ("npm create azion", "Ask your agent to …"). Both are a read-only block that wraps, so the reader sees every word they copy; with `shell` a decorative `$` prompt leads the command; both wrap between words (`npm create azion@latest` breaks at its spaces, never inside a token), and only a single token wider than the whole field breaks inside it. From the design sample's site `CopyCommandSection`.

- Import: `import CopyCommandSection from '@aziontech/ui/copy-command-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [copy-command-section.json](copy-command-section.json)

## When to use

- Use CopyCommandSection for a one-line command or agent prompt with a copy button on a marketing page.
- The one command that starts a product, beside or instead of a call to action.
- A prompt to paste into an AI agent (`shell` off).

## Do

- One line that works when pasted as is.
- Place it in a hero or module-header actions slot.

## Don’t

- For several lines or output — use `CodeBlock` or `CliTerminalSection`.
- For an editable field — use `Input`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `CopyButton` — the part.
- `CliTerminalSection` — a full terminal session.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `string` | `—` | true | Text on the line, copied as written. |
| `shell` | `boolean` | `true` | false | Draws the shell prompt before the text; turn off for a prompt meant for an agent. |

## States

- Read-only text; the copy button shows its copied state (from `CopyButton`).

## Accessibility

- The read-only block is a group named "Command" or "Prompt"; the copy button is named "Copy command" or "Copy prompt".
- The `$` is decorative (`aria-hidden`). The command is a read-only textbox named "Command"; the prompt is a group named "Prompt" holding its text and the copy button.
- Keyboard: `Tab` reaches the field (text can be selected) and the copy button.

## Right-to-left

- Layout: logical utilities.
- A shell command (`shell`) is `dir="ltr"` so it keeps its order inside right-to-left pages; a natural-language prompt (`shell` off) is `dir="auto"`, so an Arabic or Hebrew prompt reads right to left with its punctuation in place.
- Keyboard: unchanged.

## Internationalization

| Key                                     | English source | Override prop |
| --------------------------------------- | -------------- | ------------- |
| `copyCommandSection.command`            | `Command`      | —             |
| `copyCommandSection.prompt`             | `Prompt`       | —             |
| `copyCommandSection.copyCommand` | `Copy command` | —             |
| `copyCommandSection.copyPrompt`         | `Copy prompt`  | —             |

- The command itself is content.

## Responsive

- Fills its column up to `--container-md`; a command is fixed at that width from large, a prompt keeps the width of its column and grows in height.
- Touch: the copy button is large; the text is not a field, so it takes no focus and stays at its code size on a phone, wrapping instead of being cut.

## Examples

### Default

```vue
<script setup>
  import CopyCommandSection from '@aziontech/ui/copy-command-section'
</script>

<template>
  <CopyCommandSection value="npm create azion@latest" />
</template>
```

### Prompt

```vue
<script setup>
  import CopyCommandSection from '@aziontech/ui/copy-command-section'
</script>

<template>
  <CopyCommandSection
    :shell="false"
    value="Deploy this repository to Azion and give me the URL"
  />
</template>
```
