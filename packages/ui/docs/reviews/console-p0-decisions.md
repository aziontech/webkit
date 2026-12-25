# Console review P0: the four decisions

`contributing/docs/CONSOLE_REVIEW_FOLLOWUPS.md` left its P0 items open ("nothing here is
decided"). The owner delegated the choice to the agent of lane `console-p0` on 2026-12-10, with one
principle: keep Azion UI at its highest standard and never lower it to work around an API gap. Each
decision below is recorded in `contributing/docs/DECISIONS.md` (F12-P0-1 to F12-P0-4). Confirm or
reverse each one; a reversal names the row.

## F12-P0-1: a screen that does not come from a block fails the toolkit

`doctor`, and so `check`, now fail when an app has routed pages and no `azion-ui.blocks.json`, or one
that records no block; the Vite plugin says the same once when the dev server starts. Every block
root carries `data-block="<id>"`, and `check --url` reports a route that renders none, unless
`azion-ui.waivers.json` names the route with a reason. `check --url` also runs the review's cheap
runtime assertions: the ones that cannot misfire (no `html[lang]`, focus left on `BODY`, two
Create buttons, a raw API code in a cell or an option, a JSON or Name `textarea`) are errors, and
the ones that guess from the page's shape (a rail on a create route, a lone breadcrumb, a 404 with
no status page, a digits-only reference column) are warnings. Five lint rules start as warnings.
The alternative rejected was a warning for the missing blocks file: that is what the reviewed console
saw and ignored, so a warning alone would not have changed its outcome.

## F12-P0-2: SchemaForm stays run-time only and gets the controls its spec allows

The component keeps its scope (schemas known only at run time) and gains labelled choices
(`x-enum-labels`, `ui[path].labels`, a `oneOf` of `const` + `title`) and a `CodeEditor` for the
JSON it cannot map. Numbers stay in `Input` and dates stay typed, because the spec's Decisions
section records the reasons (`NumberInput` turns an empty value into a number; a date popover in
every form) and the review brought no fact against them. The llms page now shows the "Schema
mapping" and "ui options" tables. Rejected: leaving the component frozen with its limits
documented. A raw code in an option is a defect a person sees, not a scope note. The rows layout is
left for a design sample.

## F12-P0-3: product names resolve to blocks through `products` and variant aliases

`block.json` takes a `products` list on the block and on each variant, with the official names, and
a variant may take `aliases`. Search and `search_blocks` score a product name like an intent, and
`get_block` and `add --variant` accept an alias (`Workload` for `Service`). Rejected: renaming the
generic variants now. Apps record the variant names in `azion-ui.blocks.json`, and the product names
may still move, so an alias costs nothing and a rename breaks them twice. Connectors, Custom Pages,
certificate revocation lists and an environment's own page become ROADMAP rows.

## F12-P0-4: a shared engine imports the resource definition and a server-mode list

`@aziontech/ui/utils/resource-definition` ships the `ResourceDefinition` type that "One engine, many
resources" describes, with `defineResource` for inference. The list page `view/view-table` takes an
optional `fetch`, which runs `useCollection` in server mode, shown by a new `Server` variant, and its
controls row is a typed part that `add` copies beside the page. Rejected: a public
`CollectionControls` component. One block holds the row today, and the blocks rule turns a repeated
region into a component at three.
