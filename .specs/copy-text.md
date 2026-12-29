---
name: copy-text
category: content
structure: monolithic
status: implemented
spec_version: 7
template: 2
checksum: d9f2dca3b8234ea217d75591146262ba06caa96a39c26ad351aa6f03a51e2f91
created: 2026-11-16
last_updated: 2026-12-29
---

# CopyText — Component Spec

## Purpose

CopyText shows one code value (a CSS custom property, a utility class, a CNAME, a key ID, a one-line command) in monospace on one line inside a quiet bordered box, with an always-visible `CopyButton` still at its inline end that copies the value. A value longer than the box scrolls sideways inside it. It composes `CopyButton` for the clipboard write, the copied confirmation, the live announcement and the manual-copy fallback, so it re-implements none of them. Unlike `CopyButton` (icon only, no visible value) and `TableCellId` (an identifier laid out for a table cell), CopyText is the inline "show this value and let me copy it" pattern for prose, key/value lists, token tables and cards.

## When to use

- Show a short code value the reader will paste elsewhere, next to its label: a design token (`--spacing-2xl`), a class (`p-(--spacing-2xl)`), a CNAME, an API key ID, a one-line CLI command.
- With `bordered` off, a fact in a details list or a value inside a line of text: the value takes the type around it.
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
- The value never wraps and is never cut with an ellipsis: what does not fit scrolls sideways, under a fade on the edge that hides more. One click or long press on the value selects all of it.
- Values stacked in one form or drawer fill the same column (`w-full`; `KeyValueList` does it for a boxed value), so the boxes and their copy buttons line up.
- Keep the box for a value to paste elsewhere (a form, a drawer, setup steps, a reference). Turn `bordered` off for a fact beside other facts.
- Set `copyValue` when the text shown is grouped for reading (`JBSW Y3DP`) and the clipboard needs it without the spaces.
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
| `copiedLabel` | `string` | `''` | false | Accessible name of the copy button while the copied state shows. Empty uses the locale catalog (`Copied`). |
| `copyValue` | `string` | `''` | false | Text the copy button copies, when it differs from the text shown (a key grouped in fours); defaults to `value`. |
| `size`      | `'small' \| 'medium'` | `'medium'` | false    | Size token; sets the code typography and the height of the box and its copy button (28 px or 32 px).         |
| `bordered` | `boolean` | `true` | false | Draws the box. Turn off for a fact or a line of text: the value takes the type around it and the copy button its own border. |

## Events

| Event  | Payload                              | Notes                                                                                           |
| ------ | ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| `copy` | `(event: MouseEvent, value: string)` | Re-emitted from the composed `CopyButton` after a successful write; `value` is the copied text. |

## Slots

| _none_ | — | — |

## States

- Visual states: `idle`, `copied` (owned by the composed `CopyButton`: check glyph, tooltip and polite announcement for 2 s), `focus-visible` on the copy button.
- `data-size` mirrors `size` on the root.
- `data-bordered` is present while the box is drawn. In the box the copy button is `ghost`; without it, `outline`, as in the table cells.
- The value carries `data-overflow-start` and `data-overflow-end` while text is hidden past that edge.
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
| surface                 | `var(--bg-surface)`                    |
| border                  | `var(--border-default)`                  |
| text                    | `var(--text-default)`                  |
| height                  | `var(--height-control-md)`, `var(--height-control-sm)` |
| spacing (value)         | `var(--spacing-xs)`                    |
| fade                    | `var(--spacing-lg)`                    |
| shape                   | `var(--shape-control)`                 |
| ring                    | `var(--ring-color)` (via `IconButton`) |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Pattern: static text plus a native `button` (WAI-ARIA APG Button pattern, provided by `CopyButton`). The value is plain text, readable and selectable; the copy button is the only tab stop while the value fits.
- A value that does not fit is a second tab stop, before the button: a `group` named by the value, `tabindex="0"`, with an inset focus ring, that the left and right arrow keys scroll. The tab stop goes away when the value fits.
- Visible focus: inherited from `IconButton` (`focus-ring-offset`).
- Keyboard map: `Tab` focuses the copy button; `Enter` / `Space` copies; `Esc` closes the manual-copy popover when the clipboard is blocked (owned by `CopyButton`).
- ARIA: the copy button's name is `ariaLabel` or `Copy {value}` (it carries the full value even while part of the text is hidden); `Copied` replaces it for 2 s and is announced through CopyButton (`useAnnouncer`).
- Attributes: consumer `class`, `id` and listeners land on the root `span` (`inheritAttrs: false` + `v-bind="$attrs"`).
- Contrast ≥4.5:1 for the value (`--text-default` on `--bg-surface`) and ≥3:1 for the copy glyph.
- `motion-reduce:transition-none` on every motion (inherited).
- Touch target: the copy button is 28 px (`small`) or 32 px (`medium`), above the 24 px minimum, with IconButton's 44 px hit area on `pointer: coarse`.

## Internationalization

| Key             | English source | Override prop         |
| --------------- | -------------- | --------------------- |
| `copyText.copy` | `Copy {value}` | `ariaLabel`           |
| `common.copied` | `Copied`       | `copiedLabel` (from `CopyButton`) |

- Formatting: none; the value is user data and is never translated.

## Right-to-left

- Layout: logical utilities only (`me-auto`, `-me-px`); the copy button sits at the inline end, so it moves to the left under `dir="rtl"`.
- Icons: the copy and check glyphs do not mirror.
- Keyboard: no arrow-key logic.
- User data: the value is code, rendered with `dir="ltr"` so `--spacing-2xl` and `p-(--spacing-2xl)` never reorder inside a right-to-left page.

## Responsive

- Container queries: none; the box is inline and as wide as its value, capped at `max-w-full`.
- Every width: the value never wraps (`whitespace-pre`, so every space shows; a line break shows as a space). What does not fit scrolls sideways natively, by finger, trackpad and keyboard, with no scrollbar drawn; `useScrollEdges` measures the hidden part and fades that edge.
- The box carries the height of a control of its size (28 px or 32 px, on touch too), borders included; the copy button overlaps the border by 1 px, so its middle is the middle of the box.
- Touch: the copy button is always visible (no hover-only affordance); 28 / 32 px with a 44 px hit area on `pointer: coarse`.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; only the value scrolls, inside its own box.

## Performance

- Bundle budget: the `copy-text` entry in `.size-limit.json` (`CopyButton` plus the wrapper; the manual-copy popover stays an async chunk).
- Runtime budget: one `ResizeObserver` per value; one timer owned by `CopyButton`. The fade classes are added only while text is hidden, so a server-rendered table of values stays light.
- Heavy parts: none beyond CopyButton's lazy fallback popover.

## Examples

- Default
- Sizes: composite example rendering `small` and `medium` side by side.
- Plain: `bordered` off, a request ID as a fact. Justified: it is the look every details list uses.
- Long value: a long CNAME in a narrow container. Justified: the sideways scroll is the main layout behaviour of the component.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
