# Navigation Menu examples

> Every example of [Navigation Menu](../navigation-menu.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it for the main navigation of a site, composed from the primitives in a site bar: "Solutions" and "Products" open their panels in the shared portal viewport, laid out in columns of entries with an icon, a title and a description, and "Pricing" and "Contact" are plain link triggers. Hover, tap or focus a trigger to open it; on a touch screen a tap opens the panel and a second tap closes it. Below the sm breakpoint (40rem) "Pricing" and "Contact" move from the bar into the "Products" panel, so the row never runs under the search button and both links stay one tap away.

File: `examples/navigation-menu/default.vue`

## States

### Active page

Use `active-key` on the root to mark the page you are on: "Pricing" carries `aria-current="page"` and the active look, with no `active` prop on its link. Moving `active-key` to "functions" would mark that entry inside the Products panel instead; each item compares its own value, so only the two items that change re-render.

File: `examples/navigation-menu/active-page.vue`

## Compositions

### From data

Use it when the menu comes from data: an array of menus, each with a value, a label and its entries, and an array of plain links. A `v-for` renders each menu as an item with a trigger and a panel of entries, and each link as a link trigger, so adding an entry is a line in the array. Below the sm breakpoint (40rem) the plain link moves into a panel, so the row never runs under the search button.

File: `examples/navigation-menu/from-data.vue`
