---
title: "Payment Brand"
description: "The card-brand plate shown beside a payment card: a small bordered plate with the network's mark (Visa, Mastercard, American Express, Diners Club, JCB, Discover, Elo, Hipercard, UnionPay) drawn in one colour in theme…"
import: "@aziontech/ui/payment-brand"
structure: monolithic
stability: ga
url: https://design.azion.run/components/payment-brand
md_url: https://design.azion.run/components/payment-brand.md
json_url: https://design.azion.run/components/payment-brand.json
---

# Payment Brand

> The card-brand plate shown beside a payment card: a small bordered plate with the network's mark (Visa, Mastercard, American Express, Diners Club, JCB, Discover, Elo, Hipercard, UnionPay) drawn in one colour in theme tokens, so it reads in light, dark and forced colors without a raster image or a brand hex. It replaces the design sample's `CardBrandMark` (a Visa plate on a hard-coded blue fill), the Console Kit's card flag block (six colored SVG logos) and the inline Visa SVG the account blocks repeated. A brand it does not draw (Maestro, Hiper, or any unknown value) shows a generic card glyph and keeps the brand's name for assistive technology.

- Import: `import PaymentBrand from '@aziontech/ui/payment-brand'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [payment-brand.json](payment-brand.json)

## Usage

```vue
<script setup>
  import PaymentBrand from '@aziontech/ui/payment-brand'
</script>

<template>
  <div class="flex items-center gap-(--spacing-sm)">
    <PaymentBrand brand="visa" />
    <span class="text-label-md text-(--text-default)">Ending in 4242</span>
  </div>
</template>
```

## When to use

- Use PaymentBrand for the card network plate next to a payment card.
- A payment method row, a checkout summary or a billing table names the card on file: the plate sits before `Ending in 4242` or `Visa •••• 4242`.
- A list of saved cards where the brand helps the reader tell them apart.

## When not to use

- The Azion logo: use `Brand`.
- A partner or integration logo (Git providers, clouds): use the product's logo asset or an `Avatar`.
- A status or category of the card (expired, default): use `Tag` beside the plate.

## Do

- Pass the brand as the payment API returns it; the plate normalizes `American Express`, `american_express`, `Diners Club` and casing.
- When the row text already says the brand (`Visa •••• 4242`), set `decorative` so the name is not read twice; when the text says only `Ending in 4242`, leave the plate named.
- Keep the plate at `medium` in rows and forms, `small` inside dense tables.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `label` is now `ariaLabel`.

## Related

- [brand](brand.md): the same idea for the Azion lockup: an inline mark, sized by token.
- [tag](tag.md): put `Default` or `Expired` next to the plate, not inside it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `brand` | `string` | `''` | The card network as the payment API names it (`visa`, `mastercard`, `amex`, `American Express`, `diners`, `jcb`, `discover`, `elo`, `hipercard`, `unionpay`…). Unknown values draw the generic card glyph. |
| `size` | `'small' \| 'medium'` | `'medium'` | Plate size: `small` 20 × 32 px for dense tables, `medium` 28 × 40 px for rows and forms. |
| `ariaLabel` | `string` | `''` | Accessible name. Empty uses the brand's name (`Visa`), or the catalog's `Card` for an unknown brand. |
| `decorative` | `boolean` | `false` | Hide the plate from assistive technology when the text next to it already names the brand. |

## States

- `data-brand` on the root: `visa` | `mastercard` | `amex` | `diners` | `jcb` | `discover` | `elo` | `hipercard` | `unionpay` | `unknown`.
- `data-size`: `small` | `medium`.
- `data-glyph`: `mark` when the brand has a drawn mark, `generic` otherwise.
- The Mastercard mark is two equal circles at the same opacity whose overlap reads darker, the network's own one-colour form; one solid circle beside a faded one would read as a switch knob in its track.

## Accessibility

- The root is `role="img"` named by `ariaLabel` (the consumer writes `aria-label`) or the brand's name; with `decorative` it is `aria-hidden="true"` and has no role.
- The SVG inside is `aria-hidden` and not focusable; the plate takes no focus.

## Right-to-left

- Layout: the plate is symmetric; no logical spacing inside it.
- Icons: brand marks are not mirrored (they are logos).
- Keyboard: none.

## Responsive

- Container queries: none.
- Narrow: fixed size; `shrink-0` so a row never squeezes it.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `paymentBrand.unknown` | `Card` | `ariaLabel` |

- Brand names (`Visa`, `Mastercard`, `American Express`, `Diners Club`, `JCB`, `Discover`, `Elo`, `Hipercard`, `UnionPay`) are trademarks and are not translated.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use beside the last digits of a saved card, such as `Ending in 4242` in a billing page: a Visa plate, named `Visa` because the text beside it does not say the brand.

File: `examples/payment-brand/default.vue`

### Sizes

#### Sizes

The whole scale side by side on one brand: `small` (20 × 32 px) for a dense table, `medium` (28 × 40 px, the default) for a row or a form.

File: `examples/payment-brand/sizes.vue`

### Content

#### Brands

Use to check which brand names draw a mark: every drawn mark (Visa, Mastercard, American Express, Diners Club, JCB, Discover, Elo, Hipercard, UnionPay) and the generic card glyph for a brand without a mark (Maestro). Pass the brand as the payment API returns it: names are normalized.

File: `examples/payment-brand/brands.vue`
