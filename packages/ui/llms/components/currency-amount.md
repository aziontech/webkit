---
title: "Currency Amount"
description: "Use CurrencyAmount to typeset one money amount anywhere; a money metric with a delta and a sparkline is a StatTile."
import: "@aziontech/ui/currency-amount"
structure: monolithic
stability: ga
url: https://design.azion.run/components/currency-amount
md_url: https://design.azion.run/components/currency-amount.md
json_url: https://design.azion.run/components/currency-amount.json
---

# Currency Amount

> Use CurrencyAmount to typeset one money amount anywhere; a money metric with a delta and a sparkline is a StatTile. Typesets one monetary amount as three separately-styled parts (the currency symbol, the figure, and a trailing period or unit) so money reads the same everywhere in the product instead of being a formatted string each screen spells its own way.

- Import: `import CurrencyAmount from '@aziontech/ui/currency-amount'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [currency-amount.json](currency-amount.json)

The suffix carries the code typeface (`text-label-code-*`), which keeps the unit visually subordinate to the figure and aligns the whole set with the way the system typesets metered values. The size ladder is the house one (`small` / `medium` / `large`) and each step is a different reading distance: `small` is an amount inside a table row or a list cell, `medium` an amount stated as a fact on a card, `large` the headline figure of a pricing card. `large` sets the suffix on the baseline of the figure, at every width, rather than centring it, because a 56px numeral centred against a 14px unit reads as two unrelated pieces of text.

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

## When to use

- Any monetary amount in the product: a price in a table row or list cell (`small`), an amount stated on a card (`medium`), the headline figure of a pricing card (`large`).
- An amount followed by a period or unit (`/ month`, `/ GB`) that should read as secondary to the figure.

## When not to use

- You need a full pricing tier with plan name, caveat and action: use `pricing-card`.
- The headline figures are not money (throughput, uptime, data centers): use `stats`.

## Do

- Pass `value` already formatted as a string (`'1,250.00'`). The component does no number or locale formatting.
- `prefix` defaults to `'$'`; set `prefix=""` to drop the symbol. The suffix renders only when `suffix` is set.
- Pick `size` by reading distance, not by available space: `small` in tables and lists, `medium` (the default) on cards, `large` only for a headline price.
- Don't restyle the parts with classes; each size takes its typography from the `text-amount-*` and `text-label-code-*` tokens.

## Related

- [pricing-card](pricing-card.md): composes CurrencyAmount for its price, `medium` or `large` depending on `slotPosition`.
- [stats](stats.md): display-scale figures for metrics that aren't money.
- [stats-section](stats-section.md): page section of big figures with their own prefix and unit.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Amount, already formatted, without the symbol. |
| `prefix` | `string` | `'$'` | Text before the amount, usually the currency symbol. Empty hides it. |
| `suffix` | `string` | `''` | Text after the amount, such as `/ month`. Empty hides it. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; affects typography and the gap between the figure and the suffix. |

## States

- Visual states: `default` only; the amount is static text.

## Accessibility

- Not interactive and not focusable; no keyboard map.
- ARIA: no role; a `span` read as text, in the order prefix, value, suffix.
- Right-to-left: the prefix and the value sit in one group with `dir="ltr"`, so `$184.20` keeps its order on a right-to-left page; the suffix is placed after it in the page direction.

## Right-to-left

- The symbol and the figure sit in one `dir="ltr"` group (`currency-amount__amount`), so `$20` never flips to `20$` in a right-to-left page. The suffix stays outside the group and follows the amount in the page's reading order; its own text takes `dir="auto"`, so `/mo` never reads `mo/`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a price in a table row or a list cell, such as the monthly price of a plan in a billing table: the `$` prefix, the figure and a billing-period suffix, at `size="small"`.

File: `examples/currency-amount/default.vue`

### Sizes

The whole scale side by side. Pick the size by reading distance: `small` in tables and lists, `medium` (the default) for an amount on a card, `large` only for the headline figure of a pricing card. `large` bottom-aligns the suffix against the figure; the smaller two centre it.

File: `examples/currency-amount/sizes.vue`
