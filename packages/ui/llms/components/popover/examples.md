# Popover examples

> Every example of [Popover](../popover.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it for a small, non-modal surface tied to a control: a `Button` trigger opens the panel, composed by part, here a header (title and close) and a free-form body.

File: `examples/popover/default.vue`

## Sizes

### Sizes

The `size` presets side by side, each opened from its trigger: `small` (`var(--container-xs)`, 348px), `medium` (`var(--container-sm)`, 408px) and `large` (`var(--container-md)`, 472px). Without `size` the panel sizes fluidly between `var(--container-3xs)` and `var(--container-xs)`; set a size when the content needs a fixed width.

File: `examples/popover/sizes.vue`

## States

### Disabled

Use `disabled` on the root when the panel cannot open: the trigger renders with `aria-disabled`, and the panel never opens on click, `Enter` or `Space`.

File: `examples/popover/disabled.vue`

## Content

### Anatomy

Use it to pick the regions a panel needs; each trigger opens one combination: (a) `PopoverHeader` (title and description), a body and `PopoverFooter`, (b) a header with a title only and a body, and (c) a body alone with no header or footer. `PopoverHeader`, `PopoverDescription` and `PopoverFooter` are all optional; compose the panel by part.

File: `examples/popover/anatomy.vue`

## Layout

### Placements

Use it to choose where the panel opens: the four vertical corners and the two inline sides (`side="end"`, `side="start"`) side by side. Every side takes `align` `start`, `center` or `end`, and `start` and `end` follow the text direction. Click a trigger to see how its panel anchors against it.

File: `examples/popover/placements.vue`

## Behavior

### Auto placement

Use `side="auto"` for a trigger that can sit anywhere on the screen, such as a row in a scrolling list: the panel opens below its trigger, and above it when there is no room below inside the screen (or, without the top layer, the scrolling area that holds it). Here the rows near the top open below, and a row near the bottom edge of the screen opens above.

File: `examples/popover/auto-placement.vue`

## Compositions

### Filter builder

Use it to build a filter in place: `Popover`, `Select`, `Input` and `Button` composed into a real use, not a new variant. The header carries the title and the description, with no close button, so focus lands on the first field when the panel opens; the body is a New filter row (field select, operator select, value input); the footer holds Cancel and Apply. Light-dismiss stays on: `Escape` or a click outside closes it, since a draft filter is cheap to lose, while picking an option in a nested `Select`, whose menu teleports to `<body>`, counts as inside the panel. Cancel and Apply close it too, through `v-model:open`.

File: `examples/popover/filter-builder.vue`
