# Rule: blocks — a block is a folder, a variant is a state

A block (`packages/ui/blocks/<group>/<block>/`) is a screen an agent copies into an app with
`azion-ui add`. It is held to the same code quality as a component (`CODE_QUALITY.md` § 3.12),
because whatever shape it has is the shape every copied screen starts with.

## The rule

> A block is a **folder**: the page file holds wiring and layout, `parts/` holds its regions,
> `use-<block>.ts` (or `lib/`, `composables/`) holds its logic, `sample.ts` holds the records it
> shows. A **variant is a state** of the block: it imports the page or one of its parts and passes
> props, slots and sample data. It never repeats the block's template.

```
blocks/detail/detail-version/
  detail-version.vue        # wiring and layout: props in, events out
  parts/version-bar.vue     # a region, with its own typed props
  parts/version-not-found.vue
  detail-version-states.ts  # logic and constants
  sample.ts                 # the records the page shows
  variants/not-found.vue    # <VersionNotFound version-id="AQ3M9TZK" :resource="sampleResource" />
```

- **Split the page by region.** A page over about 250 code lines moves its regions into `parts/`
  and its logic into a module, before the next change lands in it. The hard limits are the ones of
  `CODE_QUALITY.md` § 3.1: 400 code lines for a page or a part, 120 for a variant.
- **A variant renders the block.** When a state needs a screen the page does not draw (a not-found
  page, a loading wire), that screen becomes a part, and both the page and the variant can use it.
- **Sample data lives in `sample.ts`** only when the block shows records. A form's own settings
  (breadcrumbs, choice lists, limits) stay where they are used; a state page with no records has no
  sample file.
- **Use the component contracts.** A plain `{ value, label }` list goes to a picker's `options` (or
  a menu's `items`); a list's loading, failed, empty and no-match states come from the component
  (`ListState`, `Table`, `DataTable`) instead of hand-written markup, where the component can draw
  the same screen; a control that is unavailable for a reason passes `disabledReason`.
- **What three blocks repeat becomes a component** in `src/components`, with its spec, test and
  examples. Two blocks may repeat each other (decision CQ-E2).

## Hard prohibitions

- Do not write a variant that imports nothing from its block (no page, part, sample or module).
- Do not copy the page's template into a variant, or one variant's screen into another.
- Do not let a page, part or variant cross the size limits of § 3.1.
- Do not keep sample records inline in the page.

## Enforcement

- **`check:blocks`** ([`check-blocks.mjs`](../../packages/ui/scripts/check-blocks.mjs), engine
  [`block-data.mjs`](../../packages/ui/scripts/lib/block-data.mjs)) fails a variant that copies
  90 % of the page (`variant-copy`), forks 60 % of it (`variant-fork`), repeats another variant
  (`variant-sibling-copy`) or imports nothing from its block (`standalone-variant`), a page with no
  props, and inline records.
- **`check:maintainability`** fails a page, part or variant over its line limit;
  **`check:duplication`** fails code cloned inside a block.
- Using the component contracts (options, list states, disabled reasons) is held in review
  (`ui-craft`).

## Why this rule exists

The largest variants were 1,800-line near-copies of their block, so every fix to a block missed
its variants, and an agent that copied a variant copied the old screen. A folder with parts and a
variant that renders the block keep one copy of each screen.
