# Server mode

The contract of a list its API pages: what `fetch` receives and returns, what the filter may offer, and
how the rows behave while a request runs or fails.

## The fetch

```js list-page.vue
const { tableProps, paginationProps, exportItems } = useCollection({
  fetch: ({ filter, sort, page, pageSize, signal }) =>
    api.listApplications({ filter, sort, page, pageSize }, { signal }),
  columns,
  propertyFiltering: { properties, showOperations: false },
  pagination: { pageSize: 25 },
  selection: {}
})
```

A list the API pages is server mode from the first line; it is not a client list to convert later.
The blocks' samples filter in memory, and what the filter may offer in server mode is decided by
what the server applies.

- **`fetch` maps the query to the API's parameters and resolves `{ items, total }`.** `filter` is
  `{ tokens, operation, groups? }`; a token is `{ propertyKey?, operator, value }`, and a token with
  no `propertyKey` is free text. `sort` is `[{ id, desc }]`. `page` starts at 1. `total` is the
  count that matches the filter, not the length of the page.

## Offer only what the server applies

A filter the request drops is a list that lies.

- A property is listed only when the endpoint filters that field, and its `operators` are limited
  to the ones the endpoint has (`operators: ['=']` for an exact match, `[':']` for contains).
- The API cannot combine filters with OR: set `propertyFiltering.showOperations: false` on
  `useCollection` (it reaches `PropertyFilter` through `propertyFilterProps`), so Match any is
  not offered and the tokens stay AND.
- The endpoint has no free-text search (or ignores its `search` parameter): set
  `propertyFiltering.freeText: false`, so text without a property is not accepted. Where it has
  one, send the free-text tokens to it.
- Every token on screen is in the request. A second token on one property is a second
  condition, never a silent replacement of the first.
- A column is `sortable` only when the endpoint orders by it.

## Loading, failure and no rows

- **`loading` is true during every fetch**, the first and each later one (a filter, a sort, a page,
  `refresh`), and `status` is `'loading'` for all of them. The rows of the last answer stay in
  `tableProps.data` meanwhile, but `tableProps.loading` is true too, so a bare
  `v-bind="tableProps"` draws skeleton rows on every fetch. Keep the rows while refreshing
  ([Tables](../../azion-ui-tables/SKILL.md), Refresh): give the table's `loading` only to a fetch with
  no rows yet (`:loading="loading && !items.length"` after the `v-bind`) and spin the Refresh
  button on the others. Do not swap the table for a skeleton on `status === 'loading'`.
- **A failed fetch keeps the last rows.** `error` is set, `status` is `'error'`, and the rows of the
  last good answer are still in `tableProps.data`. With no rows, a `ListState` with `error` takes the
  table's place and draws Try again; with rows on screen, a danger `Alert` sits above the table and
  the rows stay ([Tables](../../azion-ui-tables/SKILL.md), Refresh).
- **Empty and no-match come from `total` and the filter.** `total: 0` with no token and no text is
  `'empty'` (first use or the empty card); `total: 0` with a filter is `'no-match'`
  (Clear filters). An
  answer the API gives as `204` or without a results array is `{ items: [], total: 0 }`, not an
  error.

## Requests, export and references

- **The composable debounces the text** (`filtering.debounce`, 300 ms), aborts the previous request
  through `signal` and ignores a late answer; forward `signal` to the request and add no debounce
  or request counter of your own.
- **Export needs `exportAll`**; without it Download CSV writes the loaded page only.
- **A reference column is still a name.** A page of rows resolves its references in one batched
  request per referenced resource ([Showing API data](../../azion-ui-api-data/SKILL.md)).
