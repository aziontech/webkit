---
title: "Pricing Plans Section"
description: "The plan cards at the top of Pricing: a billing-period toggle over a framed row of pricing cards, each with its plan name, its price for the picked period, what it includes and one button."
import: "@aziontech/ui/pricing-plans-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/pricing-plans-section
md_url: https://design.azion.run/components/pricing-plans-section.md
json_url: https://design.azion.run/components/pricing-plans-section.json
---

# Pricing Plans Section

> The plan cards at the top of Pricing: a billing-period toggle over a framed row of pricing cards, each with its plan name, its price for the picked period, what it includes and one button. The recommended plan sits on a raised surface and carries a tag. It is a page section: the site places it from a `{ _id: 'pricing-plans-section', props }` entry and binds `props` straight onto it, and it composes `registration-frame`, `toggle-group`, `card-grid`, `pricing-card` and `button`; the picked period is local state. The band runs full bleed (the page's inline inset only, closed by a bottom rule) and centres its frame at the site measure, with rules on its sides.

- Import: `import PricingPlansSection from '@aziontech/ui/pricing-plans-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [pricing-plans-section.json](pricing-plans-section.json)

## Usage

```vue
<script setup>
  import PricingPlansSection from '@aziontech/ui/pricing-plans-section'
</script>

<template>
  <PricingPlansSection
    anchor="plans"
    periods-aria-label="Billing period"
    :periods="[
      { label: 'Monthly', value: 'monthly' },
      { label: 'Annual', value: 'annual' }
    ]"
    :plans="[
      {
        name: 'Pro',
        highlighted: true,
        tagLabel: 'Popular',
        prices: [
          {
            period: 'monthly',
            value: '25',
            prefix: '$',
            suffix: '/mo',
            details: 'Billed monthly.'
          },
          { period: 'annual', value: '20', prefix: '$', suffix: '/mo', details: 'Billed annually.' }
        ],
        featuresTitle: 'All Hobby features, plus:',
        features: [{ icon: 'az az-workloads', label: 'Additional workloads' }],
        action: { label: 'Start with Pro', href: '/signup' }
      }
    ]"
  />
</template>
```

## When to use

- Use PricingPlansSection for price cards with a billing-period toggle on the public pricing page, the plans side by side at the top of Pricing.

## When not to use

- To compare plans or support tiers feature by feature: use `plan-comparison-section`.
- To compare Azion with one competitor: use `competitor-comparison-section`.

## Do

- Give every plan one price per period, matched by `period`; a price without a `period` applies to every period.
- Highlight one plan; it is raised and is the only card that shows its tag.
- Put terms that hold for every period in the plan's `description`; a price's own `details` replaces it for that period.
- Keep `features` to five or so short labels led by an icon.

## Related

- [pricing-card](pricing-card.md): the card each plan renders with.
- [plan-comparison-section](plan-comparison-section.md): the matrix that sits under these cards.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `periods` | `PricingPlansSectionPeriod[]` | `[]` | The billing periods of the toggle, in order; each is `{ label, value }`. The toggle shows with two or more and opens on the first. |
| `periodsAriaLabel` | `string` | `''` | Accessible name of the billing-period toggle. |
| `plans` | `PricingPlansSectionPlan[]` | `[]` | The plan cards, in order; each is `{ name, description?, highlighted?, tagLabel?, prices, featuresTitle?, features?, action? }` where a price is `{ period?, value, prefix?, suffix?, details? }`, a feature is `{ icon, label }` and `action` is `{ label, href }`; `description` stands in for a price without `details`, a plan without a name is dropped, and an action without a label or href is dropped. |

## States

- The picked period selects each plan's price; a plan with no price for it falls back to its period-less price
- Price change: every card is `animated`, so a period switch fades the old price out and the new one in (the card's reduced-motion fallback swaps it in place)
- Terms: the line under the price is the price's `details`, else the plan's `description`, else empty
- Empty: when no plan has a name the band renders nothing but its root

## Accessibility

- Keyboard map: `Tab` reaches the toggle and each card's button; the toggle's arrow-key map is `toggle-group`'s.
- ARIA: the toggle is named by `periodsAriaLabel`; each plan is a `pricing-card` article with its name as `h3`; the features are a list and their glyphs are `aria-hidden`.

## Right-to-left

- Layout: logical utilities and the composed components' own mirroring, so the plan cards fill from the inline start.
- Icons: none that mirror; the plan buttons carry no icon and the feature glyphs come from `features[].icon`.

## Responsive

- The plan cards follow `card-grid`: stacked on phones, side by side as the grid widens; the billing `toggle-group` stays above them.
- No horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to set the plans side by side on a pricing page: Hobby, Pro and Enterprise with the Monthly / Annual toggle; only the Pro price changes with it. The Enterprise button points at the page contact band.

File: `examples/pricing-plans-section/default.vue`
