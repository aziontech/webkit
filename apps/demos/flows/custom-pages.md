---
flow: custom-pages
---

The error pages an account serves in place of the default ones. Each custom page is a set: one file per status code, served from a connector.

## When to use

- A resource is a named set of rows that people edit together and save once.
- Each row points at another resource, here the connector that serves the file.
- The list has to show what each set covers without opening it.

## When not to use

- You need the error screens themselves, not the page that manages them: start from `flow/states`.
- You are setting up the origin or bucket that holds the files: start from `flow/connectors`.

## Steps

### /console/custom-pages

See which status codes each custom page covers, and open one by its name. The row menu edits, clones or deletes it: a clone starts inactive, and Delete asks you to type the name.

### /console/custom-pages/new

Name the set, then give each status code a connector and the path of its file. Create custom page checks the rows, then opens the settings page of the new set.

### /console/custom-pages/:id

Add or remove pages, and change their paths, cache time or response code. Your changes wait in a save bar until you press Save or Discard.

## States

- `/console/custom-pages?state=loading`: Loading. The table shows its loading state, and the filter is off until the custom pages land.
- `/console/custom-pages?state=empty`: No custom pages yet. An empty account, with a button to create the first custom page.
- `/console/custom-pages?state=error`: Failed. A message takes the place of the table. Try again brings the custom pages back.
- `/console/custom-pages/unknown`: Not found. A custom page id that does not exist, with a link back to the overview.

## Adapt it

- Replace the custom page functions in `src/lib/products.ts` with your API. They keep the custom pages in memory, so a reload brings the sample back.
- In `src/pages/custom-pages-page.vue`, set `loading`, `error` and `deleting` from your requests, and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- `src/pages/custom-page-form-page.vue` reads `connectors` from the same store, so the choices match the connectors list. Fill it from your API, and pass `saveError` when a save fails.
