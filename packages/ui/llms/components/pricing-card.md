---
title: "Pricing Card"
description: "One tier of a pricing table: what it is called, what it costs, what that price includes, and the one action that moves the account onto it."
import: "@aziontech/ui/pricing-card"
structure: monolithic
stability: ga
url: https://design.azion.run/components/pricing-card
md_url: https://design.azion.run/components/pricing-card.md
json_url: https://design.azion.run/components/pricing-card.json
---

# Pricing Card

> One tier of a pricing table: what it is called, what it costs, what that price includes, and the one action that moves the account onto it. The card owns the typographic hierarchy of a price (an overline plan name, the amount as the headline figure, and the billing caveat under it in muted body copy) so a row of tiers reads as a comparison rather than as three differently-typeset cards.

- Import: `import PricingCard from '@aziontech/ui/pricing-card'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX), site pages (page JSON)
- API as JSON: [pricing-card.json](pricing-card.json)

`actionsPosition` is the axis that decides which of the two compositions the card is. **`bottom`** is the compact tier: the name, a `medium` amount and the caveat stack at the top, the action follows, and the slot sits under it, a card sized by its own content, for a row of tiers a reader scans. With nothing in the default slot the `bottom` card renders no slot region at all, so it ends at its action instead of under an empty band. **`middle`** is the full tier: the amount becomes the `large` headline figure, the caveat moves up to `body-md`, the slot grows to fill the card, and the action is pinned to the bottom edge so a row of `middle` cards has its buttons on one line whatever each tier's feature list holds. The `middle` slot reserves a 160px band (`min-h-40`) only with `equalHeight`; a lone card is sized by what it holds. The built-in action is `outline` (`bottom`) or `secondary` (`middle`); on the card that shows its tag (`showTag`, the tier the row singles out, such as Popular) it is `primary`, so the recommended plan carries the one filled button in the row. The default period is `/ month`: `/ mon` read as Monday. The three built-in strings (tag `Popular`, period `/ month`, action `Label`) come from the shared locale catalog (`pricingCard.tag`, `pricingCard.perMonth`, `pricingCard.action` in `en`, `es` and `pt-BR`), so a Spanish or Portuguese app shows its own words; a prop that is set always wins. `variant` decides only whether the card draws its own surface (`contained`) or sits on the one behind it (`ghost`); it never changes the composition. The name, the amount and the caveat are **one column**, capped at `--container-xs` (348px) rather than at the card's full width: the caveat is a sentence about the price directly above it, so it wraps on the price's measure. The cap shipped as `--container-3xs` (256px): two rungs down the ladder, and too narrow for the copy it holds. 256px sets `body-md` at roughly 33 characters, under the 45–75 a prose measure wants, and all three billing caveats on the sample pricing page (66, 69 and 84 characters) ran to three lines there. At 348px the measure is ~46 characters and the same three set in two, while the card's own content box at 1440 is 413px, so the caveat is still held to the price's column instead of the card's. The card carries **one** prose region: the pricing caveat, below the amount. It used to carry a second paragraph above the amount as well, and with `equalHeight` reserving a band for each, a row of tiers showed two two-line muted blocks around every price doing the same visual job. The design has a single prose region, below the amount, so that is the one the card keeps; a tier's positioning sentence belongs to whatever the consumer puts in the slot. `equalHeight` makes a ROW of cards read as one comparison. Every region is content-sized by default, which is right for a single card and wrong for three side by side: a tier with a two-line caveat and a tier with none put their feature lists on different lines, and the reader has to re-find the row in every column. It reserves **three** lines for the caveat, in `lh` so the reservation follows the type token rather than a hard-coded height. Three is the design's 64px band expressed in whole lines of the region's own token (`body-md` is a 22px line box, so `3lh` is 66px; `2lh` is 44px and twenty short): it shipped as `2lh`, and the shortfall stayed invisible until a tier's caveat ran to three lines at the region's then-256px measure, overflowed the band, and pushed that column's feature list 22px below the other two. Opt-in, because reserving empty lines is wrong for a lone card; set it on every card in the row. The reservation (the caveat's three lines and the `middle` slot's 160px band) holds from the `md` breakpoint up, where the cards sit side by side; below it the cards stack in one column and nothing is reserved. A caveat past three lines still pushes the row down, like any overflow. The plan title is an **overline** (`.text-overline-md` on an `<h3>`): the token carries the display face, the uppercase transform and the widest tracking step, so the tier reads as a label on the card rather than as a title competing with the price beneath it. It stays an `<h3>` for the document outline (the tier is the section heading) while looking like an overline. There is no built-in plan name: set `title` on every card. When the price already names the plan (`value` equals `title`, ignoring case and spaces, as `Free` over `Free`), the overline is visually hidden (`data-in-price`, `sr-only`): the heading stays in the outline for a screen reader, and the card stops printing the plan name twice.

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import PricingCard from '@aziontech/ui/pricing-card'

  const upgrade = () => {}
</script>

<template>
  <PricingCard
    title="Pro"
    value="20"
    prefix="$"
    suffix="/ month"
    pricing-details="Billed annually or $25/mo billed monthly."
    actions-position="middle"
    variant="contained"
    tag-label="Popular"
    show-tag
    equal-height
  >
    <ul>
      <li>Unlimited applications</li>
      <li>Real-time metrics</li>
    </ul>
    <template #actions>
      <Button
        label="Upgrade to Pro"
        variant="secondary"
        size="large"
        @click="upgrade"
      />
    </template>
  </PricingCard>
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<PricingCard>` tag `DocMarkdown` mounts (braced attribute values are JSON). The site places it through `pricing-plans-section`; the slots stay Vue.

## When to use

- One tier in a row of plans: plan name, price, billing caveat, one action and the tier's feature list.
- A compact tier sized by its content (`actions-position="bottom"`), or a full tier whose action is pinned to the bottom so a row's buttons line up (`actions-position="middle"`).
- A tier set on the surface behind it (`variant="ghost"`) inside a section that already draws the frame.

## When not to use

- You need the whole plans band of a pricing page, with the billing-period toggle and the framed row: use `pricing-plans-section`.
- You need a feature-by-feature comparison across plans: use `plan-comparison-section`.
- You only need to show an amount, in a table cell or a summary: use `currency-amount`.
- The card holds general content rather than a price: use `card`.

## Do

- In a row of tiers, set `equalHeight` on every card so each caveat reserves the same band and the feature lists start on one line.
- Keep `pricing-details` to the billing caveat. A tier's positioning sentence goes in the default slot with the feature list.
- The card emits no events, and the built-in button has no handler. To act on the click, fill the `actions` slot with your own `Button`.
- Hide the symbol or the period with `:show-prefix="false"` / `:show-suffix="false"` (for example on a custom-quote tier) instead of clearing `prefix` / `suffix`.
- Mark at most one card in a row with `show-tag` and `tag-label`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `planTitle` is now `title`.
- `slotPosition` is now `actionsPosition`.
- `aligned` is now `equalHeight`.
- `kind` is now `variant`; values: `transparent` → `ghost`.

## Related

- [currency-amount](currency-amount.md): typesets the amount inside the card; use it directly for prices outside a tier card.
- [pricing-plans-section](pricing-plans-section.md): the page section that lays out a row of plan cards with the billing toggle.
- [plan-comparison-section](plan-comparison-section.md): the matrix that sits under the plan cards.
- [card](card.md): generic bordered card with header, content and footer regions.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Plan name shown as the card heading. |
| `pricingDetails` | `string` | `''` | Caveat under the price, such as the billing terms. |
| `showPricingDetails` | `boolean` | `true` | Shows the pricing details line. |
| `showTag` | `boolean` | `false` | Shows the tag beside the plan name. |
| `tagLabel` | `string` | `undefined` | Text of the tag beside the plan name. Absent uses the locale catalog (`pricingCard.tag`, `Popular`). |
| `equalHeight` | `boolean` | `false` | Reserves the caveat's band so a row of cards aligns row-for-row from the medium breakpoint, where cards sit side by side. Set it on every card in the row. |
| `actionsPosition` | `'bottom' \| 'middle'` | `'bottom'` | Composition of the card: `bottom` puts the actions right under the price, with the default slot after them; `middle` puts the default slot between the price and the actions, which are pinned to the bottom edge. |
| `variant` | `'contained' \| 'ghost'` | `'contained'` | Whether the card draws its own surface: `contained` has a border and a surface, `ghost` sits on the page. |
| `value` | `string` | `'20'` | Price amount, already formatted, without the currency symbol. |
| `prefix` | `string` | `'$'` | Text before the amount, usually the currency symbol. |
| `suffix` | `string` | `undefined` | Text after the amount, usually the billing period. Absent uses the locale catalog (`pricingCard.perMonth`, `/ month`). |
| `showPrefix` | `boolean` | `true` | Shows the prefix. |
| `showSuffix` | `boolean` | `true` | Shows the suffix. |
| `actionLabel` | `string` | `undefined` | Label of the default action button. Absent uses the locale catalog (`pricingCard.action`, `Label`); an empty string renders no button. |
| `animated` | `boolean` | `false` | Fades the old price out and the new one in when the price changes, such as on a billing-period switch. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `actions` | — | Named slot. |
| `default` | — | Main content. |

## States

- Visual states: `default` only; the card itself is static. The action keeps the states of `Button`.
- Title in the price: `data-in-price` on the title when `value` equals `title` (ignoring case and spaces); the title is visually hidden and stays the card's heading.
- Animated: with `animated`, a change of `value`, `prefix` or `suffix` fades the old price out and the new one in (`data-animated` on the root); without it the price swaps in place

## Accessibility

- Keyboard map: the card is not focusable; `Tab` reaches the action (and anything in the slots), and `Enter` or `Space` presses it.
- ARIA: the root is an `article` and its title is an `h3`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for one plan on a pricing page or in an upgrade flow: `variant="contained"` draws the card's own border and surface, and `actions-position="bottom"` stacks the action under the price. Without a tag the default action is an outline button.

File: `examples/pricing-card/default.vue`

#### Ghost

Use when the card sits on a band or a panel that already frames it: `variant="ghost"` draws no surface and sits on the page. Both slot positions, `bottom` and `middle`, work on it.

File: `examples/pricing-card/ghost.vue`

### Content

#### With tag

Use to single out the plan you recommend: `show-tag` renders a highlight tag next to the plan title, and the default action becomes a primary button.

File: `examples/pricing-card/with-tag.vue`

#### Custom features and actions

Use to list what the plan includes and to bring your own action: the default slot holds a `PlanFeatureList` of the plan's features (the same check marks and type as every plan list), and the actions slot replaces the default button.

File: `examples/pricing-card/slots.vue`

### Layout

#### Actions middle

Use when a feature list follows the price: `actions-position="middle"` puts the default slot between the price and the action, and pins the action to the bottom edge. Without a tag the default action is a secondary button here.

File: `examples/pricing-card/actions-middle.vue`

#### Aligned

Use for a row of tiers whose copy is uneven: Hobby has no billing caveat, Pro has one line and Enterprise two. With `equal-height` every region sits on the same line in all three cards, so the row reads as one comparison. Drop the prop and each card sizes to its own copy, staggering the feature lists and the buttons.

File: `examples/pricing-card/aligned.vue`

### Behavior

#### Animated

Use with a billing-period toggle that switches the card's price: with `animated` the old price fades out and the new one fades in. Under reduced motion the price swaps in place.

File: `examples/pricing-card/animated.vue`

### Compositions

#### Markdown

Use to put a plan in a docs page: `DocMarkdown` turns a `<PricingCard>` tag into a real `PricingCard`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/pricing-card/markdown.vue`
