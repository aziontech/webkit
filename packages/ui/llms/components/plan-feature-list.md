---
title: "Plan Feature List"
description: "Use PlanFeatureList only for what a plan includes; any other list of rows is Item rows, and facts about one resource are KeyValueList."
import: "@aziontech/ui/plan-feature-list"
structure: monolithic
stability: ga
url: https://design.azion.run/components/plan-feature-list
md_url: https://design.azion.run/components/plan-feature-list.md
json_url: https://design.azion.run/components/plan-feature-list.json
---

# Plan Feature List

> Use PlanFeatureList only for what a plan includes; any other list of rows is Item rows, and facts about one resource are KeyValueList. The features a plan, product or upgrade includes, each behind a check mark, in one or two columns. It is the "what you get" list of a plan card, an upgrade card or a change-plan drawer: short labels, an optional one-line description under each, and a check that says "included", never "done". It replaces the hand-written `ul` with a `az az-check` per row that the billing pages and the change-plan drawer drew with different icon colours.

- Import: `import PlanFeatureList from '@aziontech/ui/plan-feature-list'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX), site pages (page JSON)
- API as JSON: [plan-feature-list.json](plan-feature-list.json)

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

## When to use

- The perks of an upgrade card (Upgrade to Pro: Unlimited Applications, Unlimited Workloads, Custom Domains).
- The features a plan includes in a change-plan or upgrade drawer, each with a short description.
- Any short list of included capabilities where the check is the only marker.

## When not to use

- Steps or tasks with a done/not-done state (a production checklist, a setup guide): use `outcome-icon` per row, or the `stepper`.
- A comparison of features across plans: use `plan-comparison-section` or `table`.
- Label and value facts: use `key-value-list`.
- Rows that navigate or carry actions: use `item`.
- Marketing pricing cards on the site: use `pricing-card` / `pricing-plans-section`, which carry their own feature lists.

## Do

- Keep each label to a few words in title case or sentence case, one capability per row; put the detail in `description`, not in the label.
- Use `columns: 2` for six or more short labels in a wide card; it falls back to one column in a narrow box on its own.
- Name the list with `aria-label` (for example "Pro plan features") when no visible heading right above it says what the features belong to.
- Do not hand-write the list with your own check icons: the check colour and spacing are part of the component.

## Related

- [key-value-list](key-value-list.md): the plan facts that sit next to the feature list in a billing card.
- [card](card.md): the surface the list sits in; PlanFeatureList brings no surface of its own.
- [outcome-icon](outcome-icon.md): the mark for a step that finished, which this check is not.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `PlanFeatureListItem[]` | `[]` | The features, in order; each item is `{ label: string; description?: string }`. |
| `columns` | `1 \| 2` | `1` | Columns when the list's own box is at least the md container; a narrower box always shows one column. |
| `ariaLabel` | `string` | `''` | Accessible name of the list when no visible heading names it. |

## States

- `data-columns` on the list mirrors `columns`
- Empty: with no `items` the component renders nothing (no empty list, no placeholder); the card around it decides what to say
- No `loading`, `disabled`, `invalid`, `readonly`, `error` or `open` states: the list is static, read-only text

## Accessibility

- Keyboard map: no tab stop.
- ARIA: a native `ul` with `role="list"` (so the list semantics survive `list-style: none` in Safari); each feature is an `li`; the check glyph is `aria-hidden="true"`; `ariaLabel` is set as `aria-label` on the `ul` only when non-empty.
- No motion.
- No touch target: nothing is interactive.

## Right-to-left

- Icons: the check does not mirror.
- User data: each label and description renders `dir="auto"`, so a product name in another script keeps its own direction. Each hugs its text (`self-start`), so on a right-to-left page every label and description starts right beside its check mark, whatever the length of the text around it.

## Responsive

- Container queries: the root is `@container/plan-feature-list`; `columns: 2` applies from `@md` of that box (472 px) and the list shows one column below it, so a card in a split view or on a phone stacks the features by itself.
- Narrow (≤ 640 px or a narrow container): one column; labels and descriptions wrap, never truncate.
- Touch: nothing is interactive.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long unbroken words break.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for the perks of an upgrade card: four included features, each behind a check mark, in one column.

File: `examples/plan-feature-list/default.vue`

### Content

#### With descriptions

Use when each feature needs a line of explanation, such as in a change-plan drawer: each feature has a one-line description under its label.

File: `examples/plan-feature-list/with-descriptions.vue`

### Layout

#### Columns

Use for a longer list in a wide box, here eight perks at `columns: 2`: two columns when the list's own box is at least the md container, one column below it.

File: `examples/plan-feature-list/columns.vue`

### Compositions

#### Markdown

Use to put the same content in a docs page: `DocMarkdown` turns a `<PlanFeatureList>` tag into a real `PlanFeatureList`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/plan-feature-list/markdown.vue`

#### Page JSON

Use to put the same content in the marketing site's page JSON: `PlanFeatureList` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"` and `texture: "none"`, so nothing is painted behind it) and `SitePage` renders the entry with no code. The band gives its scene the width of the `3xl` container, so the entry uses `columns: 2` and a description under each label to fill that box under the centred header, instead of four short rows at its start edge.

File: `examples/plan-feature-list/page-entry.vue`
