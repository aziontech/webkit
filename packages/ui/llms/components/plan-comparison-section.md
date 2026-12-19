---
title: "Plan Comparison Section"
description: "The feature-by-feature matrix under the plan cards on Pricing: one column per plan with its name and action button pinned in the header while the page scrolls, one band per product with an overline, a title and a lead…"
import: "@aziontech/ui/plan-comparison-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/plan-comparison-section
md_url: https://design.azion.run/components/plan-comparison-section.md
json_url: https://design.azion.run/components/plan-comparison-section.json
---

# Plan Comparison Section

> The feature-by-feature matrix under the plan cards on Pricing: one column per plan with its name and action button pinned in the header while the page scrolls, one band per product with an overline, a title and a lead, and one row per feature saying what each plan includes, an included mark, a not-included mark, or the allowance as text. The recommended plan carries an accent bar, and below the large breakpoint the table folds to one plan picked from a searchable select. It is a page section: the site places it from a `{ _id: 'plan-comparison-section', props }` entry and binds `props` straight onto it, and it composes `module`, `select`, `input`, `button`, `hint`, `tooltip`, `eyebrow`, `tag` and `link`.

- Import: `import PlanComparisonSection from '@aziontech/ui/plan-comparison-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [plan-comparison-section.json](plan-comparison-section.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

## Usage

```vue
<script setup>
  import PlanComparisonSection from '@aziontech/ui/plan-comparison-section'
</script>

<template>
  <PlanComparisonSection
    anchor="comparison"
    caption="Feature comparison across the plans."
    column-label="Features"
    picker-aria-label="Plan being compared"
    included-label="Included"
    excluded-label="Not included"
    :plans="[
      { id: 'hobby', name: 'Hobby', action: { label: 'Start for free', href: '/signup' } },
      {
        id: 'pro',
        name: 'Pro',
        highlighted: true,
        action: { label: 'Start with Pro', href: '/signup' }
      }
    ]"
    :sections="[
      {
        eyebrow: 'Build',
        title: 'Applications',
        description: 'Build, run and scale applications globally.',
        rows: [
          {
            label: 'Rules Engine',
            hint: 'Conditional rules evaluated per request.',
            values: ['✓', '✓']
          },
          { label: 'Rules per application', values: ['10 included', '20 included'] }
        ]
      }
    ]"
    :primary-action="{ label: 'See on-demand pricing', href: '/docs/pricing' }"
  />
</template>
```

## When to use

- Use PlanComparisonSection for a feature matrix across plans or support tiers: on Pricing under the plan cards, product by product, and on Support with one column per support tier.

## When not to use

- To compare Azion with one competitor: use `competitor-comparison-section`.
- For price cards with a billing-period toggle: use `pricing-plans-section`.

## Do

- Give every plan a stable `id`; the narrow-screen picker selects by it.
- Mark one plan `highlighted`; it gets the accent bar, the secondary button and opens the picker.
- Give every row's `values` one entry per plan, in plan order.
- Use a row's `hint` to define the term its label names; it opens in a `hint` note beside the label, so it can run to a sentence or two.
- Set `includedLabel` and `excludedLabel` to the page's words; left empty, the marks read the locale's Included and Not included.

## Related

- [pricing-plans-section](pricing-plans-section.md): the plan cards this matrix sits under.
- [competitor-comparison-section](competitor-comparison-section.md): Azion against one competitor.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `caption` | `string` | `''` | Screen-reader caption naming the table. |
| `columnLabel` | `string` | `''` | Heading of the feature column, shown from the large breakpoint up. |
| `pickerAriaLabel` | `string` | `''` | Accessible name of the plan picker shown below the large breakpoint. |
| `includedLabel` | `string` | `''` | Tooltip and screen-reader text of an included cell; empty uses the locale catalog (`Included`). |
| `excludedLabel` | `string` | `''` | Tooltip and screen-reader text of a not-included cell; empty uses the locale catalog (`Not included`). |
| `plans` | `PlanComparisonSectionPlan[]` | `[]` | The plan columns, in order; each is `{ id, name, description?, highlighted?, action }` with `action` as `{ label, href }`; a plan without a name is dropped. |
| `sections` | `PlanComparisonSectionSection[]` | `[]` | The product bands, in order; each is `{ eyebrow, title, description, rows, action? }` (`action` closes the band, `{ label, href }`) and a row is `{ label, values, group?, hint?, tag? }` with one value per plan: `true` or `✓` is included, `—` is not included, other text shows as written, empty is blank; `hint` defines the label in a `hint` note. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Closing link under the table, opened in a new tab; `{ label, href }`. Omitted when absent. |

## States

- Visual states: `default`
- The highlighted plan carries the accent bar and the secondary button; the others carry an outlined button
- Every plan's action sits at the foot of its header cell (the cell fills the header row, the button takes `mt-auto`), so the actions line up across columns whatever the length of each description
- Below the large breakpoint only the picked plan's column shows (`data-folded` on the others); the picker opens on the highlighted plan, or the first
- Picker search: the picker's list carries a search field that narrows the plans by name; with no match the select panel shows its no-match state (`SelectContent` `noMatch`, drawn by `ListState` outside the listbox and spoken through the page announcer) with the locale catalog's `No results found.`; the query clears each time the list opens or closes
- Cells: an included cell is a `az az-circle-check` mark and a not-included cell an `az az-circle-minus` mark, each with a tooltip of its label on hover and the same label as `sr-only` text
- Hint: a row with `hint` ends its label with a `hint` glyph, 4px after the last word and on its line, that opens the hint as a short note
- Closing rule: when neither the last band nor the table carries a closing link, the last row draws a bottom rule (`data-closing`) so the table never ends open
- Below the large breakpoint the plan button's label wraps (auto height, at least 40 px) instead of widening the table, so the folded matrix fits a 320 px screen whatever the font metrics.
- A group row (`group: true`) reads in the default text colour and draws a top rule unless it opens its band
- Category row: a group row whose values are all empty is a category heading. It opens its own `tbody` with one `th scope="rowgroup"` spanning every column (label, hint and tag included) and renders no value cells; the rows after it belong to that `tbody` until the next category. A group row that carries values stays a feature row.
- The feature column head (`columnLabel`) is start-aligned, like the row labels under it.
- Empty: when no plan has a name the band renders nothing but its root

## Accessibility

- Keyboard map: `Tab` reaches the picker (below `lg`), each plan button, each hint glyph and the closing link; the picker's keyboard map is `select`'s and its search field takes typing while the list is open; `Enter` or `Space` on a hint glyph opens its note and `Escape` closes it, returning focus to the glyph (`hint`'s map).
- ARIA: the table carries a `caption`, `scope="col"` plan heads, a `scope="rowgroup"` head opening each band `tbody` and each category `tbody`, and a `scope="row"` head per feature, so each value is announced with its row and plan. The included and not-included marks are `aria-hidden` and carry their label as `sr-only` text (the tooltip repeats it for pointer users); each hint glyph is named `About <label>` from the locale catalog; the picker's search field is named `Search <picker name>` and its no-match state sits outside the listbox and is spoken through the page announcer; the accent bar is decorative; the plan names stay readable to screen readers below `lg`.
- Reflow: below `lg` (one plan column beside the row labels) the header cells, the section headings and the row labels use `var(--spacing-sm)` side padding instead of `var(--spacing-lg)`, so the two columns fit a 640px box at 200% zoom; from `lg` the padding is unchanged.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the matrix to compare plans feature by feature on a pricing page: Hobby, Pro and Enterprise across the four Pricing product bands, closing on the link to the on-demand rates. Narrow the canvas below 1024px to see the plan picker, which opens on Pro.

File: `examples/plan-comparison-section/default.vue`

### Content

#### Band links

Add a plan `description` under each name to say who the plan is for, and a band `action` to close a product band with its own rates page.

File: `examples/plan-comparison-section/band-links.vue`

#### Hints and marks

Give a row a `hint` when its label needs an explanation: the row opens a popover titled by the label. Included and not-included cells draw their marks with a tooltip of the label. With no closing link, the last row draws the closing rule. Below 1024px the plan picker carries a search field.

File: `examples/plan-comparison-section/hints-and-marks.vue`

### Compositions

#### Support tiers

Use the same matrix for any tiered offer, like the Support page: Developer, Business, Enterprise and Mission-Critical as the columns, across the Support and the Professional Services bands, each closing on its pricing link. Narrow the canvas below 1024px to see the picker, which opens on Enterprise.

File: `examples/plan-comparison-section/support-tiers.vue`
