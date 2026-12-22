---
title: "Copy Text"
description: "CopyText shows one code value (a CSS custom property, a utility class, a CNAME, a key ID, a one-line command) in monospace inside a quiet bordered box, with an always-visible `CopyButton` at its inline end that copies…"
import: "@aziontech/ui/copy-text"
structure: monolithic
stability: ga
url: https://design.azion.run/components/copy-text
md_url: https://design.azion.run/components/copy-text.md
json_url: https://design.azion.run/components/copy-text.json
---

# Copy Text

> CopyText shows one code value (a CSS custom property, a utility class, a CNAME, a key ID, a one-line command) in monospace inside a quiet bordered box, with an always-visible `CopyButton` at its inline end that copies the value. It composes `CopyButton` for the clipboard write, the copied confirmation, the live announcement and the manual-copy fallback, so it re-implements none of them. Unlike `CopyButton` (icon only, no visible value) and `TableCellId` (an identifier laid out for a table cell), CopyText is the inline "show this value and let me copy it" pattern for prose, key/value lists, token tables and cards.

- Import: `import CopyText from '@aziontech/ui/copy-text'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [copy-text.json](copy-text.json)

## Usage

```vue
<script setup>
  import CopyText from '@aziontech/ui/copy-text'
</script>

<template>
  <CopyText value="--spacing-2xl" />
</template>
```

## When to use

- Show a short code value the reader will paste elsewhere, next to its label: a design token (`--spacing-2xl`), a class (`p-(--spacing-2xl)`), a CNAME, an API key ID, a one-line CLI command.
- Token tables, key/value rows, setup steps and cards outside a data table.

## When not to use

- The value is not shown, only copied: use `copy-button`.
- An identifier inside a data table cell: use `table-cell-id`.
- A multi-line snippet or a block of code: use `code-block`.
- A keyboard shortcut: use `kbd`.
- A secret that must stay masked until revealed: use `password-input` (`readonly`) with a `copy-button`.

## Do

- Pass the exact text in `value`; CopyText shows and copies the same string.
- Keep values to one line. A long value truncates in the middle: the start ends in an ellipsis and its last characters (up to 12, a third of the value at most) stay visible, so `acme-store-pr…example.com` still shows how the value ends. The full value stays in the `title`, in the accessible name of the copy button and in the clipboard.
- Set `wrapLines` where the reader must see the whole value to choose it (an asset name, an import path in a reference list), so it wraps instead of losing its middle.
- Pass `ariaLabel` when the value alone does not say what it is (`Copy CNAME`); the default reads `Copy {value}`.
- Listen to `copy` for analytics or a toast; it fires only after the clipboard write succeeds.
- Use `size="small"` in dense tables and lists.

## Related

- [copy-button](copy-button.md): the control CopyText composes; use it alone when the value is not displayed.
- `table-cell-id`: the same idea laid out for a table cell (fills the cell, outline button).
- [code-block](code-block.md): multi-line code with its own copy control.
- [kbd](kbd.md): keycaps for shortcuts, not copyable values.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` |  | **Required.** The code value shown and copied to the clipboard. |
| `ariaLabel` | `string` | `''` | Accessible name of the copy button. Empty uses the locale catalog (`Copy {value}`). |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token; sets the code typography and the size of the copy button (28 px or 32 px). |
| `wrapLines` | `boolean` | `false` | Wraps a long value onto more lines, breaking anywhere, instead of truncating it in the middle. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, value: string)` | Re-emitted from the composed `CopyButton` after a successful write; `value` is the copied text. |

## States

- Visual states: `idle`, `copied` (owned by the composed `CopyButton`: check glyph, tooltip and `role="status"` announcement for 2 s), `focus-visible` on the copy button.
- `data-size` mirrors `size` on the root.
- `data-wrap` is present while `wrapLines` is on; the copy button then stays level with the first line.
- The composed `CopyButton` carries `data-state` (`idle` | `copied`).
- Clipboard blocked: the composed `CopyButton` opens its manual-copy popover; CopyText adds nothing.
- Empty `value`: the box renders empty and the copy click is a no-op (CopyButton ignores an empty value).
- `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed`: not states of this component, it is a static value with one action.

## Accessibility

- Pattern: static text plus a native `button` (WAI-ARIA APG Button pattern, provided by `CopyButton`). The value is plain text, readable and selectable; only the copy button is interactive, so there is one tab stop.
- Keyboard map: `Tab` focuses the copy button; `Enter` / `Space` copies; `Esc` closes the manual-copy popover when the clipboard is blocked (owned by `CopyButton`).
- ARIA: the copy button's name is `ariaLabel` or `Copy {value}` (it carries the full value even when the visible text truncates); `Copied` replaces it for 2 s and is announced through CopyButton's `role="status"` region. The value has `title` set to the full value.
- Attributes: consumer `class`, `id` and listeners land on the root `span` (`inheritAttrs: false` + `v-bind="$attrs"`).

## Right-to-left

- Icons: the copy and check glyphs do not mirror.
- User data: the value is code, rendered with `dir="ltr"` so `--spacing-2xl` and `p-(--spacing-2xl)` never reorder inside a right-to-left page.

## Responsive

- Container queries: none; the box is inline and as wide as its value, capped at `max-w-full`.
- Narrow (≤ 640 px or a narrow container): the value never wraps (`whitespace-pre`, so every space shows, also where the value splits; a line break shows as a space) and truncates in the middle, keeping its last characters; the copy button never shrinks. With `wrapLines` the value breaks anywhere onto more lines instead, and resets `white-space` so it still wraps inside a `nowrap` ancestor such as a table cell.
- The truncating value keeps 2 px of block padding (`py-0.5`) inside its clip, because the code typography sets a line height of 1: without it the clip cuts descenders (`g` in `--bg-canvas` reads as `q`).
- The wrapped value pads its block sides (4 px at `small`, 9 px at `medium`), so its first line is centred on the copy button and no line touches the border.
- Touch: the copy button is always visible (no hover-only affordance); 28 / 32 px with a 44 px hit area on `pointer: coarse`.
- Reflow: no horizontal scroll at 320 px and 200 % zoom, the value truncates instead.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `copyText.copy` | `Copy {value}` | `ariaLabel` |
| `common.copied` | `Copied` | — (from `CopyButton`) |

- Formatting: none; the value is user data and is never translated.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a value a person copies, such as a design token: the value in monospace with an always-visible copy button. Activating it copies the value and briefly confirms.

File: `examples/copy-text/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` for dense tables and lists, `medium` (the default) for prose and cards.

File: `examples/copy-text/sizes.vue`

### Layout

#### Long value

Use for a long value in a narrow container, such as a CNAME in a details panel: the value stays on one line and truncates in the middle, so its end stays visible. Name the copy button with `aria-label` when the value has a label of its own; without one the button is named `Copy` and the full value.

File: `examples/copy-text/long-value.vue`

#### Wrap lines

Use `wrap-lines` when the person must read the whole value, such as a CNAME they type into a DNS provider: the value breaks onto more lines instead of truncating, and the copy button sits at the top of the first line.

File: `examples/copy-text/wrap-lines.vue`
