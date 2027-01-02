---
name: eyebrow
category: content
structure: monolithic
status: implemented
spec_version: 10
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=6482-17218
  node_id: 6482:17218
checksum: d09144954fea9bf3bb98b27bce8905bacd8dabea8a363d62e2a8822ebe8df6fa
created: 2026-11-10
last_updated: 2026-12-28
---

# Eyebrow — Component Spec

## Purpose

Eyebrow is the short uppercase label set above a headline to name the section, panel or group it opens. It renders its default slot in `.text-overline-md` in the logo orange (`--primary`), optionally behind a preset code-style prefix (`//`, `<>`, `</>`) in `--text-default`, and followed by a blinking terminal-style cursor. It is purely presentational text with no interaction; the marketing headers (`module-header`, `hero-title`, `call-to-action`, `media-split`, `marquee`) and several page sections render their eyebrow (the `eyebrow` prop, or `label` on `marquee`) through it.

## When to use

- Name a section, panel or column group with one or two words set above its headline.
- Build a custom marketing header that must match the eyebrow treatment of `module-header` and `hero-title` (the `//` prefix and the blinking cursor).
- Label a band inside a page section (a comparison group, a closing panel) with the same uppercase code-style mark.

## When NOT to use

- The header has a headline, description and actions: use `module-header` (or `hero-title` for the hero), which already renders its `eyebrow` through Eyebrow.
- The text is a status, count or category attached to an item: use `tag` or `badge`.
- The text is the heading itself: use a real heading element; Eyebrow renders a `div` and is not a heading.
- The text is a keyboard shortcut: use `kbd`.
- The text is a field label: use `Field.Label`.

## Related

- `module-header`: the framed section header; renders its `eyebrow` as an Eyebrow with `prefix="//"` and `cursor`.
- `hero-title`: the hero copy block; renders its `eyebrow` as an Eyebrow closed by the cursor, with `single-line` turned off.
- `tag`: a compact label attached to an item, not a heading companion.
- `badge`: a compact count or status indicator.

## Best practices

- Keep the label to one or two words: it is set uppercase and, with the default `single-line`, stays on one line whenever it fits its container.
- Turn `single-line` off only when the label can be longer than its container (narrow columns, translated copy); the label then wraps under `text-pretty`, which avoids a lone word on the last line.
- Use a `prefix` from the preset set only (`//`, `<>`, `</>`); the prefix is decorative and hidden from screen readers (`aria-hidden="true"`), so never put meaning in it.
- `//` marks marketing section headers (`module-header`, `call-to-action`, `media-split`, `hero-section`); `<>` / `</>` only for a band about code. No prefix in app or docs.
- No colour mark (dash, bar) before the eyebrow; the label itself is the logo orange and the prefix the text colour.
- Use `cursor` for one eyebrow per view at most; it blinks four times and then stays solid, and never blinks under reduced motion.
- Keep the semantic heading in the element after the Eyebrow; the Eyebrow itself carries no heading role.

## Usage

```vue
<script setup>
  import Eyebrow from '@aziontech/ui/eyebrow'
</script>

<template>
  <Eyebrow
    prefix="//"
    cursor
    >Platform</Eyebrow
  >
</template>
```

## Props

| Prop         | Type                          | Default | Required | JSDoc                                                                                                           |
| ------------ | ----------------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `singleLine` | `boolean`                     | `true`  | false    | Keeps the prefix unbroken and the label on one line while it fits; a longer label wraps instead of overflowing. |
| `cursor`     | `boolean`                     | `false` | false    | Shows a blinking terminal-style cursor after the label.                                                         |
| `prefix`     | `'' \| '//' \| '<>' \| '</>'` | `''`    | false    | Preset prefix rendered before the label; empty renders no prefix.                                               |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                          |
| --------- | ----- | -------------------------------------------------------------- |
| `default` | —     | The label text, rendered uppercase in the brand primary color. |

## States

- Static: no hover, focus, active or disabled states; the root is a non-interactive `div`.
- Prefix: a `span` before the label is rendered only when `prefix` is not empty; it carries `aria-hidden="true"`. The prefix and the label are one inline text run, joined by a word joiner (U+2060, drawn as the prefix's `::after` content), so a label that wraps in a centred column keeps the prefix next to its first word instead of stranding it at the start of the row. The prefix is isolated from the label's direction (`[unicode-bidi:isolate]`), so its gap stays between it and a Latin label in right-to-left.
- Cursor: a decorative, `aria-hidden` `span` (`${testId}__cursor`) is rendered only when `cursor` is set, inline at the end of the label, so a wrapped label keeps it after its last word; the root carries `data-cursor` while the cursor is shown. The bar is centred on the capitals (`align-[calc(0.35em-0.375rem)]`), not on the x-height, and adds no height to the line.
- Wrapping: with `singleLine` (default) the root carries `data-single-line` and the prefix turns `whitespace-nowrap` and the label sits on one line because the root is `w-fit`; it wraps (with `text-pretty`) only when the container is narrower than the label. With it off the prefix may wrap too.
- Attributes (including `class`) are forwarded to the root `div` (`inheritAttrs: false` + `v-bind="$attrs"`).
- Test ids: root `eyebrow` (consumer `data-testid` wins); the label `<root>__label`.
- Reflow: the root is capped at the width of its container, and a label that does not fit wraps instead of overflowing at any width, at 200% zoom and with translated copy (no viewport breakpoint involved).

## Motion & Animations

| Trigger                 | Animation / Transition | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                           |
| ----------------------- | ---------------------- | ------------------------------------------------------ | ------------------------------------------------- |
| cursor shown (`cursor`) | `animate-blink-settle` | theme `blink-settle` (1s step-end, 4 runs, 4s)         | `motion-reduce:animate-none` (cursor stays solid) |

## Tokens

| Region                      | Token (TOKENS.md)                                               |
| --------------------------- | --------------------------------------------------------------- |
| typography (prefix, label) | `.text-overline-md` |
| text (prefix)               | `var(--text-default)` (`text-(--text-default)`)                 |
| text (label) | `var(--primary)`, the logo orange (`text-(--primary)`) |
| cursor surface              | `var(--brand-blue)`, the brand blue in both themes              |
| cursor size                 | `w-1` · `h-5`                                                   |
| gap (prefix, label, cursor) | `var(--spacing-2xs)` (`me-` on the prefix, `ms-` on the cursor) |
| padding.x                   | none: the label starts on the same edge as the title below it   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the component renders no focusable element.
- Keyboard map: none; the component is not interactive.
- ARIA: no role; the root is a plain `div` and the label is read as text. The prefix `span` is decorative and carries `aria-hidden="true"`, so only the label is announced; the cursor `span` is empty and contributes no text.
- Contrast: the prefix uses `var(--text-default)` (≥4.5:1 on every surface). The label is the logo orange `var(--primary)`: it passes WCAG 2 AA in dark (about 6.3:1 on the canvas) and is an accepted exception in light (about 3.1:1), listed in `rules/azion-ui-tokens.md` § Contrast and `src/test/a11y-accepted.json`.
- `motion-reduce:animate-none` on the cursor's `animate-blink-settle`.
- Pause, Stop, Hide (WCAG 2.2.2): the cursor blinks four times and stops by itself after 4 seconds, resting solid, so it needs no pause control.
- Touch target: not applicable (non-interactive).

## Examples

- Default
- Slashes, Angle brackets, Closing tag: one example per preset `prefix` (`//`, `<>`, `</>`). Justified: `prefix` is a string union rather than a `kind`, and the three glyphs are the component's main visual axis.
- Cursor: the blinking cursor after a prefixed label. Justified: `cursor` adds an animated element that the Default example does not show.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
