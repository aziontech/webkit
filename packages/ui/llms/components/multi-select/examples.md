# Multi Select examples

> Every example of [Multi Select](../multi-select.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Variants](#variants) · [Sizes](#sizes) · [States](#states) · [Icons](#icons) · [Content](#content) · [Layout](#layout) · [Behavior](#behavior) · [Compositions](#compositions)

## Variants

### Default

Use it when people pick several values from a short, flat list, such as the regions of a deployment. The default `summary` trigger joins the picked labels; here one option is pre-selected through `v-model`.

File: `examples/multi-select/default.vue`

### Chips

Use `variant="chips"` when people need to see and remove each picked value from the trigger. Each value shows as a removable chip. With `chip-limit` the chips stay on one line and the ones that do not fit fold into a `+N more` chip, for a field in a dense row.

File: `examples/multi-select/chips.vue`

### With avatars

Use it for a chips field of people: each option leads with an `Avatar`, and the trigger's `chip` slot puts the same `Avatar` before each chip's label.

File: `examples/multi-select/with-avatars.vue`

## Sizes

### Sizes

Match the height of the fields around it: the three trigger sizes, `small` (28px), `medium` (32px, the default) and `large` (40px), stacked, matching `Input`.

File: `examples/multi-select/sizes.vue`

## States

### Filled

Use it for a form that edits a saved selection. A pre-populated `v-model` array shows the filled trigger label and the checked indicators of the picked rows.

File: `examples/multi-select/filled.vue`

### Invalid

Use it inside a `Field` when the form needs at least one value. It shows the danger border and a `Field.Error`, which clear once a region is picked.

File: `examples/multi-select/invalid.vue`

### Disabled

Use `disabled` when the selection cannot change right now. The trigger is disabled and the list cannot open.

File: `examples/multi-select/disabled.vue`

### Loading

Use `loading` on `MultiSelect.Content` while the options load. The loading row replaces the options.

File: `examples/multi-select/loading.vue`

### Error

Use `error` on `MultiSelect.Content` when the options fail to load. The message replaces the options, and Try again emits `retry`; this example then shows the loading row.

File: `examples/multi-select/error.vue`

### Empty

Use `empty-title` and `empty-description` on `MultiSelect.Content` to say what to do when there is nothing to pick yet.

File: `examples/multi-select/empty.vue`

### Load more

Use `more-rows` on `MultiSelect.Content` when the list loads page by page. Load more emits `load-more`, and the example appends the next domains; `more-count` makes the button read Load 3 more.

File: `examples/multi-select/load-more.vue`

## Icons

### With icon

Use `icon` on `MultiSelect.Item` when a leading icon helps people tell the options apart, such as alert channels.

File: `examples/multi-select/with-icon.vue`

### With leading

Use the `leading` slot of `MultiSelect.Item` when the mark before the label is not an icon, such as the avatar of each reviewer.

File: `examples/multi-select/with-leading.vue`

## Content

### With tag

Use the `tag` slot of `MultiSelect.Item` for a short trailing note on some options, such as a recommended or new region.

File: `examples/multi-select/with-tag.vue`

### Groups

Use `MultiSelect.Group` when the options fall into labelled sections, such as regions by continent.

File: `examples/multi-select/groups.vue`

### With options

Use `options` when the list comes as data. Entries that share a `group` render under one heading, an entry can be `disabled`, and `MultiSelect.Content` needs no item children.

File: `examples/multi-select/with-options.vue`

## Layout

### Wrapped chips

Use chips without `chip-limit` in a form, where every picked value stays visible and removable. The chips wrap onto new lines, and past three lines they scroll inside the field.

File: `examples/multi-select/wrapped-chips.vue`

## Behavior

### Searchable

Use `searchable` for a list of labels people type rather than scroll. Typing in the trigger filters the options, Backspace removes the last chip, and `allow-custom` offers an Add row that emits `create`.

File: `examples/multi-select/searchable.vue`

### Long list

Use it as is for a long option list: the panel scrolls internally once it exceeds its max height.

File: `examples/multi-select/long-list.vue`

## Compositions

### With search and footer

Use the `search` slot and the footer action of `MultiSelect.Content` when people may need to create a missing option. Inside a drawer, the Create domain row (`action-label`, `@action`, its icon in the checkbox column) opens a nested drawer, and the domain it creates is added to the list and selected.

File: `examples/multi-select/with-search-and-footer.vue`

### Select all

Use a Select all checkbox composed in the `search` slot of `MultiSelect.Content` when people often pick every option: it shows the indeterminate bar while some options are selected, and selects or clears them all.

File: `examples/multi-select/select-all.vue`

### Footer item

Use a `MultiSelect.Item` in the `#footer` slot for a filter the person toggles apart from the options: it stays pinned under the scrolling list, above the Add region action row, reads as a button with `aria-pressed`, and is reached with the arrow keys after the last option.

File: `examples/multi-select/footer-item.vue`
