# Select examples

> Every example of [Select](../select.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Variants](#variants) · [Sizes](#sizes) · [States](#states) · [Icons](#icons) · [Content](#content) · [Layout](#layout) · [Compositions](#compositions)

## Variants

### Default

Use to pick exactly one value from a list, such as a region: `variant="outline"` (the default) with four flat options, here at `size="large"`. Each option shows a check when selected, choosing one closes the panel, and `modelValue` is one value. To pick several values use MultiSelect.

File: `examples/select/default.vue`

### Ghost

Use for a switcher inside a line of text, such as the environment that ends a resource's breadcrumb: `variant="ghost"` has no border or fill until hover, is sized to its value and set like a breadcrumb crumb. The panel keeps a readable minimum width instead of the trigger's.

File: `examples/select/ghost.vue`

## Sizes

### Sizes

The whole scale side by side, sharing one bound value: `size` small (28px), medium (32px, the default) and large (40px), matching `Input`. Match it to the fields around it.

File: `examples/select/sizes.vue`

## States

### Filled

Use when the form opens with a saved value: a pre-selected value shows the filled trigger treatment.

File: `examples/select/filled.vue`

### Readonly

Use when the person may see the value but cannot change it: `readonly` shows the selection, sets `aria-readonly`, and the list cannot open. The description says why.

File: `examples/select/readonly.vue`

### Disabled

Use when the choice is unavailable right now: the trigger is disabled and the list cannot open.

File: `examples/select/disabled.vue`

### Invalid

Use when the value fails a check inside a `Field`: the danger border and a `Field.Error` saying what to choose; both clear once a region is selected.

File: `examples/select/invalid.vue`

### Required

Use for a choice a form cannot submit without: inside a `Field`, the label carries the Required marker from the start and the border stays neutral. Press Submit with nothing selected: the field turns invalid with a `Field.Error`, which clears once a region is chosen.

File: `examples/select/required.vue`

### Loading

Use while the options load: `loading` on `Select.Content` shows the loading state in place of the options.

File: `examples/select/loading.vue`

### Error

Use when the options failed to load: `error` on `Select.Content` shows the message, and Try again emits `retry` so the app loads again.

File: `examples/select/error.vue`

### Empty

Use when there is nothing to pick yet: `empty-title` and `empty-description` on `Select.Content` say what is missing and how to add it.

File: `examples/select/empty.vue`

### Load more

Use when the options come in pages: `more-rows` on `Select.Content` adds Load more after the options, which emits `load-more`; `more-count` makes it read Load 3 more.

File: `examples/select/load-more.vue`

## Icons

### With icon

Use when a glyph helps tell the options apart, such as origin types: the `icon` prop on `Select.Item` takes an Azion icon class. Every option of the list then shares one leading column.

File: `examples/select/with-icon.vue`

### With leading

Use when an option needs a picture rather than a glyph, such as a person: the `#leading` slot on `Select.Item` holds an `Avatar` in the leading column.

File: `examples/select/with-leading.vue`

## Content

### With tag

Use to flag a few options, such as a recommended or new region: the trailing `#tag` slot on `Select.Item` holds a `Tag` after the label.

File: `examples/select/with-tag.vue`

### Groups

Use when the options fall into named sets: `<Select.Group label="…">` renders an uppercase heading above each set of options.

File: `examples/select/groups.vue`

### With options

Use when the options come as data: pass them through `options`; entries that share a `group` render under one heading, and `Select.Content` needs no item children.

File: `examples/select/with-options.vue`

## Layout

### Long list

Use for a long option list: the panel caps its height and scrolls internally.

File: `examples/select/long-list.vue`

## Compositions

### With search and footer

Use when the person may need to find or add an option: the `#search` slot and the footer action of `Select.Content` host a filter input and an Add region row (`action-label`, `@action`, start aligned with the options) that adds the searched name and selects it, unavailable through `action-disabled-reason`, with its reason, while the search is empty; the option list scrolls between them.

File: `examples/select/with-search-and-footer.vue`
