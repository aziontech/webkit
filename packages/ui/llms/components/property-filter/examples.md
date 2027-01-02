# Property Filter examples

> Every example of [Property Filter](../property-filter.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it to filter a list by its properties from one field. It suggests a property, then an operator, then a value, and turns each choice into a removable token (`Status = Active`). Typed text without a property becomes a free-text token. With two tokens or more, a Match all / Match any switch combines them; Clear filters removes every token and the count says how many items match.

File: `examples/property-filter/default.vue`

## States

### Disabled

Use `disabled` while the list cannot be filtered. The applied tokens stay readable, but the field, the tokens, the Match all / Match any switch and Clear filters are locked: nothing is added, removed or submitted.

File: `examples/property-filter/disabled.vue`

## Behavior

### Many filters

Use it to see a long query. The tokens stay on one line under the field and scroll sideways, with a fade on each side that has more and an arrow there on a mouse; the Tab and arrow keys bring each token into view. Clear filters stays beside the strip, always in reach.

File: `examples/property-filter/many-filters.vue`

### With actions

Use the `actions` slot for controls of the same list, such as Refresh and Download. They sit on the line of the field at every width, and the tokens keep the full width under both.

File: `examples/property-filter/with-actions.vue`

### Query mode

Use `mode="query"` for people who type queries, such as in a logs or events explorer. It edits one query string (`level = Error AND method = GET`) in a monospaced field. Suggestions follow the word at the caret: a field, then an operator, then a value, then AND or OR, and picking one replaces that word. Enter submits a valid query with its flat token list; an invalid one shows its reason under the field instead.

File: `examples/property-filter/query-mode.vue`

### Groups

Use `grouped` when one level of and / or is not enough. It nests conditions one level deep: each bordered group has its own Match all / Match any, the groups combine with the outer switch, and Add group starts the next one. Bound to `useCollection`, which matches the groups and keeps them in the URL.

File: `examples/property-filter/groups.vue`

### Async values

Use `loadValues` when the values come from the server. Here it fetches the values of Host for the typed text, with a loading row, an error row and a count per value. Use `customValue` when a value needs its own control: Created takes its value from a date field in the `value` slot.

File: `examples/property-filter/async-values.vue`

## Compositions

### With collection

Use this to filter a table: bound to `useCollection`, `propertyFilterProps` feeds the query, the properties and the match count, and the table rows narrow as tokens are added.

File: `examples/property-filter/with-collection.vue`
