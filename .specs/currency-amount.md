---
name: currency-amount
category: content
structure: monolithic
status: implemented
spec_version: 7
checksum: f437c3874875b4fb2db3008e104e0dcae0e412ef61ef62212624f9071d2b37b0
created: 2026-05-22
last_updated: 2026-12-28
---

# CurrencyAmount — Component Spec

## Purpose

Use CurrencyAmount to typeset one money amount anywhere; a money metric with a delta and a sparkline is a StatTile.

Typesets one monetary amount as three separately-styled parts (the currency symbol, the figure, and a trailing period or unit) so money reads the same everywhere in the product instead of being a formatted string each screen spells its own way. The suffix carries the code typeface (`text-label-code-*`), which keeps the unit visually subordinate to the figure and aligns the whole set with the way the system typesets metered values.

The size ladder is the house one (`small` / `medium` / `large`) and each step is a different reading distance: `small` is an amount inside a table row or a list cell, `medium` an amount stated as a fact on a card, `large` the headline figure of a pricing card. `large` sets the suffix on the baseline of the figure, at every width, rather than centring it, because a 56px numeral centred against a 14px unit reads as two unrelated pieces of text.

## When to use

- Any monetary amount in the product: a price in a table row or list cell (`small`), an amount stated on a card (`medium`), the headline figure of a pricing card (`large`).
- An amount followed by a period or unit (`/ month`, `/ GB`) that should read as secondary to the figure.

## When NOT to use

- You need a full pricing tier with plan name, caveat and action: use `pricing-card`.
- The headline figures are not money (throughput, uptime, data centers): use `stats`.

## Related

- `pricing-card`: composes CurrencyAmount for its price, `medium` or `large` depending on `slotPosition`.
- `stats`: display-scale figures for metrics that aren't money.
- `stats-section`: page section of big figures with their own prefix and unit.

## Best practices

- Pass `value` already formatted as a string (`'1,250.00'`). The component does no number or locale formatting.
- `prefix` defaults to `'$'`; set `prefix=""` to drop the symbol. The suffix renders only when `suffix` is set.
- Pick `size` by reading distance, not by available space: `small` in tables and lists, `medium` (the default) on cards, `large` only for a headline price.
- Don't restyle the parts with classes; each size takes its typography from the `text-amount-*` and `text-label-code-*` tokens.

## Usage

```vue
<script setup>
  import CurrencyAmount from '@aziontech/ui/currency-amount'
</script>

<template>
  <CurrencyAmount
    value="20"
    prefix="$"
    suffix="/ month"
    size="medium"
  />
</template>
```

## Props

| Prop     | Type                             | Default    | Required | JSDoc                                                                         |
| -------- | -------------------------------- | ---------- | -------- | ----------------------------------------------------------------------------- |
| `value` | `string` | `''` | false | Amount, already formatted, without the symbol. |
| `prefix` | `string` | `'$'` | false | Text before the amount, usually the currency symbol. Empty hides it. |
| `suffix` | `string` | `''` | false | Text after the amount, such as `/ month`. Empty hides it. |
| `size`   | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Size token; affects typography and the gap between the figure and the suffix. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default` only; the amount is static text.

## Motion & Animations

_none_

## Tokens

| Region                                 | Token (TOKENS.md)     |
| -------------------------------------- | --------------------- |
| amount typography — `small`            | `.text-amount-sm`     |
| amount typography — `medium`           | `.text-amount-md`     |
| amount typography — `large`            | `.text-amount-lg`     |
| suffix typography — `small`            | `.text-label-code-sm` |
| suffix typography — `medium` / `large` | `.text-label-code-md` |
| amount text                            | `var(--text-default)` |
| suffix text                            | `var(--text-muted)`   |
| gap — `small`                          | `var(--spacing-2xs)`  |
| gap — `medium` / `large`               | `var(--spacing-xs)`   |

## Theme gaps

_none_: the amount's `-0.08em` letter-spacing, previously shipped without, is now carried by the dedicated `text-amount-sm` / `-md` / `-lg` tokens (`packages/theme/src/tokens/semantic/typography.js`). Each mirrors the heading/label token the amount used to borrow: same size ramp, same leading, same weight, and adds the tracking. It is expressed in `em` because the design specifies one proportional ratio (−1.28px @16px, −1.92px @24px, −4.48px @56px), which the `rem`-based `tracking.js` scale cannot hold; dedicated tokens rather than tracking on the borrowed ones, because `text-heading-2xl` sets every hero headline in the system and a hero is prose, not a numeral.

> Follow-up outside this spec: the three new tokens are not yet listed in `contributing/docs/TOKENS.md` (this pipeline may not edit that file). Whoever owns the catalog should add them beside the `text-heading-*` / `text-label-*` families.

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the amount is text and is not focusable.
- Not interactive and not focusable; no keyboard map.
- ARIA: no role; a `span` read as text, in the order prefix, value, suffix.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: not applicable, the amount is not interactive.
- Right-to-left: the prefix and the value sit in one group with `dir="ltr"`, so `$184.20` keeps its order on a right-to-left page; the suffix is placed after it in the page direction.

## Right-to-left

- The symbol and the figure sit in one `dir="ltr"` group (`currency-amount__amount`), so `$20` never flips to `20$` in a right-to-left page. The suffix stays outside the group and follows the amount in the page's reading order; its own text takes `dir="auto"`, so `/mo` never reads `mo/`.

## Examples

- Default
- Sizes (small / medium / large)

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
