---
title: Eyebrow
description: "Eyebrow is the short uppercase label set above a headline to name the section, panel or group it opens."
import: "@aziontech/ui/eyebrow"
structure: monolithic
stability: ga
url: https://design.azion.run/components/eyebrow
md_url: https://design.azion.run/components/eyebrow.md
json_url: https://design.azion.run/components/eyebrow.json
---

# Eyebrow

> Eyebrow is the short uppercase label set above a headline to name the section, panel or group it opens. It renders its default slot in `.text-overline-md` in the logo orange (`--primary`), optionally behind a preset code-style prefix (`//`, `<>`, `</>`) in `--text-default`, and followed by a blinking terminal-style cursor. It is purely presentational text with no interaction; the marketing headers (`module-header`, `hero-title`, `call-to-action`, `media-split`, `marquee`) and several page sections render their eyebrow (the `eyebrow` prop, or `label` on `marquee`) through it.

- Import: `import Eyebrow from '@aziontech/ui/eyebrow'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [eyebrow.json](eyebrow.json)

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

## When to use

- Name a section, panel or column group with one or two words set above its headline.
- Build a custom marketing header that must match the eyebrow treatment of `module-header` and `hero-title` (the `//` prefix and the blinking cursor).
- Label a band inside a page section (a comparison group, a closing panel) with the same uppercase code-style mark.

## When not to use

- The header has a headline, description and actions: use `module-header` (or `hero-title` for the hero), which already renders its `eyebrow` through Eyebrow.
- The text is a status, count or category attached to an item: use `tag` or `badge`.
- The text is the heading itself: use a real heading element; Eyebrow renders a `div` and is not a heading.
- The text is a keyboard shortcut: use `kbd`.
- The text is a field label: use `Field.Label`.

## Do

- Keep the label to one or two words: it is set uppercase and, with the default `single-line`, stays on one line whenever it fits its container.
- Turn `single-line` off only when the label can be longer than its container (narrow columns, translated copy); the label then wraps under `text-pretty`, which avoids a lone word on the last line.
- Use a `prefix` from the preset set only (`//`, `<>`, `</>`); the prefix is decorative and hidden from screen readers (`aria-hidden="true"`), so never put meaning in it.
- `//` marks marketing section headers (`module-header`, `call-to-action`, `media-split`, `hero-section`); `<>` / `</>` only for a band about code. No prefix in app or docs.
- No colour mark (dash, bar) before the eyebrow; the label itself is the logo orange and the prefix the text colour.
- Use `cursor` for one eyebrow per view at most; it blinks four times and then stays solid, and never blinks under reduced motion.
- Keep the semantic heading in the element after the Eyebrow; the Eyebrow itself carries no heading role.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `showCursor` is now `cursor`.

## Related

- [module-header](module-header.md): the framed section header; renders its `eyebrow` as an Eyebrow with `prefix="//"` and `cursor`.
- `hero-title`: the hero copy block; renders its `eyebrow` as an Eyebrow closed by the cursor, with `single-line` turned off.
- [tag](tag.md): a compact label attached to an item, not a heading companion.
- [badge](badge.md): a compact count or status indicator.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `singleLine` | `boolean` | `true` | Keeps the prefix unbroken and the label on one line while it fits; a longer label wraps instead of overflowing. |
| `cursor` | `boolean` | `false` | Shows a blinking terminal-style cursor after the label. |
| `prefix` | `'' \| '//' \| '<>' \| '</>'` | `''` | Preset prefix rendered before the label; empty renders no prefix. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The label text, rendered uppercase in the brand primary color. |

## States

- Static: no hover, focus, active or disabled states; the root is a non-interactive `div`.
- Prefix: a `span` before the label is rendered only when `prefix` is not empty; it carries `aria-hidden="true"`. The prefix and the label are one inline text run, joined by a word joiner (U+2060, drawn as the prefix's `::after` content), so a label that wraps in a centred column keeps the prefix next to its first word instead of stranding it at the start of the row. The prefix is isolated from the label's direction (`[unicode-bidi:isolate]`), so its gap stays between it and a Latin label in right-to-left.
- Cursor: a decorative, `aria-hidden` `span` (`${testId}__cursor`) is rendered only when `cursor` is set, inline at the end of the label, so a wrapped label keeps it after its last word; the root carries `data-cursor` while the cursor is shown. The bar is centred on the capitals (`align-[calc(0.35em-0.375rem)]`), not on the x-height, and adds no height to the line.
- Wrapping: with `singleLine` (default) the root carries `data-single-line` and the prefix turns `whitespace-nowrap` and the label sits on one line because the root is `w-fit`; it wraps (with `text-pretty`) only when the container is narrower than the label. With it off the prefix may wrap too.
- Test ids: root `eyebrow` (consumer `data-testid` wins); the label `<root>__label`.
- Reflow: the root is capped at the width of its container, and a label that does not fit wraps instead of overflowing at any width, at 200% zoom and with translated copy (no viewport breakpoint involved).

## Accessibility

- Keyboard map: none; the component is not interactive.
- ARIA: no role; the root is a plain `div` and the label is read as text. The prefix `span` is decorative and carries `aria-hidden="true"`, so only the label is announced; the cursor `span` is empty and contributes no text.
- Pause, Stop, Hide (WCAG 2.2.2): the cursor blinks four times and stops by itself after 4 seconds, resting solid, so it needs no pause control.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the short label above a section heading, such as the product or the theme of the band: the label alone, with no prefix and no cursor.

File: `examples/eyebrow/default.vue`

### Content

#### Slashes

Use `prefix="//"` to give the label the look of a code comment, such as a product band for developers. It is one of the three preset prefixes (`//`, `<>`, `</>`); empty, the default, renders none.

File: `examples/eyebrow/slashes.vue`

#### Angle brackets

Use `prefix="<>"` for a band about code or open source.

File: `examples/eyebrow/angle-brackets.vue`

#### Closing tag

Use `prefix="</>"` for a band about building, such as one aimed at developers.

File: `examples/eyebrow/closing-tag.vue`

### Behavior

#### Cursor

Use `cursor` for a terminal look: a blinking cursor at the end of the text. It works with or without a prefix; here it follows `//`.

File: `examples/eyebrow/cursor.vue`
