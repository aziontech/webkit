---
flow: connectors
---

The connectors applications send requests to: an HTTP origin, an Object Storage bucket or a Live Ingest endpoint. People find one in the list, or open a form page to create or change it.

## When to use

- A resource has enough settings to need its own page, not a drawer.
- The fields change with the type picked, such as an origin, a bucket or a stream.
- Other resources point at this one by name, so a delete has to say what stops working.

## When not to use

- Each item is only a name and a value: start from `flow/variables`.
- The resource has versions and deployments to follow: start from `flow/applications`.

## Steps

### /console/connectors

Filter the connectors and open one by its name. The row menu edits, clones or deletes it: a clone starts inactive, and Delete asks you to type the name.

### /console/connectors/new

Name the connector, pick its type and fill in the origin that type needs. Create connector checks the fields, then opens the settings page of the new connector.

### /console/connectors/:id

Change its name, its origin or its connection settings. The type is locked, and your changes wait in a save bar until you press Save or Discard.

## States

- `/console/connectors?state=loading`: Loading. The table shows its loading state, and the filter is off until the connectors land.
- `/console/connectors?state=empty`: No connectors yet. An empty account, with a button to create the first connector.
- `/console/connectors?state=error`: Failed. A message takes the place of the table. Try again brings the connectors back.
- `/console/connectors/unknown`: Not found. A connector id that does not exist, with a link back to the overview.

## Adapt it

- Replace the connector functions in `src/lib/products.ts` with your API. They keep the connectors in memory, so a reload brings the sample back.
- In `src/pages/connectors-page.vue`, set `loading`, `error` and `deleting` from your requests, and fetch again on `retry`. Then remove the `useDemoState` lines, which only open the states above.
- For a long list, pass `fetch` in place of `connectors` to filter, sort and page on the server.
- `src/pages/connector-form-page.vue` offers the `buckets` of `src/lib/object-storage.ts`. Fill them from your API, and pass `saveError` when a save fails.
