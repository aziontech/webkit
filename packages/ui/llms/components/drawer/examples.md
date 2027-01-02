# Drawer examples

> Every example of [Drawer](../drawer.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Sizes](#sizes) · [Layout](#layout) · [Compositions](#compositions)

## Default

Use it for a detail or an edit form beside the page, here a `large` Cache settings drawer from the end side: title and description in `Drawer.Header`, one `Field.Set` with its `Field.Legend` and `Field.Description` over a `Field.Group` of `Field`s in `Drawer.Body`, and Cancel then Save in `Drawer.Footer`. The fieldset locks while saving and the form validates on submit. The header gets the close button on its own.

File: `examples/drawer/default.vue`

## Sizes

### Sizes

The whole `size` scale side by side: `small` (408px), `medium` (30% of the screen) and `large` (40%, the default and the widest).

File: `examples/drawer/sizes.vue`

## Layout

### Bottom

Use `side="bottom"` for a short choice on a phone: the panel rises from the foot of the screen at the height of its content (at most 80% of it), centred at its `size` width from `md` up.

File: `examples/drawer/bottom.vue`

### Full screen

Use `full-screen` when the reader may want the whole screen for what the drawer holds, such as a conversation: a button in the header switches it, the content stays mounted, and a centered column keeps the text readable. Hide the button below `sm`, where the drawer already covers the screen.

File: `examples/drawer/full-screen.vue`

### Scroll content

Use it when the content is longer than the panel: `PanelBody` scrolls inside `ScrollArea`, while the header and the footer stay at the top and the bottom of the panel flex layout. Only the body scrolls.

File: `examples/drawer/scroll-content.vue`

## Compositions

### Nested

Use it when a field needs a resource that does not exist yet, such as a certificate for a new domain: the `large` Add domain drawer's Certificate `Select` ends in a Create certificate action row (`actionLabel` and `@action` on `Select.Content`), which opens a `medium` drawer over it with the certificate's create form. Saving the child adds the certificate, selects it in the parent and closes, leaving the parent as it was; the parent steps back while the child is open. One nested drawer at most, never a third.

File: `examples/drawer/nested.vue`
