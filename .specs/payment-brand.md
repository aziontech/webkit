---
name: payment-brand
category: content
structure: monolithic
status: implemented
spec_version: 8
template: 2
checksum: a494cb50f16be1ee27d84540d9b8d03bbf2def615d70d6bef391711c9de2735a
created: 2026-11-11
last_updated: 2026-12-28
---

# PaymentBrand — Component Spec

## Purpose

The card-brand plate shown beside a payment card: a small bordered plate with the network's mark (Visa, Mastercard, American Express, Diners Club, JCB, Discover, Elo, Hipercard, UnionPay) drawn in one colour in theme tokens, so it reads in light, dark and forced colors without a raster image or a brand hex. A brand it does not draw (Maestro, Hiper, or any unknown value) shows a generic card glyph and keeps the brand's name for assistive technology.

## When to use

- Use PaymentBrand for the card network plate next to a payment card.
- A payment method row, a checkout summary or a billing table names the card on file: the plate sits before `Ending in 4242` or `Visa •••• 4242`.
- A list of saved cards where the brand helps the reader tell them apart.

## When NOT to use

- The Azion logo: use `Brand`.
- A partner or integration logo (Git providers, clouds): use the product's logo asset or an `Avatar`.
- A status or category of the card (expired, default): use `Tag` beside the plate.

## Related

- `brand`: the same idea for the Azion lockup: an inline mark, sized by token.
- `tag`: put `Default` or `Expired` next to the plate, not inside it.

## Best practices

- Pass the brand as the payment API returns it; the plate normalizes `American Express`, `american_express`, `Diners Club` and casing.
- When the row text already says the brand (`Visa •••• 4242`), set `decorative` so the name is not read twice; when the text says only `Ending in 4242`, leave the plate named.
- Keep the plate at `medium` in rows and forms, `small` inside dense tables.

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

## Props

| Prop         | Type                  | Default    | Required | JSDoc                                                                                                                                                                                                      |
| ------------ | --------------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand`      | `string`              | `''`       | false    | The card network as the payment API names it (`visa`, `mastercard`, `amex`, `American Express`, `diners`, `jcb`, `discover`, `elo`, `hipercard`, `unionpay`…). Unknown values draw the generic card glyph. |
| `size`       | `'small' \| 'medium'` | `'medium'` | false    | Plate size: `small` 20 × 32 px for dense tables, `medium` 28 × 40 px for rows and forms.                                                                                                                   |
| `ariaLabel`  | `string`              | `''`       | false    | Accessible name. Empty uses the brand's name (`Visa`), or the catalog's `Card` for an unknown brand.                                                                                                       |
| `decorative` | `boolean`             | `false`    | false    | Hide the plate from assistive technology when the text next to it already names the brand.                                                                                                                 |

## Events

_none_

## Slots

_none_

## States

- `data-brand` on the root: `visa` | `mastercard` | `amex` | `diners` | `jcb` | `discover` | `elo` | `hipercard` | `unionpay` | `unknown`.
- `data-size`: `small` | `medium`.
- `data-glyph`: `mark` when the brand has a drawn mark, `generic` otherwise.
- The Mastercard mark is two equal circles at the same opacity whose overlap reads darker, the network's own one-colour form; one solid circle beside a faded one would read as a switch knob in its track.
- The plate has a card's corner (`--radius-sm`, 2 px), not the control radius: at 20 × 32 px the 6 px control radius made a pill, and two discs inside a pill read as a toggle switch.

## Motion & Animations

| Trigger | Animation / Transition | Token | Reduced-motion fallback |
| ------- | ---------------------- | ----- | ----------------------- |
| —       | none (static mark)     | —     | —                       |

## Tokens

| Region        | Token                   |
| ------------- | ----------------------- |
| plate         | `var(--bg-surface)`     |
| plate border  | `var(--border-default)` |
| mark          | `var(--text-default)`   |
| mark cut-outs | `var(--bg-surface)`     |
| plate radius  | `var(--radius-sm)`      |

## Theme gaps

| Figma variable  | Temporary primitive | Follow-up                                                                                      |
| --------------- | ------------------- | ---------------------------------------------------------------------------------------------- |
| card-brand fill | none (monochrome) | Azion UI draws marks monochrome, not in the network's colours. |

## Accessibility (WCAG 2.2 AA)

- The root is `role="img"` named by `ariaLabel` (the consumer writes `aria-label`) or the brand's name; with `decorative` it is `aria-hidden="true"` and has no role.
- The SVG inside is `aria-hidden` and not focusable; the plate takes no focus.
- Contrast: the mark is `--text-default` on `--bg-surface` (above 4.5:1 in both themes); forced colors draw it in `CanvasText` because it uses `currentColor`.

## Internationalization

| Key                    | English source | Override prop |
| ---------------------- | -------------- | ------------- |
| `paymentBrand.unknown` | `Card`         | `ariaLabel`   |

- Brand names (`Visa`, `Mastercard`, `American Express`, `Diners Club`, `JCB`, `Discover`, `Elo`, `Hipercard`, `UnionPay`) are trademarks and are not translated.

## Right-to-left

- Layout: the plate is symmetric; no logical spacing inside it.
- Icons: brand marks are not mirrored (they are logos).
- Keyboard: none.
- User data: none.

## Responsive

- Container queries: none.
- Narrow: fixed size; `shrink-0` so a row never squeezes it.
- Touch: not interactive.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `payment-brand` entry in `.size-limit.json` (the marks are inline paths; the catalog lookup brings `useTranslate`).
- Runtime budget: one SVG per plate.
- Heavy parts: none.

## Examples

- Default: a Visa plate before `Ending in 4242`.
- Sizes: `small` and `medium` side by side on one brand.
- Brands: every drawn mark plus the generic glyph, at the default size.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
