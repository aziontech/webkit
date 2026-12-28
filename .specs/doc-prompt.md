---
name: doc-prompt
category: docs
structure: monolithic
status: implemented
spec_version: 8
checksum: e7ab850e2124a7fb8c642f9921a50057de0759e2f6ad0305dc48aae9ba7bdd46
created: 2026-08-22
last_updated: 2026-12-28
---

# DocPrompt — Component Spec

## Purpose

DocPrompt renders text the reader is meant to **run, not read**: the block a documentation page uses when the next step is "say this to your agent". It is the one component in this layer whose payload is addressed to a machine, so it is the one that ships an affordance for handing it to one: a copy control wired to the exact string on screen. It is deliberately **not** a code block: a prompt is a sentence, so it carries no language, no gutter, and no syntax highlighting, and it is set in the mono face only to say "this is the literal text, copy it as it stands".

## When to use

- Use DocPrompt to show a prompt the reader pastes into an agent, with its copy control.
- A documentation step, onboarding screen, or empty state whose next action is "paste this into your agent".
- A short list of example prompts a reader can try, under a heading that has already said what they are.
- Anywhere a literal string must be copied verbatim and the reader is the one who decides where it goes.

## When NOT to use

- The payload is source code, a shell command, or configuration: use a code viewer, which owns languages, gutters, and highlighting; a prompt has none of them.
- The payload is a short inline token (a key, a flag, a variable name): use `kbd` or inline code in prose.
- The block needs to run the prompt itself, or route it to a named vendor: out of scope; this component only puts the text on the clipboard.
- The "Copy prompt" action of a docs home hero or agent card, where the prompt is copied and not shown: use `CopyPromptButton` (inside `DocHero` or `DocAgentCard`).

## Related

- `copy-button`: the control DocPrompt composes. Reach for it directly when the value being copied has no block of its own.
- `DocCallout`: draws attention to prose the reader should _read_; DocPrompt is for text the reader should _use_.
- `DocProse`: the contract around it. The prompt marks itself `data-doc-chrome`, so prose rules stop at its edge, and `data-doc-block`, so it takes the block rung of the ladder.

## Best practices

- Write the prompt once, in the default slot. It is both the visible text and the copied string, so the two cannot drift.
- Give `title` only when the surrounding page has not already said what the block is. Three one-line prompts under a "Prompts to try" heading want the bare shape.
- Use `variant="line"` for a single instruction and `variant="block"` for a priming paragraph. A one-sentence prompt broken across three lines reads as three instructions.
- Keep the prompt in the imperative and free of placeholders the reader must fill silently: if a value must be substituted, name it in the prose above.

## Usage

```vue
<script setup>
  import DocPrompt from '@aziontech/ui/doc-prompt'
</script>

<template>
  <DocPrompt title="AI Assistant">
    Deploy this repository to Azion and show me the edge URL when it is live.
  </DocPrompt>
</template>
```

## Props

| Prop      | Type                | Default            | Required | JSDoc                                                                          |
| --------- | ------------------- | ------------------ | -------- | ------------------------------------------------------------------------------ |
| `variant` | `'block' \| 'line'` | `'block'`          | false    | Wrapping paragraph capped at four lines, or one line that scrolls sideways.    |
| `title`   | `string`            | `''`               | false    | What the block is, in a word or two. Renders as a titled row above the prompt. |
| `icon`    | `string`            | `'az az-sparkles'` | false    | Azion icon class for the glyph beside the title.                               |
| `label`   | `string`            | `''`               | false    | Fallback prompt text when the default slot is empty.                           |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The prompt itself: one or more sentences of literal text, drawn without the whitespace that opens and closes the slot: the wrapping prompt is `white-space: pre-line`, which drops the spaces at the start and end of each line in the server markup too, and the DOM text is trimmed after mount (never by reading the slot vnodes), so the copied and announced text matches. Also the string the copy control carries.           |

## States

- Visual states: `default`, `focus-visible` (on the `line` shape, which is a scroll container)
- `data-variant` mirrors the `variant` prop: `block` | `line`
- `data-state`: `open` | `closed` on the prompt text of a capped `block`: `open` once the reader has opened it
- `data-capped`: present on the root when a `block` prompt is taller than its four-line cap; absent when it fits, so a prompt that fits earns no disclosure control
- Narrow container: below the `sm` container width (`@container/doc-prompt`) the `line` shape wraps instead of scrolling, so on a phone the reader sees the whole prompt the Copy button sends; it then has no overflow and draws no fades.
- `data-overflow`: on the `line` shape: `start` | `end` | `both`, whichever edge has text scrolled behind it; absent when the line fits
- `data-single-line`: on the prompt row when the prompt occupies exactly one line (`line` always; a `block` whose sentence fits its column). The row then centres the prompt against the copy control instead of top-aligning it: the control is 28px and one line of the prompt face is 19.5px, so a top-aligned pair leaves the sentence 4.25px above the control's middle. Absent the moment the prompt wraps.
- `data-doc-block` + `data-doc-chrome` are the `DocProse` contract (block rung; prose stops here)
- Empty: an empty slot with an empty `label` renders the shell with no prompt text and no copy control

## Motion & Animations

| Trigger                         | Animation / Transition                                                                                                                                | Token (see `contributing/docs/TOKENS.md` § Animations)                          | Reduced-motion fallback         |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------- |
| disclosure open/close (`block`) | none: the prompt swaps between the four-line cap and its own height at once (a `max-height` transition would reflow the page under it on every frame) | —                                                                               | —                               |
| cap fade leaving (`block`)      | `transition-opacity` on the bottom gradient, so it leaves with the move it belongs to instead of being cut on the first frame                         | `duration-moderate-01` · `ease-productive-exit` (TOKENS.md § Motion primitives) | `motion-reduce:transition-none` |

<!-- The disclosure swaps at once: a max-height transition reflows the page under it on every frame. -->

## Tokens

| Region                      | Token (TOKENS.md)       |
| --------------------------- | ----------------------- |
| root surface                | `var(--bg-surface)`     |
| root border                 | `var(--border-default)` |
| root shape                  | `var(--shape-card)`     |
| title typography            | `.text-label-md`        |
| title ink                   | `var(--text-default)`   |
| title glyph ink             | `var(--primary)`        |
| prompt typography           | `.text-body-code-sm`    |
| prompt ink                  | `var(--text-default)`   |
| prompt row surface (titled) | `var(--bg-canvas)`      |
| divider under the title row | `var(--border-default)` |
| spacing.x                   | `var(--spacing-md)`     |
| spacing.y                   | `var(--spacing-sm)`     |
| gap                         | `var(--spacing-sm)`     |
| fade extent                 | `var(--spacing-lg)`     |
| line shape                  | `var(--shape-control)`  |
| focus ring                  | `var(--ring-color)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

<!-- `text-body-code-sm` — the code face's body register (mono family, xs size, relaxed
     line height): already ships in the theme on this stack and is documented in
     TOKENS.md § Available text styles. The `text-label-code-*` set collapses its line
     height entirely, correct for one-row-per-line code (the row's own padding does the
     spacing) and wrong for a mono paragraph that wraps, whose lines then touch.
     Line-height overrides are forbidden in components (`contributing/rules/styling.md`), so
     the register lives in the token, not in a class override here. -->

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)` on the `line` shape
- Keyboard map: the `line` shape takes a tab stop because it is a scroll container, a scroll container holding no focusable child is unreachable by keyboard (and an axe `scrollable-region-focusable` violation); arrow keys then scroll it. The `block` shape scrolls nothing, so it takes no tab stop. `Tab` reaches the copy control, then the disclosure control, which sits in a full-width row under the prompt and the copy control, so focus order matches reading order; `Enter` / `Space` activate them.
- ARIA: the full prompt text is in the DOM in every state, so the cap hides nothing from a screen reader, the disclosure is a visual convenience and the state it reports is the change in its own label (`Show more` / `Show less`). Every fade gradient is `aria-hidden="true"`; the title glyph is `aria-hidden="true"`. The copy control carries its own accessible name.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the prompt is `--text-default`, not the muted body ink, because the prompt IS the payload and everything around it is chrome
- `motion-reduce:transition-none` on the cap fade; the disclosure itself does not move
- Touch target: both controls are `size="small"` Azion UI controls, at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Edge fades: the horizontal fades of a `line` prompt follow the prompt's own resolved direction (the fade row takes that `dir`, and each fade, `<testid>__fade-start` / `<testid>__fade-end`, draws its gradient toward the text), not the page's, so an English prompt in a right-to-left page fades on its real clipped edge.
- Keyboard: no horizontal arrow-key logic.
- User data: the prompt paragraph is `dir="auto"`: an English prompt runs left to right (its period stays at the end, the `line` shape opens on its first words) and an Arabic prompt still runs right to left.

## Examples

- Default: `variant="block"`, the default.
- Line: `variant="line"`, the other value of the component's only variant axis.
- Capped: a `block` prompt long enough to earn its disclosure control, which is the state the four-line cap exists for and the only one that renders the `Show more` button. Justified as a state example: `capped` is measured at runtime, not a prop, so no prop change can reach it from `Default`.
- Bare: no `title`, the shape a "Prompts to try" list uses, where the heading above has already said what the prompts are. Justified: the bare anatomy (no title row, no divided surface) is a rendered-structure variant a `Default` prop change cannot show beside the titled shape.

<!-- No `Sizes` example: the component has no `size` prop. No `Loading` / `Disabled`
     examples: it has neither prop. -->

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
