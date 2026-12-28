---
name: pricing-plans-section
category: section
structure: monolithic
template: 2
status: implemented
spec_version: 7
created: 2026-11-05
last_updated: 2026-12-28
checksum: 4cdba8959be35168de8acdffdb9bace09ef802584e442c8120bb6a78b61d001e
---

# PricingPlansSection — Component Spec

## Purpose

The plan cards at the top of Pricing: a billing-period toggle over a framed row of pricing cards, each with its plan name, its price for the picked period, what it includes and one button. The recommended plan sits on a raised surface and carries a tag. It is a page section: the site places it from a `{ _id: 'pricing-plans-section', props }` entry and binds `props` straight onto it, and it composes `registration-frame`, `toggle-group`, `card-grid`, `pricing-card` and `button`; the picked period is local state. The band runs full bleed (the page's inline inset only, closed by a bottom rule) and centres its frame at the site measure, with rules on its sides.

## When to use

- Use PricingPlansSection for price cards with a billing-period toggle on the public pricing page, the plans side by side at the top of Pricing.

## When NOT to use

- To compare plans or support tiers feature by feature: use `plan-comparison-section`.
- To compare Azion with one competitor: use `competitor-comparison-section`.

## Related

- `pricing-card`: the card each plan renders with.
- `plan-comparison-section`: the matrix that sits under these cards.

## Best practices

- Give every plan one price per period, matched by `period`; a price without a `period` applies to every period.
- Highlight one plan; it is raised and is the only card that shows its tag.
- Put terms that hold for every period in the plan's `description`; a price's own `details` replaces it for that period.
- Keep `features` to five or so short labels led by an icon.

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

## Props

| Prop               | Type                          | Default | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------ | ----------------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`           | `string`                      | `''`    | false    | In-page id set on the band so a hash link can target it.                                                                                                                                                                                                                                                                                                                                                        |
| `periods`          | `PricingPlansSectionPeriod[]` | `[]`    | false    | The billing periods of the toggle, in order; each is `{ label, value }`. The toggle shows with two or more and opens on the first.                                                                                                                                                                                                                                                                              |
| `periodsAriaLabel` | `string`                      | `''`    | false    | Accessible name of the billing-period toggle.                                                                                                                                                                                                                                                                                                                                                                   |
| `plans`            | `PricingPlansSectionPlan[]`   | `[]`    | false    | The plan cards, in order; each is `{ name, description?, highlighted?, tagLabel?, prices, featuresTitle?, features?, action? }` where a price is `{ period?, value, prefix?, suffix?, details? }`, a feature is `{ icon, label }` and `action` is `{ label, href }`; `description` stands in for a price without `details`, a plan without a name is dropped, and an action without a label or href is dropped. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- The picked period selects each plan's price; a plan with no price for it falls back to its period-less price
- Price change: every card is `animated`, so a period switch fades the old price out and the new one in (the card's reduced-motion fallback swaps it in place)
- Terms: the line under the price is the price's `details`, else the plan's `description`, else empty
- Layout: a full-width band (`__band`) on `var(--bg-canvas)` with the page's inline inset `var(--layout-boundary-inline)` and a bottom rule, and inside it a `registration-frame` with side rules and bottom marks capped at `var(--layout-measure-site)` and centred
- The highlighted plan sits on `var(--bg-surface)`, shows its tag and carries the secondary button; the others sit on `var(--bg-canvas)` with an outlined button
- Empty: when no plan has a name the band renders nothing but its root

## Motion & Animations

_none_

## Tokens

| Region                | Token (TOKENS.md)                         |
| --------------------- | ----------------------------------------- |
| typography (features) | `.text-body-sm`                           |
| features title text   | `var(--text-muted)`                       |
| feature text          | `var(--text-default)`                     |
| feature glyph         | `var(--primary)`                          |
| raised card fill      | `var(--bg-surface)`                       |
| card fill             | `var(--bg-canvas)`                        |
| toggle rule           | `var(--border-default)`                   |
| rhythm                | `var(--spacing-sm)` / `var(--spacing-md)` |
| frame measure         | `var(--layout-measure-site)`              |
| band inset            | `var(--layout-boundary-inline)`           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by the composed `toggle-group` and `button`.
- Keyboard map: `Tab` reaches the toggle and each card's button; the toggle's arrow-key map is `toggle-group`'s.
- ARIA: the toggle is named by `periodsAriaLabel`; each plan is a `pricing-card` article with its name as `h3`; the features are a list and their glyphs are `aria-hidden`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text colours are the tokens above.
- `motion-reduce:transition-none motion-reduce:transform-none`: the toggle indicator belongs to `toggle-group` and the price fade to `pricing-card`, each with its own reduced-motion fallback; this band adds no motion of its own.
- Touch target: the toggle and the buttons are `large`.

## Internationalization

- No built-in strings: every visible string arrives through props.

## Right-to-left

- Layout: logical utilities and the composed components' own mirroring, so the plan cards fill from the inline start.
- Icons: none that mirror; the plan buttons carry no icon and the feature glyphs come from `features[].icon`.
- Keyboard: unchanged.

## Responsive

- The plan cards follow `card-grid`: stacked on phones, side by side as the grid widens; the billing `toggle-group` stays above them.
- No horizontal scroll at 320 px.

## Performance

- Bundle budget: the `pricing-plans-section` entry in `.size-limit.json`.
- The billing switch is local state; no timers or observers.

## Examples

- Default

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
