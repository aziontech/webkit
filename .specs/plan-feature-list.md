---
name: plan-feature-list
category: content
structure: monolithic
status: implemented
spec_version: 7
template: 2
checksum: 0615853c7ecbf7946b582d567b84d3588b1e93083b7cefe987d55e3b211eab5a
created: 2026-11-12
last_updated: 2026-12-28
---

# PlanFeatureList — Component Spec

## Purpose

Use PlanFeatureList only for what a plan includes; any other list of rows is Item rows, and facts about one resource are KeyValueList.

The features a plan, product or upgrade includes, each behind a check mark, in one or two columns. It is the "what you get" list of a plan card, an upgrade card or a change-plan drawer: short labels, an optional one-line description under each, and a check that says "included", never "done". It replaces the hand-written `ul` with a `az az-check` per row that the billing pages and the change-plan drawer drew with different icon colours.

## When to use

- The perks of an upgrade card (Upgrade to Pro: Unlimited Applications, Unlimited Workloads, Custom Domains).
- The features a plan includes in a change-plan or upgrade drawer, each with a short description.
- Any short list of included capabilities where the check is the only marker.

## When NOT to use

- Steps or tasks with a done/not-done state (a production checklist, a setup guide): use `outcome-icon` per row, or the `stepper`.
- A comparison of features across plans: use `plan-comparison-section` or `table`.
- Label and value facts: use `key-value-list`.
- Rows that navigate or carry actions: use `item`.
- Marketing pricing cards on the site: use `pricing-card` / `pricing-plans-section`, which carry their own feature lists.

## Related

- `key-value-list`: the plan facts that sit next to the feature list in a billing card.
- `card`: the surface the list sits in; PlanFeatureList brings no surface of its own.
- `outcome-icon`: the mark for a step that finished, which this check is not.

## Best practices

- Keep each label to a few words in title case or sentence case, one capability per row; put the detail in `description`, not in the label.
- Use `columns: 2` for six or more short labels in a wide card; it falls back to one column in a narrow box on its own.
- Name the list with `aria-label` (for example "Pro plan features") when no visible heading right above it says what the features belong to.
- Do not hand-write the list with your own check icons: the check colour and spacing are part of the component.

## Usage

```vue
<script setup>
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'

  const features = [
    { label: 'Unlimited Applications' },
    { label: 'Unlimited Workloads' },
    { label: 'Custom Domains' },
    { label: 'Priority Support' }
  ]
</script>

<template>
  <PlanFeatureList
    :items="features"
    :columns="2"
    aria-label="Pro plan features"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). From a docs page it is the `<PlanFeatureList items={[…]} />` tag `DocMarkdown` mounts. From the site's page JSON it is the `PlanFeatureList` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so no texture sits behind it).

## Props

| Prop        | Type                    | Default | Required | JSDoc                                                                                                 |
| ----------- | ----------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `items`     | `PlanFeatureListItem[]` | `[]`    | false    | The features, in order; each item is `{ label: string; description?: string }`.                       |
| `columns`   | `1 \| 2`                | `1`     | false    | Columns when the list's own box is at least the md container; a narrower box always shows one column. |
| `ariaLabel` | `string`                | `''`    | false    | Accessible name of the list when no visible heading names it.                                         |

## Events

| _none_ | — | — |

## Slots

_No slots: the rows are data (`items`)._

## States

- Visual states: `default`
- `data-columns` on the list mirrors `columns`
- Empty: with no `items` the component renders nothing (no empty list, no placeholder); the card around it decides what to say
- No `loading`, `disabled`, `invalid`, `readonly`, `error` or `open` states: the list is static, read-only text

## Motion & Animations

_none_

## Tokens

| Region                  | Token (TOKENS.md)                         |
| ----------------------- | ----------------------------------------- |
| check glyph             | `az az-check`, `var(--success-mark)`      |
| label                   | `.text-label-sm`, `var(--text-default)`   |
| description             | `.text-body-xs`, `var(--text-muted)`      |
| row gap / column gap    | `var(--spacing-sm)` / `var(--spacing-lg)` |
| check → text gap        | `var(--spacing-xs)`                       |
| label → description gap | `var(--spacing-2xs)`                      |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: none; the list has no interactive part.
- Keyboard map: no tab stop.
- ARIA: a native `ul` with `role="list"` (so the list semantics survive `list-style: none` in Safari); each feature is an `li`; the check glyph is `aria-hidden="true"`; `ariaLabel` is set as `aria-label` on the `ul` only when non-empty.
- Contrast ≥4.5:1 for the label and the muted description, ≥3:1 for the check glyph, on `var(--bg-surface)` in both themes.
- No motion.
- No touch target: nothing is interactive.

## Internationalization

No built-in strings: every visible text comes from `items`, and the accessible name from `ariaLabel`.

- Formatting: none

## Right-to-left

- Layout: logical utilities only; the check sits at the inline start and the text after it, so the row mirrors under `dir="rtl"`.
- Icons: the check does not mirror.
- Keyboard: no arrow-key logic.
- User data: each label and description renders `dir="auto"`, so a product name in another script keeps its own direction. Each hugs its text (`self-start`), so on a right-to-left page every label and description starts right beside its check mark, whatever the length of the text around it.

## Responsive

- Container queries: the root is `@container/plan-feature-list`; `columns: 2` applies from `@md` of that box (472 px) and the list shows one column below it, so a card in a split view or on a phone stacks the features by itself.
- Narrow (≤ 640 px or a narrow container): one column; labels and descriptions wrap, never truncate.
- Touch: nothing is interactive.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long unbroken words break.

## Performance

- Bundle budget: the `plan-feature-list` entry in `.size-limit.json`.
- Runtime budget: none: static list.
- Heavy parts: none.

## Examples

- Default: the perks of an upgrade card, four short labels in one column.
- Columns: the same list at `columns: 2` (eight perks); justified because `columns` changes the layout and is the component's only axis.
- WithDescriptions: the features of a change-plan drawer, each with a one-line description; justified because the description row is a distinct anatomy.
- Markdown: the Default content as a `<PlanFeatureList>` tag rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.
- Page JSON: the Default features as a `PlanFeatureList` scene in a `console-showcase-section` entry with `texture: "none"`, rendered by `SitePage`, with the JSON shown. Justified: the site channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
