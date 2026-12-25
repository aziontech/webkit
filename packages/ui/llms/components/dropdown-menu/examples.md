# Dropdown Menu examples

> Every example of [Dropdown Menu](../dropdown-menu.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Types](#types) · [States](#states) · [Icons](#icons) · [Content](#content) · [Layout](#layout) · [Compositions](#compositions)

## Default

Use it for a short list of actions behind one trigger, such as an account menu: a single unlabeled group of six options with no leading or trailing affordances. Click the trigger to open it; `side`, `align`, `side-offset` and `disabled` on the root place the panel and turn the menu off.

File: `examples/dropdown-menu/default.vue`

## Types

### Checkbox

Use `type="checkbox"` for options that switch on and off independently, such as the columns a table shows. The item becomes a `menuitemcheckbox` with a check and `aria-checked`, and it keeps the panel open on activation, so several columns can be toggled in a row; `selected` comes from your own state in the `select` handler.

File: `examples/dropdown-menu/checkbox.vue`

### Switch

Use `type="switch"` for a setting that takes effect at once, such as auto-refresh in a log view. The item is a `menuitemcheckbox` drawn with a switch instead of a check, with `aria-checked`; it keeps the panel open on activation, and `selected` comes from your own state in the `select` handler.

File: `examples/dropdown-menu/switch.vue`

### Radio

Use `type="radio"` for a group of options where exactly one applies, such as the density of a table. Each item is a `menuitemradio` with a dot and `aria-checked`; it keeps the panel open on activation, and `selected` comes from your own state in the `select` handler.

File: `examples/dropdown-menu/radio.vue`

## States

### Selected

Use `selected` on a plain option to mark the current choice, such as the active sort, with a check mark. Hover or focus an option with `Down` / `Up` to see its hover and focus-visible states beside the selected one.

File: `examples/dropdown-menu/selected.vue`

### Disabled

Use `disabled` on an option that exists but cannot run now, such as archiving a workspace: it stays in the list and cannot be activated. When the person can fix the cause, add `disabled-reason` beside `disabled`: the option reads the reason as its description.

File: `examples/dropdown-menu/disabled.vue`

### Loading

Use `loading` while a menu's items load from the server, such as a workspace switcher: the panel shows the loading row and the menu is marked busy.

File: `examples/dropdown-menu/loading.vue`

### Error

Use `error` when the items could not load: the panel shows the message with Try again, which emits `retry`; here it loads the workspaces.

File: `examples/dropdown-menu/error.vue`

### Empty

Use `empty-title` for a menu whose list can be empty, such as a workspace switcher before the first workspace exists: the panel shows the empty row.

File: `examples/dropdown-menu/empty.vue`

### Load more

Use `more-rows` when the server returns the items in pages: the panel ends in Load more, which emits `load-more`; here it shows the remaining workspaces.

File: `examples/dropdown-menu/load-more.vue`

## Icons

### With icon

Use the `leading` slot to put an icon before each option, such as the glyphs of an account menu.

File: `examples/dropdown-menu/with-icon.vue`

## Content

### With command

Use `command` to show the keyboard shortcut of an option, such as the editor actions: `mod` renders as the platform's modifier key, and the hint hides on touch and while keyboard shortcuts are off. `command` and the `trailing` slot are mutually exclusive: pick one per option.

File: `examples/dropdown-menu/with-command.vue`

### With trailing tag

Use the `trailing` slot to add content after the label, such as a `Tag` that marks a new or preview product in a Create menu. `command` and the `trailing` slot are mutually exclusive: pick one per option.

File: `examples/dropdown-menu/with-trailing-tag.vue`

### Groups

Use labeled groups when the options belong to different areas, such as `Account` and `Workspace`: the second group gets an automatic top divider. One option carries a `command` hint, another is `selected`. Grouping is the central anatomy of this component.

File: `examples/dropdown-menu/groups.vue`

### With links

Use `href` when options go to pages instead of running actions. `target="_blank"` opens a new tab with `rel="noopener noreferrer"`, the external-link glyph and a screen-reader new-tab hint, and `description` adds a muted second line that describes the option. Keyboard, hover and the inset row fill stay the menu's own.

File: `examples/dropdown-menu/with-links.vue`

### With items

Use the `items` prop to build the menu from data, here the account menu: entries with the same `group` sit under one labelled group, `icon` draws the leading glyph, and the disabled Billing entry carries a `disabledReason` that it reads as its description.

File: `examples/dropdown-menu/with-items.vue`

### With header and footer

Use the root `header` and `footer` named slots for content that frames the whole list, typically a search input at the top and a footer action at the bottom. Both regions stick to their edges and stay outside the scrollable group list.

File: `examples/dropdown-menu/with-header-and-footer.vue`

### Groups with header and footer

Use a group's own `header` and `footer` slots for a per-section caption above its options and a footer action below, its label on the same start edge as the caption and the option labels. Different from the root `header` / `footer` (which are sticky outside the scroll area), group-level slots render inline within the section.

File: `examples/dropdown-menu/groups-with-header-and-footer.vue`

### Sub menus

Use `DropdownMenu.Sub` to nest a menu, such as Move to: `SubTrigger` is the row with the chevron and `SubContent` the panel beside it. It opens on hover, click, `Enter`, `Space` or `ArrowRight`; `ArrowLeft` or `Esc` closes it. Click the trigger to open the menu: `Move to` opens with it (`default-open`) and holds a second level; `Share` is disabled.

File: `examples/dropdown-menu/sub-menus.vue`

## Layout

### Placements

Use `side` and `align` to anchor the panel to a corner of its trigger; the four corners (`side` `bottom` / `top` × `align` `start` / `end`) side by side. Click each trigger to see how the panel anchors against it. The panel is placed by CSS anchor positioning, or by the script fallback with `position: fixed` against the trigger's rect: no external positioning runtime.

File: `examples/dropdown-menu/placements.vue`

### Auto placement

Use `side="auto"` for a trigger whose position you do not control: the dropdown opens below its trigger, or above it when there is no room below. The four triggers all use the same prop value; each resolves to a side from the space around it, reflected in `data-side` on the open panel.

File: `examples/dropdown-menu/auto-placement.vue`

## Compositions

### Custom triggers

Use it when the trigger is not a Button, such as row actions or an account avatar. `DropdownMenu.Trigger` is abstract: it wires `aria-haspopup`, `aria-expanded`, `aria-controls` and the open and close click onto whatever element you put inside its default slot; here it wraps an `IconButton` (row actions) and an `Avatar` (account menu).

File: `examples/dropdown-menu/custom-triggers.vue`

### Profile

Use it for the account menu of a console: a header group with the name, email and current workspace, a Switch account action with its shortcut, personal pages, a Theme row holding a switcher, Docs and Log out with trailing glyphs, and an upgrade action above the system status.

File: `examples/dropdown-menu/profile.vue`
