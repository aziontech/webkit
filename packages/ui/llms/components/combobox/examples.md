# Combobox examples

> Every example of [Combobox](../combobox.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use when the person may pick a suggestion or type a value of their own, such as a variable name inside `Field`: typing filters the suggestions, a pick fills the field, and a name that is not listed is offered as `Use "…"` and accepted as typed. The clear button empties it.

File: `examples/combobox/default.vue`

## Sizes

### Sizes

The whole scale side by side, as `Input`: `small` (28px), `medium` (32px, the default) and `large` (40px). Match the size of the fields around it.

File: `examples/combobox/sizes.vue`

## States

### Disabled

Use when the value cannot change right now: the `Field`'s `disabled` turns the field off and keeps the value visible.

File: `examples/combobox/disabled.vue`

### Readonly

Use when the person may read the value but not change it: `readonly` shows the value without the list or editing.

File: `examples/combobox/readonly.vue`

### Invalid

Use when the value fails validation: `invalid` on the enclosing `Field` marks the field, and a `Field.Error` says how to fix it.

File: `examples/combobox/invalid.vue`

### Loading

Use while the first options load: `loading` shows the spinner in the field and the loading row in the list.

File: `examples/combobox/loading.vue`

### Error

Use when the options failed to load: a non-empty `error` shows the message with Try again in the list (the list state contract), and the page answers `retry` by loading again.

File: `examples/combobox/error.vue`

### Load more

Use for a paged list of options: place `ComboboxLoadMore` in the `load-more` slot; `more-rows` shows Load more under the options, `more-count` makes it read Load N more, the page answers `load-more` by appending the next page, and `loading-more` shows the button's loading state meanwhile.

File: `examples/combobox/load-more.vue`

## Content

### Groups

Use when the options fall into sets: options with `group` sit under their titles (Recent, Standard); a `disabled` option stays visible with its reason but cannot be picked.

File: `examples/combobox/groups.vue`

## Behavior

### Server

Use when the server filters the options: `filter` off, `search` starts a request and `loading` shows the spinner and the loading row. With `allowCustom` off, text that matches no region restores the last valid value.

File: `examples/combobox/server.vue`
