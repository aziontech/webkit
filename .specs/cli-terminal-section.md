---
name: cli-terminal-section
category: section
structure: monolithic
status: implemented
spec_version: 9
created: 2026-11-05
last_updated: 2026-12-28
checksum: 088c90768d75a46fde254105cb7b5c98996d11e1d7cf8e550890db8a7f30ad9a
---

# CliTerminalSection — Component Spec

## Purpose

The Azion CLI band of a product page: a horizontal section title with one outlined button, over a terminal on the pixelate texture that runs off the frame's bottom rule. The terminal is either a recorded Azion CLI session typed live by a `console-mockup` (`script`), in a fixed-height stage that rises in when it scrolls into view, or a static session whose lines enter one after another (`session`). It is a page section: the site places it from a `{ _id: 'cli-terminal-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `button`, `registration-frame`, `texture`, `console-mockup` and `code-block`.

## When to use

- Use CliTerminalSection only on marketing pages for a full-width terminal session.
- To close a product argument on how little it takes to ship from the terminal, like Functions and Workloads.

## When NOT to use

- For a config file or handler beside the claim: use `feature-scroll-section` with a `code` step.
- For several capabilities, each with its own file: use `feature-scroll-section` with code items.

## Related

- `code-block`: the terminal session the band shows.
- `feature-scroll-section`: the walkthrough whose steps can each pin a code sample (`code`).

## Best practices

- Keep the session to a few commands and their output; comment the output lines so the copied text still runs.
- Name the copy button with `copyAriaLabel` so a screen reader says what it copies.
- Prefer `script` on a product page: `start` types the first-project session, `deploy` the deploy session. Use `session` for a command set the recordings do not cover.
- Set `anchor` when a hero button scrolls to this band.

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

## Props

| Prop            | Type                       | Default     | Required | JSDoc                                                                                                                                                                       |
| --------------- | -------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`        | `string`                   | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                              |
| `eyebrow`       | `string`                   | `''`        | false    | Eyebrow above the section title.                                                                                                                                            |
| `title`         | `string`                   | `''`        | false    | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty.                                                          |
| `description`   | `string`                   | `''`        | false    | Supporting sentence beside the headline.                                                                                                                                    |
| `script`        | `CliTerminalSectionScript` | `undefined` | false    | Recorded Azion CLI session the terminal types live: `start` or `deploy`; wins over `session`.                                                                               |
| `session`       | `string`                   | `''`        | false    | The terminal session shown under the header when no `script` is set, commands and their output verbatim, highlighted as bash; the band renders nothing when neither is set. |
| `copyAriaLabel` | `string`                   | `''`        | false    | Accessible name of the session's copy button; empty keeps the code block's own.                                                                                             |
| `primaryAction` | `ModuleHeaderAction`       | `undefined` | false    | Outlined button in the section title; `{ label, href, trailing?, target? }`. Omitted when absent.                                                                           |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`; the copy button and the button own their hover and focus states
- The session window opens on a `Shell` label strip that holds the copy button, so the button never covers the first command line; long lines scroll sideways inside the window.
- Empty: when neither `script` nor `session` is set the band renders nothing, not the header, not the frame
- `script` draws the `console-mockup` `cli-terminal-start` or `cli-terminal-deploy` in a stage 18rem tall (24rem from `md` up); `data-entered` is set on the stage the first time a fifth of it is on screen, and the stage rises, grows and fades in. The widget types its session while on screen and shows its finished state under reduced motion (owned by `console-mockup`). Without `script` the `session` renders as a `code-block`
- The header renders only when `title` is set

## Motion & Animations

| Trigger                          | Animation / Transition                                                      | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                         |
| -------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------- |
| `script` stage scrolls into view | `data-entered:animate-content-enter`, hidden with `opacity-0` until entered | `content-enter`                                        | `motion-reduce:animate-none motion-reduce:opacity-100`, at rest |

## Tokens

| Region               | Token (TOKENS.md)                        |
| -------------------- | ---------------------------------------- |
| session shape        | `var(--shape-control)`                   |
| session shadow       | `var(--shadow-2xl)`                      |
| session width        | `var(--container-4xl)`                   |
| headline width       | `var(--container-xl)`                    |
| frame inset          | `var(--spacing-xl)`                      |
| frame top air        | `var(--spacing-16)`, `var(--spacing-32)` |
| session bleed        | `var(--spacing-xs)`                      |
| script stage height  | `var(--size-72)`, `var(--size-96)`       |
| script stage rise    | `var(--spacing-xl)`                      |
| anchor scroll offset | `var(--spacing-2xl)`                     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `code-block` (copy button) and `button`; the `script` terminal has no focusable parts.
- Keyboard map: `Tab` reaches the button and the copy button; `Enter` follows the button.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2`; the copy button is named by `copyAriaLabel`; the `script` terminal is an `aria-hidden` picture of the console (owned by `console-mockup`), so the headline carries the meaning. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header`, `code-block` and `button`.
- `motion-reduce:transition-none`: the `script` stage's entrance is skipped under reduced motion and the stage is drawn at rest; the session's line entrance is owned by `code-block` and draws at once under reduced motion.
- Touch target: the large button.

## Examples

- Default
- Script: the recorded `deploy` session typed live, with an `anchor`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
