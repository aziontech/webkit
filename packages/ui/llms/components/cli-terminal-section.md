---
title: "Cli Terminal Section"
description: "The Azion CLI band of a product page: a horizontal section title with one outlined button, over a terminal on the pixelate texture that runs off the frame's bottom rule."
import: "@aziontech/ui/cli-terminal-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/cli-terminal-section
md_url: https://design.azion.run/components/cli-terminal-section.md
json_url: https://design.azion.run/components/cli-terminal-section.json
---

# Cli Terminal Section

> The Azion CLI band of a product page: a horizontal section title with one outlined button, over a terminal on the pixelate texture that runs off the frame's bottom rule. The terminal is either a recorded Azion CLI session typed live by a `console-mockup` (`script`), in a fixed-height stage that rises in when it scrolls into view, or a static session whose lines enter one after another (`session`). It is a page section: the site places it from a `{ _id: 'cli-terminal-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `button`, `registration-frame`, `texture`, `console-mockup` and `code-block`.

- Import: `import CliTerminalSection from '@aziontech/ui/cli-terminal-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [cli-terminal-section.json](cli-terminal-section.json)

## Usage

```vue
<script setup>
  import CliTerminalSection from '@aziontech/ui/cli-terminal-section'
</script>

<template>
  <CliTerminalSection
    eyebrow="Azion CLI"
    title="Deploy your first function in two commands"
    description="Link a project, deploy it, and curl the domain the CLI hands back."
    copy-aria-label="Copy the deploy session"
    session="azion deploy --auto"
    :primary-action="{ label: 'Install the CLI', href: '/docs/cli', trailing: true }"
  />
</template>
```

## When to use

- Use CliTerminalSection only on marketing pages for a full-width terminal session.
- To close a product argument on how little it takes to ship from the terminal, like Functions and Workloads.

## When not to use

- For a config file or handler beside the claim: use `feature-scroll-section` with a `code` step.
- For several capabilities, each with its own file: use `feature-scroll-section` with code items.

## Do

- Keep the session to a few commands and their output; comment the output lines so the copied text still runs.
- Name the copy button with `copyAriaLabel` so a screen reader says what it copies.
- Prefer `script` on a product page: `start` types the first-project session, `deploy` the deploy session. Use `session` for a command set the recordings do not cover.
- Set `anchor` when a hero button scrolls to this band.

## Related

- [code-block](code-block.md): the terminal session the band shows.
- [feature-scroll-section](feature-scroll-section.md): the walkthrough whose steps can each pin a code sample (`code`).

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | Supporting sentence beside the headline. |
| `script` | `'start' \| 'deploy'` | `undefined` | Recorded Azion CLI session the terminal types live: `start` or `deploy`; wins over `session`. |
| `session` | `string` | `''` | The terminal session shown under the header when no `script` is set, commands and their output verbatim, highlighted as bash; the band renders nothing when neither is set. |
| `copyAriaLabel` | `string` | `''` | Accessible name of the session's copy button; empty keeps the code block's own. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Outlined button in the section title; `{ label, href, trailing?, target? }`. Omitted when absent. |

## Assets

- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`; the copy button and the button own their hover and focus states
- The session window opens on a `Shell` label strip that holds the copy button, so the button never covers the first command line; long lines scroll sideways inside the window.
- Empty: when neither `script` nor `session` is set the band renders nothing, not the header, not the frame
- `script` draws the `console-mockup` `cli-terminal-start` or `cli-terminal-deploy` in a stage 18rem tall (24rem from `md` up); `data-entered` is set on the stage the first time a fifth of it is on screen, and the stage rises, grows and fades in. The widget types its session while on screen and shows its finished state under reduced motion (owned by `console-mockup`). Without `script` the `session` renders as a `code-block`
- The header renders only when `title` is set

## Accessibility

- Keyboard map: `Tab` reaches the button and the copy button; `Enter` follows the button.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2`; the copy button is named by `copyAriaLabel`; the `script` terminal is an `aria-hidden` picture of the console (owned by `console-mockup`), so the headline carries the meaning. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to show a command-line flow, as the Functions page does: the two-command deploy, then a curl to the domain the CLI hands back, under the headline and its install button. An empty `session` renders nothing at all.

File: `examples/cli-terminal-section/default.vue`

### Script

Use `script` to type a recorded session live in the terminal widget, here `deploy`: `script` picks `start` or `deploy` and wins over `session`. The stage rises in the first time it scrolls into view, and is drawn at rest under reduced motion.

File: `examples/cli-terminal-section/script.vue`
