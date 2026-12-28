---
name: copy-text
category: content
structure: monolithic
status: implemented
spec_version: 6
template: 2
checksum: 2cc521c623dd13da5b4eb2094274831f3abccb5e4365c09e2937049dffe050d0
created: 2026-11-16
last_updated: 2026-12-28
---

# CopyText — Component Spec

## Purpose

CopyText shows one code value (a CSS custom property, a utility class, a CNAME, a key ID, a one-line command) in monospace inside a quiet bordered box, with an always-visible `CopyButton` at its inline end that copies the value. It composes `CopyButton` for the clipboard write, the copied confirmation, the live announcement and the manual-copy fallback, so it re-implements none of them. Unlike `CopyButton` (icon only, no visible value) and `TableCellId` (an identifier laid out for a table cell), CopyText is the inline "show this value and let me copy it" pattern for prose, key/value lists, token tables and cards.

## When to use

- Show a short code value the reader will paste elsewhere, next to its label: a design token (`--spacing-2xl`), a class (`p-(--spacing-2xl)`), a CNAME, an API key ID, a one-line CLI command.
- Token tables, key/value rows, setup steps and cards outside a data table.

## When NOT to use

- The value is not shown, only copied: use `copy-button`.
- An identifier inside a data table cell: use `table-cell-id`.
- A multi-line snippet or a block of code: use `code-block`.
- A keyboard shortcut: use `kbd`.
- A secret that must stay masked until revealed: use `password-input` (`readonly`) with a `copy-button`.

## Related

- `copy-button`: the control CopyText composes; use it alone when the value is not displayed.
- `table-cell-id`: the same idea laid out for a table cell (fills the cell, outline button).
- `code-block`: multi-line code with its own copy control.
- `kbd`: keycaps for shortcuts, not copyable values.

## Best practices

- Pass the exact text in `value`; CopyText shows and copies the same string.
- Keep values to one line. A long value truncates in the middle: the start ends in an ellipsis and its last characters (up to 12, a third of the value at most) stay visible, so `acme-store-pr…example.com` still shows how the value ends. The full value stays in the `title`, in the accessible name of the copy button and in the clipboard.
- Set `wrapLines` where the reader must see the whole value to choose it (an asset name, an import path in a reference list), so it wraps instead of losing its middle.
- Pass `ariaLabel` when the value alone does not say what it is (`Copy CNAME`); the default reads `Copy {value}`.
- Listen to `copy` for analytics or a toast; it fires only after the clipboard write succeeds.
- Use `size="small"` in dense tables and lists.

## Usage

```vue
<script setup>
  import CopyText from '@aziontech/ui/copy-text'
</script>

<template>
  <CopyText value="--spacing-2xl" />
</template>
```

## Props

| Prop        | Type                  | Default    | Required | JSDoc                                                                                          |
| ----------- | --------------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------- |
| `value`     | `string`              | `—`        | true     | The code value shown and copied to the clipboard.                                              |
| `ariaLabel` | `string`              | `''`       | false    | Accessible name of the copy button. Empty uses the locale catalog (`Copy {value}`).            |
| `size`      | `'small' \| 'medium'` | `'medium'` | false    | Size token; sets the code typography and the size of the copy button (28 px or 32 px).         |
| `wrapLines` | `boolean`             | `false`    | false    | Wraps a long value onto more lines, breaking anywhere, instead of truncating it in the middle. |

## Events

| Event  | Payload                              | Notes                                                                                           |
| ------ | ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `copy` | `(event: MouseEvent, value: string)` | Re-emitted from the composed `CopyButton` after a successful write; `value` is the copied text. |

## Slots

| _none_ | — | — |

## States

- Visual states: `idle`, `copied` (owned by the composed `CopyButton`: check glyph, tooltip and polite announcement for 2 s), `focus-visible` on the copy button.
- `data-size` mirrors `size` on the root.
- `data-wrap` is present while `wrapLines` is on; the copy button then stays level with the first line.
- The composed `CopyButton` carries `data-state` (`idle` | `copied`).
- Clipboard blocked: the composed `CopyButton` opens its manual-copy popover (see `.specs/copy-button.md`); CopyText adds nothing.
- Empty `value`: the box renders empty and the copy click is a no-op (CopyButton ignores an empty value).
- `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed`: not states of this component, it is a static value with one action.

## Motion & Animations

| Trigger                         | Animation / Transition                                    | Token                                        | Reduced-motion fallback                     |
| ------------------------------- | --------------------------------------------------------- | -------------------------------------------- | ------------------------------------------- |
| copy button hover and icon swap | inherited from `CopyButton` / `IconButton`                | `@aziontech/theme` semantic duration + curve | `motion-reduce:transition-none` (inherited) |
| tooltip open / close            | owned by the composed `Tooltip` (see `.specs/tooltip.md`) | `primitives/animations/animate.js`           | handled by `Tooltip`                        |

## Tokens

| Region                  | Token (TOKENS.md)                      |
| ----------------------- | -------------------------------------- |
| typography (medium)     | `.text-label-code-md`                  |
| typography (small)      | `.text-label-code-sm`                  |
| typography (small wrap) | `.text-body-code-sm`                   |
| surface                 | `var(--bg-surface)`                    |
| border                  | `var(--border-default)`                  |
| text                    | `var(--text-default)`                  |
| spacing (inline start)  | `var(--spacing-xs)`                    |
| spacing (text ↔ button) | `var(--spacing-2xs)`                   |
| shape                   | `var(--shape-control)`                 |
| ring                    | `var(--ring-color)` (via `IconButton`) |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Pattern: static text plus a native `button` (WAI-ARIA APG Button pattern, provided by `CopyButton`). The value is plain text, readable and selectable; only the copy button is interactive, so there is one tab stop.
- Visible focus: inherited from `IconButton` (`focus-ring-offset`).
- Keyboard map: `Tab` focuses the copy button; `Enter` / `Space` copies; `Esc` closes the manual-copy popover when the clipboard is blocked (owned by `CopyButton`).
- ARIA: the copy button's name is `ariaLabel` or `Copy {value}` (it carries the full value even when the visible text truncates); `Copied` replaces it for 2 s and is announced through CopyButton (`useAnnouncer`). The value has `title` set to the full value.
- Attributes: consumer `class`, `id` and listeners land on the root `span` (`inheritAttrs: false` + `v-bind="$attrs"`).
- Contrast ≥4.5:1 for the value (`--text-default` on `--bg-surface`) and ≥3:1 for the copy glyph.
- `motion-reduce:transition-none` on every motion (inherited).
- Touch target: the copy button is 28 px (`small`) or 32 px (`medium`), above the 24 px minimum, with IconButton's 44 px hit area on `pointer: coarse`.

## Internationalization

| Key             | English source | Override prop         |
| --------------- | -------------- | --------------------- |
| `copyText.copy` | `Copy {value}` | `ariaLabel`           |
| `common.copied` | `Copied`       | — (from `CopyButton`) |

- Formatting: none; the value is user data and is never translated.

## Right-to-left

- Layout: logical utilities only (`ps-`, `text-start`); the copy button sits at the inline end, so it moves to the left under `dir="rtl"`.
- Icons: the copy and check glyphs do not mirror.
- Keyboard: no arrow-key logic.
- User data: the value is code, rendered with `dir="ltr"` so `--spacing-2xl` and `p-(--spacing-2xl)` never reorder inside a right-to-left page.

## Responsive

- Container queries: none; the box is inline and as wide as its value, capped at `max-w-full`.
- Narrow (≤ 640 px or a narrow container): the value never wraps (`whitespace-pre`, so every space shows, also where the value splits; a line break shows as a space) and truncates in the middle, keeping its last characters; the copy button never shrinks. With `wrapLines` the value breaks anywhere onto more lines instead, and resets `white-space` so it still wraps inside a `nowrap` ancestor such as a table cell.
- The truncating value keeps 2 px of block padding (`py-0.5`) inside its clip, because the code typography sets a line height of 1: without it the clip cuts descenders (`g` in `--bg-canvas` reads as `q`).
- The wrapped value pads its block sides (4 px at `small`, 9 px at `medium`), so its first line is centred on the copy button and no line touches the border.
- Touch: the copy button is always visible (no hover-only affordance); 28 / 32 px with a 44 px hit area on `pointer: coarse`.
- Reflow: no horizontal scroll at 320 px and 200 % zoom, the value truncates instead.

## Performance

- Bundle budget: the `copy-text` entry in `.size-limit.json` (`CopyButton` plus the wrapper; the manual-copy popover stays an async chunk).
- Runtime budget: none: static; one timer owned by `CopyButton`.
- Heavy parts: none beyond CopyButton's lazy fallback popover.

## Examples

- Default
- Sizes: composite example rendering `small` and `medium` side by side.
- Long value: a long CNAME in a narrow container, to show truncation without wrapping. Justified: truncation is the main layout behaviour of the component and the reason it replaces the hand-rolled chip.
- Wrap lines: the same kind of value with `wrapLines`, shown whole on more lines. Justified: `wrapLines` is the other layout path of the value.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
