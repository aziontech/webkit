---
title: "Copy Text"
description: "CopyText shows one code value in monospace on one line inside a quiet bordered box, with an always-visible `CopyButton` still at its inline end that copies the value."
import: "@aziontech/ui/copy-text"
structure: monolithic
stability: ga
url: https://design.azion.run/components/copy-text
md_url: https://design.azion.run/components/copy-text.md
json_url: https://design.azion.run/components/copy-text.json
---

# Copy Text

> CopyText shows one code value (a CSS custom property, a utility class, a CNAME, a key ID, a one-line command) in monospace on one line inside a quiet bordered box, with an always-visible `CopyButton` still at its inline end that copies the value. A value longer than the box scrolls sideways inside it. It composes `CopyButton` for the clipboard write, the copied confirmation, the live announcement and the manual-copy fallback, so it re-implements none of them. Unlike `CopyButton` (icon only, no visible value) and `TableCellId` (an identifier laid out for a table cell), CopyText is the inline "show this value and let me copy it" pattern for prose, key/value lists, token tables and cards.

- Import: `import CopyText from '@aziontech/ui/copy-text'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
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
- With `bordered` off, a fact in a details list or a value inside a line of text: the value takes the type around it.
- Token tables, key/value rows, setup steps and cards outside a data table.

## When not to use

- The value is not shown, only copied: use `copy-button`.
- An identifier inside a data table cell: use `table-cell-id`.
- A multi-line snippet or a block of code: use `code-block`.
- A keyboard shortcut: use `kbd`.
- A secret that must stay masked until revealed: use `password-input` (`readonly`) with a `copy-button`.

## Do

- Pass the exact text in `value`; CopyText shows and copies the same string.
- The value never wraps and is never cut with an ellipsis: what does not fit scrolls sideways, under a fade on the edge that hides more. One click or long press on the value selects all of it.
- Values stacked in one form or drawer fill the same column (`w-full`; `KeyValueList` does it for a boxed value), so the boxes and their copy buttons line up.
- Keep the box for a value to paste elsewhere (a form, a drawer, setup steps, a reference). Turn `bordered` off for a fact beside other facts.
- Set `copyValue` when the text shown is grouped for reading (`JBSW Y3DP`) and the clipboard needs it without the spaces.
- Pass `ariaLabel` when the value alone does not say what it is (`Copy CNAME`); the default reads `Copy {value}`.
- Listen to `copy` for analytics or a toast; it fires only after the clipboard write succeeds.
- Use `size="small"` in dense tables and lists.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `wrapLines` was removed: delete it: the value scrolls on one line.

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
| `copiedLabel` | `string` | `''` | Accessible name of the copy button while the copied state shows. Empty uses the locale catalog (`Copied`). |
| `copyValue` | `string` | `''` | Text the copy button copies, when it differs from the text shown (a key grouped in fours); defaults to `value`. |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token; sets the code typography and the height of the box and its copy button (28 px or 32 px). |
| `bordered` | `boolean` | `true` | Draws the box. Turn off for a fact or a line of text: the value takes the type around it and the copy button its own border. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `copy` | `(event: MouseEvent, value: string)` | Re-emitted from the composed `CopyButton` after a successful write; `value` is the copied text. |

## States

- Visual states: `idle`, `copied` (owned by the composed `CopyButton`: check glyph, tooltip and polite announcement for 2 s), `focus-visible` on the copy button.
- `data-size` mirrors `size` on the root.
- `data-bordered` is present while the box is drawn. In the box the copy button is `ghost`; without it, `outline`, as in the table cells.
- The value carries `data-overflow-start` and `data-overflow-end` while text is hidden past that edge.
- The composed `CopyButton` carries `data-state` (`idle` | `copied`).
- Clipboard blocked: the composed `CopyButton` opens its manual-copy popover; CopyText adds nothing.
- Empty `value`: the box renders empty and the copy click is a no-op (CopyButton ignores an empty value).
- `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed`: not states of this component, it is a static value with one action.

## Accessibility

- Pattern: static text plus a native `button` (WAI-ARIA APG Button pattern, provided by `CopyButton`). The value is plain text, readable and selectable; the copy button is the only tab stop while the value fits.
- A value that does not fit is a second tab stop, before the button: a `group` named by the value, `tabindex="0"`, with an inset focus ring, that the left and right arrow keys scroll. The tab stop goes away when the value fits.
- Keyboard map: `Tab` focuses the copy button; `Enter` / `Space` copies; `Esc` closes the manual-copy popover when the clipboard is blocked (owned by `CopyButton`).
- ARIA: the copy button's name is `ariaLabel` or `Copy {value}` (it carries the full value even while part of the text is hidden); `Copied` replaces it for 2 s and is announced through CopyButton (`useAnnouncer`).
- Attributes: consumer `class`, `id` and listeners land on the root `span` (`inheritAttrs: false` + `v-bind="$attrs"`).

## Right-to-left

- Icons: the copy and check glyphs do not mirror.
- User data: the value is code, rendered with `dir="ltr"` so `--spacing-2xl` and `p-(--spacing-2xl)` never reorder inside a right-to-left page.

## Responsive

- Container queries: none; the box is inline and as wide as its value, capped at `max-w-full`.
- Every width: the value never wraps (`whitespace-pre`, so every space shows; a line break shows as a space). What does not fit scrolls sideways natively, by finger, trackpad and keyboard, with no scrollbar drawn; `useScrollEdges` measures the hidden part and fades that edge.
- The box carries the height of a control of its size (28 px or 32 px, on touch too), borders included; the copy button overlaps the border by 1 px, so its middle is the middle of the box.
- Touch: the copy button is always visible (no hover-only affordance); 28 / 32 px with a 44 px hit area on `pointer: coarse`.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; only the value scrolls, inside its own box.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `copyText.copy` | `Copy {value}` | `ariaLabel` |
| `common.copied` | `Copied` | `copiedLabel` (from `CopyButton`) |

- Formatting: none; the value is user data and is never translated.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a value a person copies, such as a design token: the value in monospace with an always-visible copy button. Activating it copies the value and briefly confirms.

File: `examples/copy-text/default.vue`

### Variants

#### Plain

Use `bordered` off for a fact or a line of text, such as a request ID in a details list: the value takes the type around it, and the copy button draws its own border.

File: `examples/copy-text/plain.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` for dense tables and lists, `medium` (the default) for prose and cards.

File: `examples/copy-text/sizes.vue`

### Layout

#### Long value

Use for a long value in a narrow container, such as a CNAME in a details panel: the value stays on one line and scrolls sideways inside the box, a fade shows that more is hidden, and the copy button stays still. Name the copy button with `aria-label` when the value has a label of its own; without one the button is named `Copy` and the full value.

File: `examples/copy-text/long-value.vue`
