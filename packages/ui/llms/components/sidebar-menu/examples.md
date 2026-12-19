# Sidebar Menu examples

> Every example of [Sidebar Menu](../sidebar-menu.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Types](#types) · [States](#states) · [Content](#content) · [Behavior](#behavior)

## Default

Use it for the side navigation of a console: two titled groups and an active row carrying `aria-current="page"`. A group title is static text: it separates rows without folding them, so it never competes with the rows it labels; folding belongs to a condensed row, which has a chevron and a rail to say which rows it owns. The host supplies the width, the surface and the scrolling; the menu adds no outer margin. Pass a tree to `groups` to switch the same root into data-driven mode: `groups` then renders through these very sub-components, with `navigate` firing per activated leaf.

File: `examples/sidebar-menu/default.vue`

## Types

### Condensed

Use `SubTrigger` `type="inline"` for documentation navigation, where a row's children open in place under it with a rotating `chevron-down`: rows on level 1, and the rows a condensed row owns expanded on level 2. Expand "Functions" to see a level open in place. Indentation is the nested list's `padding-left`, and each nested list draws the connector rail on its rows: an elbow into the row it points at, plus a continuation line that stops at the last child. A sidebar has two levels at most: a row's children live in its own inline or drill level, never in a third level and never as a sibling group after the row's group. An inline trigger renders no icon, even when handed one. With either type, every row that owns children is a box holding a label control and a transparent `IconButton` arrow; the arrow is always there, because it is the affordance that says the row owns children. What `href` decides is what the label does. Without one (the common case, and these rows) the label reveals the children too, so the whole row does, and the arrow stays as a redundant pointer target (`tabindex="-1"`, `aria-hidden`): left as the only live target it would be 28px, 7% of the row's area, which on a phone reads as a broken menu. With an `href` the label becomes a real link and the arrow alone reveals, so reaching the children does not cost the reader the destination. `aria-expanded` and `aria-controls` always sit on whichever control expands them, never on both, and `ArrowRight` / `ArrowLeft` work from the row with either type.

File: `examples/sidebar-menu/condensed.vue`

### Drill

Use `SubTrigger` `type="drill"` when a level should replace the menu, such as console settings: a static `chevron-right` that pushes the level and carries no `aria-expanded`, since nothing expands. `icon` is honoured on a drill trigger only. Activate the row to push its level: the whole row, because this row carries no `href` of its own; give it one and the row splits into a link plus an arrow, and only the arrow pushes. The root slides out, the level slides in, focus moves to the Back button, and the level that is not current leaves both the accessibility tree and the tab order. Back is a compact button rather than another full-width row, so the one control that leaves the level does not read as one of the rows inside it, and its text names where it lands: a bare `Back` when that is the unnamed root, `Back to Settings` from a deeper level, or whatever `label` supplies. It is declared once at the root and renders nothing there, so it needs no `v-if`. Popping (Back, `ArrowLeft` or `Escape`) restores focus to the trigger that pushed. The stack is readable as node ids through `v-model:path`.

File: `examples/sidebar-menu/drill.vue`

## States

### Disabled

Use `disabled` on a row or a trigger the person cannot open yet, beside enabled ones. Both carry `aria-disabled`, drop their hover and active ghost layers, and are out of the tab order; a disabled trigger suppresses every control of the row (it neither reveals nor announces), so its children stay collapsed. Its arrow paints no fill either: `IconButton`'s filled disabled box would make the arrow the brightest thing on a row whose label had dimmed away. A disabled row that would otherwise be a link drops its `href` outright, since an anchor with no destination is not a link.

File: `examples/sidebar-menu/disabled.vue`

## Content

### With back link

Use `SidebarMenu.Back` with an `href` when a server-rendered menu draws the open level flat at the root and heads it with a way back to the area home. Back is then an anchor to a page instead of a button that leaves a level: it follows the link and does not pop, so it also renders at the root level, where the button renders nothing. A page can swap the live drill menu in after hydration and nothing moves, because the link has the button's look, chevron and label. With no level below it to name, `label` names the destination: `Back to Documentation`.

File: `examples/sidebar-menu/with-back-link.vue`

## Behavior

### Client routing

Use it to wire Vue Router: every node carries its route path in `href` (the only destination field SidebarMenu reads; `path`, `to` or `url` are not read and lint as `azion-ui/prefer-href-in-menu-node`), so each row stays a real link. `@navigate` calls `event.preventDefault()` and hands `node.href` to the router (here a stand-in for `router.push`), and `active-key` follows the current route. A modified click (Ctrl, ⌘, Shift, middle button) is left to the browser so open-in-new-tab keeps working.

File: `examples/sidebar-menu/client-routing.vue`

### With filter

Use `SidebarMenuFilter` when a drill level can hold a long list, such as every component of a design system. It shows on a level with more than 20 rows (`threshold`): the field narrows the level's rows as you type under the Back trail, which stays so every level above is one tap away. While you type, the scope switch picks `In Components` or `Everywhere`, with the match count of each: `Everywhere` searches the whole tree and groups the results by their path. `Escape` clears the field, `ArrowDown` moves to the first row and `Enter` opens the first match. When nothing matches, the list says so. The grid button lists the other levels of the parent, so the reader can jump from Components to Blocks without the trail. It is a companion part: import it on its own, beside `SidebarMenu.Back`, and it renders nothing on a short level or in the icon rail.

File: `examples/sidebar-menu/with-filter.vue`
