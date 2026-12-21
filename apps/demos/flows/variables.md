---
flow: variables
---

The environment variables of an account. People scan the keys already saved, then create, edit, clone or delete variables without leaving the list.

## When to use

- Your app stores pairs of a name and a value that services read at runtime.
- People often bring several variables at once, from a `.env` file or as JSON.
- Some values are secrets and have to stay hidden after they are saved.

## When not to use

- Each item has many settings and needs its own page: start from `flow/connectors`.
- The keys are access tokens for your API: start from `flow/settings`.

## Steps

### /console/variables

Filter the list, or press Create variable and add one or more pairs by hand, with Upload or in the JSON view. The row menu edits, clones or deletes a variable, and Delete asks you to type its key.

## States

- `/console/variables?state=loading`: Loading. The table shows its loading state and Refresh spins until the variables land.
- `/console/variables?state=empty`: No variables yet. An empty account, with a button to create the first variable.
- `/console/variables?state=error`: Failed. A message takes the place of the table. Try again brings the variables back.

## Adapt it

- `src/pages/variables-page.vue` keeps the rows in memory, seeded from `src/blocks/edit-variables.sample.ts`, so changes last until you leave the page. Load `variables` from your API and send each `save`, `clone` and `delete` to it.
- Set `saving` and `deleting` from those requests. Pass `saveError` or `deleteError` when one fails: the drawer or the dialog stays open and shows the reason.
- A saved secret that is edited with an empty value arrives in `save` with `value` undefined. Keep the stored secret in that case.
- Drop the `now` prop, which fixes the clock for the sample dates. Set `loading` and `error` from your request, fetch again on `retry`, and remove the `useDemoState` lines, which only open the states above.
