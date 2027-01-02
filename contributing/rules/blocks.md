---
paths:
  - 'packages/ui/blocks/**'
  - 'packages/ui/src/test/blocks/**'
---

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

## The data contract

A block is a screen an app feeds, not a demo. The page SFC:

- declares `withDefaults(defineProps<<Name>Props>(), …)` with exported record types
  (`export interface <Name><Thing>`), each member with a one-line JSDoc;
- takes its records, `loading?: boolean` and `error?: string` (the message the error state shows)
  as props; empty is the data prop set to `[]`;
- never falls back to `sample.ts`: a left-out data prop shows the empty state (a single record, its
  empty or not-found state), so an app that forgets a prop never shows fictional data (decision
  A10-SMP-1). `primary.preview` in `block.json` names a wrapper, `variants/preview.vue`, that
  passes the sample; the docs site shows it as the first state;
- emits every action with the typed tuple form (`create`, `refresh`, `retry`, `delete`,
  `row-action`, `submit`…; activation events put the DOM event first) and owns two-way state
  the parent must control through `defineModel` (time range, open folder, active tab);
- fakes no backend: no `setTimeout` refresh, save or upload; the parent sets `loading`.
- takes no record out of its own list on a confirmed delete: it emits, takes `deleting` and
  `deleteError`, keeps the dialog open until the request ends, and the row leaves when the parent
  removes it from the data. An action that ends a record without deleting it takes its own pair
  (`revoking` and `revokeError`). A removal with Undo in a toast, and a row of an unsaved form, are exempt.
- keeps its copy in a typed catalog beside it (`lib/<what>-copy.ts`, or `<stem>-copy.ts` in a
  flat block: an object of English strings, a function where the string holds a value or a count,
  or one object per locale), reads every visible string from it, and takes
  `labels?: Partial<…Copy>` (exported as `<Name>Labels`) that replaces the defaults key by key, so
  an app translates or rewords the screen without forking it. Each part takes the same `labels`
  prop and the page passes it down; a helper module that builds columns, menus or messages takes
  the copy as an argument (decisions F12-PV-13, F12-LB-1 to F12-LB-3).

`sample.ts` holds every record, series and fixed clock (`Date.UTC`), typed with
`import type { … } from './<name>.vue'` (the `validate-references` hook lets that type import
through before the page exists, so write `sample.ts`, then `parts/`, then the page); UI config
(columns, filter properties, menus, a sort state) stays in the SFC. A variant imports the page
(`import X from '../<name>.vue'`) and passes it other props or slots. `npx @aziontech/ui add`
copies the `files` beside the SFC (a part SFC as kebab `<stem>-<part>.vue`, or `<part>.vue` when
its name already starts with `<stem>-`; data and helpers as `<stem>.<file>`) and rewrites the
local imports, and `get_block` returns them under `files`.

A state that agents judge by its look (a loading, empty, failed, no-match, read-only or leave
state) carries `"visual": true` on its variant in `block.json`: the styled visual suite then
shoots it at light 1280 and dark 390, and reports it pending until `/baselines-regenerate` records
its baseline on a pushed branch.

Every block has a test, `src/test/blocks/<group>/<block>.test.ts`
([`testing`](testing.md) § Conventions). A variant is a wrapper, so the test renders the page
with the variant's props to assert its events.

### No backend in the guidelines

The guidelines document the block's own data: the props it takes, the events it emits, their types,
the states, and what the page shows when a value is missing. They name no API version, no endpoint that
is still pending and no "to be confirmed" note, so nothing outside the block has to land before a block
ships. What the review found about the Azion API lives in
[`API_V6_GAPS_PAGES.md`](../docs/API_V6_GAPS_PAGES.md), section (c). An adapter (`azion-<record>.ts`) may ship with a
block; its text describes the record it maps, never the state of the API.

- ✅ **Do:** `Leave createdBy out: the row shows the time without an avatar.`
- ❌ **Don't:** `createdBy | not pinned yet | no v6 field`

## Hard prohibitions

- Do not write a variant that imports nothing from its block (no page, part, sample or module).
- Do not copy the page's template into a variant, or one variant's screen into another.
- Do not let a page, part or variant cross the size limits of § 3.1.
- Do not keep sample records inline in the page.
- Do not write user-facing copy as a literal in a page, part or helper module; read it from the
  block's catalog so `labels` can replace it.
- Do not put anything but layout utilities on an Azion UI tag (`azion-ui/no-style-override`: no
  `gap-*` on `Field.Set`, no `text-*` on `Field.Legend`); the component owns its look.

## Enforcement

- **`check:blocks`** ([`check-blocks.mjs`](../../packages/ui/scripts/check-blocks.mjs), engine
  [`block-data.mjs`](../../packages/ui/scripts/lib/block-data.mjs)) fails a variant that copies
  90 % of the page (`variant-copy`), forks 60 % of it (`variant-fork`), repeats another variant
  (`variant-sibling-copy`) or imports nothing from its block (`standalone-variant`), a page with no
  props, inline records (three or more `{ id: … }` objects that are not a column (`header`,
  `accessorKey`, `cell`) or a sort state (`desc`), or a `Date.UTC` clock), and a block no test
  under `src/test/blocks/` imports (`no-test`); `scripts/blocks-data-baseline.json` freezes the
  legacy findings and only shrinks. Its consumer lint runs the app ESLint rules on every block
  file, `azion-ui/no-style-override` among them.
- **The block standard** ([`block-standard.mjs`](../../packages/ui/scripts/lib/block-standard.mjs), run by
  `check:blocks`) fails a block with fewer than 3 or more than 10 variants (an exception is listed there
  with its reason), a `summary` over 320 characters, a variant with no line that says when to use it, and
  a page, part or module that imports the sample.
- **The guidelines** ([`guideline-contract.mjs`](../../packages/ui/scripts/lib/guideline-contract.mjs),
  [`guideline-text.mjs`](../../packages/ui/scripts/lib/guideline-text.mjs), also `check:blocks`): the Props,
  Events, Models and Slots tables name what the page declares, and the text names real components,
  nothing npm does not ship and no API version or pending backend (block files included). `test/copyable/guideline-samples.test.mjs` type-checks every sample.
- **`blocks/no-literal-copy`** ([`no-literal-block-copy.js`](../../packages/ui/scripts/eslint/no-literal-block-copy.js),
  a repo rule: apps write their own copy, so it ships in no preset) fails a literal string with a
  letter in a block's template text, in a copy attribute or binding (`label`, `title`,
  `aria-label`, `placeholder`, `…Label`, `…Title`, `…Description`…) and under a copy key of a script
  object (`label`, `header`, `title`…). It runs in `lint:quality` and in the root config that
  lint-staged uses; `variants/`, `sample*.ts` and `*-copy.ts` are out of scope, and
  `scripts/block-copy-baseline.json` lists the blocks not converted yet (it only shrinks).
  Canary: `lint-canaries/eslint/blocks/no-literal-copy.vue`.
- **A delete waits for the server**: [`delete-waits.test.mjs`](../../packages/ui/test/standards/delete-waits.test.mjs)
  (the toolkit tests) fails a block file outside `variants/` that filters or splices an entry out of
  its own list, unless the file is listed there with its reason; a listed file that no longer does it
  fails too.
- **`check:maintainability`** fails a page, part or variant over its line limit;
  **`check:duplication`** fails code cloned inside a block.
- Using the component contracts (options, list states, disabled reasons) is held in review
  (`ui-craft`).

## Why this rule exists

The largest variants were 1,800-line near-copies of their block, so every fix to a block missed
its variants, and an agent that copied a variant copied the old screen. A folder with parts and a
variant that renders the block keep one copy of each screen.
