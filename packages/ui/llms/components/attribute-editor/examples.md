# Attribute Editor examples

> Every example of [Attribute Editor](../attribute-editor.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Sizes](#sizes) · [States](#states) · [Content](#content) · [Layout](#layout) · [Behavior](#behavior) · [Compositions](#compositions)

## Default

Use for a list of key and value pairs a person edits in a form, such as environment variables. Save shows the per-cell errors (live after the first Save), the list has a limit of ten rows and keeps at least one row: Add focuses the new row's key, Remove moves focus to the next row and each change is announced.

File: `examples/attribute-editor/default.vue`

## Sizes

### Sizes

The whole scale side by side: `size` sets the default controls and the Remove button on the 28 / 32 / 40 rhythm, `small`, `medium` (the default) and `large`. Match it to the fields around the editor.

File: `examples/attribute-editor/sizes.vue`

## States

### Empty

Use when the list may start with no rows: the editor shows its `empty` text and the Add button.

File: `examples/attribute-editor/empty.vue`

### Disabled

Use when the rows are shown but cannot change, such as variables the platform manages: `disabled` turns off every cell, reorder and remove control, and Add.

File: `examples/attribute-editor/disabled.vue`

## Content

### Custom cells

Use when a row needs its own layout, such as environment variables: the `row` slot draws a Key and a Value `InputGroup` with the label as an addon, Remove on the Key row, a Secret `Checkbox` and a show-value button on the Value row, as the edit-variables block draws them, and Add variable stays disabled until the last pair is filled.

File: `examples/attribute-editor/custom-cells.vue`

### Row details

Use when one value needs more than one field, such as a rate limit: the row keeps the path and the period, and `row-details` puts the average rate and the burst size under it, each with its label. A field shows only while the row asks for it: Burst size goes away on requests per minute.

File: `examples/attribute-editor/row-details.vue`

## Layout

### Groups

Use for conditions joined by and and or, such as a rule's criteria in the Azion Rules Engine: one control strip per condition (variable, operator, argument) with a `Select` through `cell-<key>`. With `join-key`, every condition after the first joins the one before by its own and or or, switched with its connector, and each group's And and Or buttons add a condition with that join; groups are joined by and, so every group must match. Removing the last condition removes the group.

File: `examples/attribute-editor/groups.vue`

## Behavior

### Reorderable

Use when the order of the rows matters, such as request headers set top to bottom: drag a row by its grip, use Move up and Move down, or press Alt+Arrow Up and Alt+Arrow Down inside a row. Each move is announced and focus stays on the moved row.

File: `examples/attribute-editor/reorderable.vue`

## Compositions

### Variables drawer

Use when variables are created in bulk: Edit variables opens a large Drawer with the environment variables of acme-store in the Variables layout, a Key and a Value per row, Secret and show value on the Value row, Cancel and Save in the footer. Save shows each cell's error and moves focus to the first invalid cell; closing with unsaved edits asks first.

File: `examples/attribute-editor/variables-drawer.vue`

### Rules drawer

Use when a rule is edited over its rules list: Edit rule opens a large Drawer with the rule's name and its criteria in grouped mode, conditions joined by and or or inside a group, groups joined by and. Save flags the empty name and every empty argument and moves focus to the first one; closing with unsaved edits asks first.

File: `examples/attribute-editor/rules-drawer.vue`

### Tags

Use `TagEditor` for tags on a resource: it is the AttributeEditor with the tag rules built in, key and value suggestions, a tag limit, key checks and removal with Undo. Reach for it instead of rebuilding those rules on AttributeEditor.

File: `examples/attribute-editor/tags.vue`
