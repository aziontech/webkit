---
title: "Dropdown Menu"
description: "Overlay menu that opens from a consumer-supplied trigger and renders a list of selectable options grouped into named sections."
import: "@aziontech/ui/dropdown-menu"
structure: composition
stability: ga
url: https://design.azion.run/components/dropdown-menu
md_url: https://design.azion.run/components/dropdown-menu.md
json_url: https://design.azion.run/components/dropdown-menu.json
---

# Dropdown Menu

> Overlay menu that opens from a consumer-supplied trigger and renders a list of selectable options grouped into named sections. The root `DropdownMenu` owns open/closed state, positioning (the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning the panel is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback), focus return, and keyboard navigation; `DropdownMenu.Trigger` wires `aria-haspopup`/`aria-expanded`/`aria-controls` onto whatever element the consumer passes through its slot; `DropdownMenu.Group` groups options under an optional label; `DropdownMenu.Item` (the shadcn / Radix name) is the selectable row with leading/trailing/command affordances, and with `type="checkbox"`, `type="switch"` or `type="radio"` it becomes a checkable item (`menuitemcheckbox` / `menuitemradio`). `DropdownMenu.Sub`, `DropdownMenu.SubTrigger` and `DropdownMenu.SubContent` nest a sub-menu that opens on hover or with `ArrowRight` and nests to any depth. Replaces and removes the legacy monolithic input `dropdown` and the previous `dropdown-menu` composition: there is one `DropdownMenu` in the project, in `navigation/`.

- Import (dot notation): `import DropdownMenu from '@aziontech/ui/dropdown-menu'`
- Root only (tree-shakeable): `import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [dropdown-menu.json](dropdown-menu.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Examples](#examples)

## Usage

```vue
<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import Button from '@aziontech/ui/button'

  const onSelect = (event, value) => {
    console.log(value)
  }
</script>

<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button variant="secondary">Open menu</Button>
    </DropdownMenu.Trigger>

    <DropdownMenu.Group label="Account">
      <DropdownMenu.Item
        value="profile"
        label="Profile"
        command="mod+P"
      />
      <DropdownMenu.Item
        value="settings"
        label="Settings"
        command="mod+,"
      />
      <DropdownMenu.Item
        value="billing"
        label="Billing"
        disabled
      />
    </DropdownMenu.Group>

    <DropdownMenu.Group label="Workspace">
      <DropdownMenu.Item
        value="invite"
        label="Invite members"
      />
      <DropdownMenu.Item
        value="logs"
        label="Audit log"
        selected
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
```

Tree-shaking alternative: the same sub-components as standalone imports:

```vue
<script setup>
  import DropdownMenu from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuSub from '@aziontech/ui/dropdown-menu-sub'
  import DropdownMenuSubTrigger from '@aziontech/ui/dropdown-menu-sub-trigger'
  import DropdownMenuSubContent from '@aziontech/ui/dropdown-menu-sub-content'
</script>
```

Sub-menus and checkable options:

```vue
<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button variant="secondary">View</Button>
    </DropdownMenu.Trigger>

    <DropdownMenu.Group label="Columns">
      <DropdownMenu.Item
        value="status"
        label="Status"
        type="checkbox"
        :selected="columns.status"
      />
    </DropdownMenu.Group>

    <DropdownMenu.Group>
      <DropdownMenu.Sub>
        <DropdownMenu.SubTrigger label="Sort by" />
        <DropdownMenu.SubContent>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="name"
              label="Name"
              type="radio"
              :selected="sort === 'name'"
            />
            <DropdownMenu.Item
              value="updated"
              label="Last updated"
              type="radio"
              :selected="sort === 'updated'"
            />
          </DropdownMenu.Group>
        </DropdownMenu.SubContent>
      </DropdownMenu.Sub>
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
```

## When to use

- Use DropdownMenu for a list of actions opened from a button (row actions, kebab, More); for the same actions on right-click or long-press use ContextMenu, and for a searchable palette use Command.
- A menu of actions opened from a button: row actions, an account menu, an overflow ("more") menu.
- Options grouped under section labels, optionally with keyboard-shortcut hints.

## When not to use

- Choosing a value that a form submits: use `select` (inside a `field` for a label).
- A primary action joined to a menu of alternatives: use `split-button`.
- A searchable palette of commands: use `command`.
- Free-form or interactive content such as forms or filters: use `popover`.
- Vertical application navigation: use `sidebar-menu`.

## Do

- Give every `DropdownMenu.Item` a unique `value` and handle the root `select` event as `(event, value)`. The panel closes and focus returns to the trigger on its own.
- `selected` is a display flag. The dropdown never sets it, so derive it from your own state.
- Use the `command` prop or the `trailing` slot on an option, not both. A `command` shortcut is live while its option is mounted: an option at the top level or in a `DropdownMenu.Group` is mounted while the panel is closed too (a closed group keeps its options mounted inside a `hidden` element, with no markup of their own), an option in a sub-menu only while that sub-menu is open. Every menu on the page shares one `window` listener, so a shortcut fires one option only: the one in the open menu, else the one whose trigger has focus, else the first registered.
- Write `DropdownMenu.Item` (also exported as `DropdownMenuItem`); 6.0 removed the `DropdownMenu.Option` alias and the `left` / `right` slots. Items may sit directly in the root: an item outside a group renders inside the panel like a grouped one.
- Add a `label` to each `DropdownMenu.Group` when there is more than one group. Put search in the root `header` slot and footer actions in `footer`; those regions stay outside the scrolling list.
- Nest at most two levels of sub-menus; deeper menus are hard to steer with a pointer. Put the `DropdownMenu.Sub` inside a `DropdownMenu.Group`, and the sub-menu's options inside a `DropdownMenu.Group` in `DropdownMenu.SubContent`, the same way as the top level.
- Use `type="checkbox"` for independent on/off settings (`type="switch"` when the setting is a mode the reader turns on, such as Auto-refresh, drawn as a switch at the row's end) and `type="radio"` for one choice among the options of one `DropdownMenu.Group`. Drive `selected` from your own state in the `select` handler; checkable options keep the panel open so several can be toggled in a row.
- For a plain list of actions, pass `items` (an array of `DropdownMenuItemData`): each entry renders as a `DropdownMenu.Item`, entries with the same `group` sit under one `DropdownMenu.Group` labelled by it. Compose the parts by hand for checkable items, sub-menus and rich labels.
- When the actions load from the server, drive `loading`, `error`, `moreRows` and `loadingMore` and answer `retry` and `load-more`; the panel shows the states through `ListState`. Set `noMatch` only while a search in the `header` slot narrows `items`.
- Give a disabled item a `disabledReason` (`"Only owners can delete a workspace."`) so people learn why it is off; the item stays reachable by the arrow keys and reads the reason as its description.
- Bind the open state with `v-model:open`, or `:open` plus an `@update:open` handler typed `(open: boolean) => void`. The payload is always a `boolean`, so the handler needs no cast and no `Boolean(...)`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- Slot `#top` is now `#header`.
- Slot `#bottom` is now `#footer`.
- `placement` is now `side`; values: `left` → `start`, `right` → `end`; a combined value splits into props (`top-start` → `side="top"` `align="start"`).
- `offset` is now `sideOffset`.
- On `DropdownMenu.Group`: Slot `#top` is now `#header`.
- On `DropdownMenu.Group`: Slot `#bottom` is now `#footer`.
- On `DropdownMenu.Item`: `kind` is now `type`.

## Related

- [split-button](split-button.md): composes `DropdownMenu` for its chevron menu.
- [select](select.md): form control with a field trigger and a bound value.
- [popover](popover.md): same trigger and anchoring model, with free-form content instead of option rows.
- [command](command.md): modal ⌘K palette with search and filtering.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `side` | ``DropdownMenuSide \| 'auto'` (`'top' \| 'bottom' \| 'start' \| 'end'`)` | `'bottom'` | Side of the trigger the panel opens on, flipped when it does not fit; `'auto'` opens below, or above when there is no room below. |
| `align` | ``DropdownMenuAlign` (`'start' \| 'center' \| 'end'`)` | `'start'` | Alignment along the trigger edge. |
| `sideOffset` | `number` | `4` | Pixel gap between the trigger and the panel. |
| `disabled` | `boolean` | `false` | Prevents the trigger from opening the panel and applies disabled tokens. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled (`v-model:open` unbound). |
| `items` | `DropdownMenuItemData[]` | `[]` | Menu actions rendered as items after any slotted parts; entries sharing a `group` sit under one labelled group. |
| `loading` | `boolean` | `false` | The actions are loading: the panel shows the loading row and the menu is busy. |
| `error` | `string` | `''` | Message of a failed load; non-empty shows it with a Try again button that emits `retry`. |
| `moreRows` | `boolean` | `false` | More actions exist after the last one: a Load more button emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next actions are loading: a loading-more row replaces the Load more button. |
| `moreCount` | `number` | `0` | Actions the next load brings. Above zero Load more reads Load N more. |
| `emptyTitle` | `string` | `''` | Text shown when the menu has no items; empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when a search narrows the items to none; set it only while a search is active. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue)` | Fires when an enabled option is activated (click, `Enter`/`Space`, or a `command` shortcut). `event` is the activation event; `value` is the activated option's identifier. The panel closes automatically and focus returns to the trigger when activated from inside the open panel, except for `type="checkbox"` / `type="switch"` / `type="radio"` options, which keep it open. Options inside a sub-menu emit on the same root event. |
| `retry` | `(event: MouseEvent)` | Fired by Try again in the failed state; load the actions again. |
| `load-more` | `(event: MouseEvent)` | Fired by Load more while `moreRows` and not `loadingMore`; append the next actions to `items`. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Place `<DropdownMenu.Trigger>` followed by one or more `<DropdownMenu.Group>`; with `items`, only the trigger. |
| `header` | — | Sticky region rendered above the scrollable group list (e.g. search input). |
| `footer` | — | Sticky region rendered below the scrollable group list (e.g. footer action). |

### Parts

Props, events and slots of each part: [dropdown-menu/api.md](dropdown-menu/api.md).

- `DropdownMenu.Trigger`: `@aziontech/ui/dropdown-menu-trigger`
- `DropdownMenu.Group`: `@aziontech/ui/dropdown-menu-group`
- `DropdownMenu.Item`: `@aziontech/ui/dropdown-menu-item`
- `DropdownMenu.Sub`: `@aziontech/ui/dropdown-menu-sub`
- `DropdownMenu.SubContent`: `@aziontech/ui/dropdown-menu-sub-content`
- `DropdownMenu.SubTrigger`: `@aziontech/ui/dropdown-menu-sub-trigger`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void` and fires once per open/closed transition (trigger, option activation, `Esc`, outside click). While unbound the menu is uncontrolled and starts at `defaultOpen`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`, `selected`
- `data-state` values (root + trigger): `open` | `closed`
- `data-disabled` mirrors the `disabled` prop on root, trigger, and option
- `data-selected` on option mirrors the `selected` prop
- `data-type` on option mirrors the `type` prop (`default` | `checkbox` | `switch` | `radio`)
- `data-description` on option when `description` is set (the row grows to fit two lines)
- `data-severity` on option mirrors the `severity` prop (`neutral` | `danger`)
- `data-state` on sub, sub-trigger and sub-panel: `open` | `closed`; `data-disabled` on sub-trigger mirrors its `disabled` prop
- `data-side` / `data-align` on the sub-panel mirror its resolved side and alignment (`end` or `start`, after flipping)
- `data-side` / `data-align` on the root mirror the `side` / `align` props (`'auto'` stays as `'auto'`)
- `data-side` / `data-align` on the panel mirror the resolved side and alignment after flipping
- `start` and `end` follow the text direction: under `dir="rtl"`, `align="start"` lines the panel up with the trigger's right edge and `side="end"` opens on the left
- Anchor: when an element marked `data-slot="dropdown-menu-anchor"` inside the root wraps the trigger, the panel is positioned against that element instead of the trigger (the nearest one to the trigger), so a menu opened by one segment of a compound control lines up with the whole control (`SplitButton`). Focus still returns to the trigger
- Extension points: every part's root carries `data-slot` with its own name (`dropdown-menu`, `dropdown-menu-trigger`, `dropdown-menu-group`, `dropdown-menu-item`, `dropdown-menu-sub`, `dropdown-menu-sub-trigger`, `dropdown-menu-sub-content`); the compound exports `useDropdownMenuContext` and the `DropdownMenuContext` type for a custom part.
- Disabled with a reason: `data-disabled-reason` on an item whose `disabled` and `disabledReason` are both set.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, an option's `command` registers nothing and its key hint is not drawn; the `trailing` slot shows instead when the option has one.

## Accessibility

- Keyboard map:
  - On the trigger: `Enter` / `Space` opens the panel and focuses the first enabled option; `Down` opens and focuses the first option; `Up` opens and focuses the last option.
  - On a sub-trigger: `ArrowRight` (`ArrowLeft` under rtl), `Enter` or `Space` opens the sub-menu and focuses its first enabled item.
  - Inside a sub-menu: `Down` / `Up` / `Home` / `End` move within it; `ArrowLeft` (`ArrowRight` under rtl) or `Esc` closes it and returns focus to its sub-trigger; `Enter` / `Space` activate; a printable character moves to the matching item (the same typeahead as the panel); `Tab` closes the whole menu and moves on to the control after the trigger (`Shift+Tab` leaves focus on the trigger). Every move scrolls the item it lands on into view.
  - Inside the panel: `Down` / `Up` move between enabled options (wrap-around); `Home` / `End` jump to first/last enabled option; a printable character moves to the next enabled option whose label starts with it (typeahead: characters typed within 500 ms accumulate, a repeated character cycles); `Enter` / `Space` activate the focused option; `Esc` closes the panel and returns focus to the trigger; `Tab` closes the panel and lets focus proceed to the next focusable element after the trigger; `Shift+Tab` closes it and returns focus to the trigger.
  - Header and footer regions: when the `header` slot holds a focusable control, the panel opens with focus on it instead of the first option. When the header, the list state or the `footer` holds focusable controls, `Tab` / `Shift+Tab` move between them and the list in panel order (header controls, the list, the list state's buttons, footer controls) and keep the panel open; entering the list focuses the active option, else the one last focused, else the first. `Tab` past the last region closes the panel and moves on past the trigger, `Shift+Tab` before the first closes it and returns focus to the trigger. In a text field of a region (a search input), `Down` / `Up` move the active option without moving focus: the option gets `data-highlighted` (the hover background) and the field's `aria-activedescendant` points at its `id`, like `Command`; `Enter` activates the active option; printable characters type into the field (no typeahead) and `Home` / `End` keep the caret. From a button in a region the arrows move focus into the list. `Esc` closes from any region and returns focus to the trigger.
  - Nested overlays: the open panel joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` activating an option or pressing `Esc` closes only the menu; a pointer-down inside a higher layer (a `Select` list opened from the header slot) does not close the menu.
- ARIA: the slotted control (or the wrapper, when the slot has none) exposes `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, with a single tab stop; the panel's `aria-labelledby` follows the control's `id`; the `role="menu"` element wraps only the groups and options, and the optional header and footer slots (search fields, footers with buttons) sit beside it inside the floating panel, because a `menu` may own only menu items, groups and separators (`aria-required-children`); each group uses `role="group"` + `aria-labelledby` pointing at its label id (when `label` is set); each option uses `role="menuitem"`, `aria-disabled` mirrors `disabled`; a selected option is `role="menuitemradio"` with `aria-checked="true"` and a visible check mark; `type="checkbox"` / `type="switch"` / `type="radio"` options are `menuitemcheckbox` / `menuitemcheckbox` / `menuitemradio` with `aria-checked` mirroring `selected` (the switch drawing is `aria-hidden`, never a second control); a sub-trigger is a `menuitem` with `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`, and its sub-panel is a `role="menu"` labelled by it. The check and chevron glyphs are `aria-hidden`. Options are `tabindex="-1"` (roving focus through the arrows), so `Tab` leaves the menu, or moves to the header, list-state and footer controls when the panel has them; every option carries an `id` so a header search field can point `aria-activedescendant` at the active one. While closed, a menu attaches no `document` listener; the outside-`mousedown` listener lives only while the panel is open.
- Teleported panel: the `role="menu"` panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it lays out and is announced in the provider's direction and language although it renders under `body`.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): renders a plain item.
- A `target="_blank"` link is announced with the `common.newTab` hint; the glyph is `aria-hidden`.
- Disabled items: `aria-disabled="true"` (never native `disabled`); per the WAI-ARIA menu pattern a disabled item stays focusable, and one with a `disabledReason` is described by the reason (`aria-describedby` to a visually hidden span, plus `title`).
- List state: the `ListState` row and its Try again / Load more buttons sit outside the `role="menu"` element, inside the panel; `aria-busy` marks the menu while it loads.
- WAI-ARIA patterns: `menu-button`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the sub-trigger chevron mirrors (`rtl:-scale-x-100`); the check and radio dot do not. A switch item's thumb moves to the inline end when on (`rtl:` translates it the other way).
- Keyboard: under rtl `ArrowLeft` opens a sub-menu and `ArrowRight` closes it; the sub-panel opens on the inline end (the left) and flips to the right when it does not fit. `Up` / `Down` are unchanged.

## Responsive

- Container queries: none; panels are sized between `--container-3xs` and `--container-2xs`, and a sub-panel never wider than the viewport less `--spacing-xs` on each side (its minimum fits a 320px screen).
- Narrow (≤ 640 px or a narrow container): the placement keeps every panel inside the viewport. A sub-panel tries the trailing side, then the leading side; when neither has room (a phone) it opens below its row (above when below has no room), starting at the row's leading edge and shifted back inside the screen, so it never leaves the viewport and the rows above its trigger stay visible; labels truncate.
- Touch: rows are 44 px on a coarse pointer (32 px on a fine one); a sub-menu opens on tap (click) as well as hover, so nothing is hover-only.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a short list of actions behind one trigger, such as an account menu: a single unlabeled group of six options with no leading or trailing affordances. Click the trigger to open it; `side`, `align`, `side-offset` and `disabled` on the root place the panel and turn the menu off.

File: `examples/dropdown-menu/default.vue`

### Types

#### Checkbox

Use `type="checkbox"` for options that switch on and off independently, such as the columns a table shows. The item becomes a `menuitemcheckbox` with a check and `aria-checked`, and it keeps the panel open on activation, so several columns can be toggled in a row; `selected` comes from your own state in the `select` handler.

File: `examples/dropdown-menu/checkbox.vue`

#### Switch

Use `type="switch"` for a setting that takes effect at once, such as auto-refresh in a log view. The item is a `menuitemcheckbox` drawn with a switch instead of a check, with `aria-checked`; it keeps the panel open on activation, and `selected` comes from your own state in the `select` handler.

File: `examples/dropdown-menu/switch.vue`

#### Radio

Use `type="radio"` for a group of options where exactly one applies, such as the density of a table. Each item is a `menuitemradio` with a dot and `aria-checked`; it keeps the panel open on activation, and `selected` comes from your own state in the `select` handler.

File: `examples/dropdown-menu/radio.vue`

### States

#### Selected

Use `selected` on a plain option to mark the current choice, such as the active sort, with a check mark. Hover or focus an option with `Down` / `Up` to see its hover and focus-visible states beside the selected one.

File: `examples/dropdown-menu/selected.vue`

#### Disabled

Use `disabled` on an option that exists but cannot run now, such as archiving a workspace: it stays in the list and cannot be activated. When the person can fix the cause, add `disabled-reason` beside `disabled`: the option reads the reason as its description.

File: `examples/dropdown-menu/disabled.vue`

#### Loading

Use `loading` while a menu's items load from the server, such as a workspace switcher: the panel shows the loading row and the menu is marked busy.

File: `examples/dropdown-menu/loading.vue`

#### Error

Use `error` when the items could not load: the panel shows the message with Try again, which emits `retry`; here it loads the workspaces.

File: `examples/dropdown-menu/error.vue`

#### Empty

Use `empty-title` for a menu whose list can be empty, such as a workspace switcher before the first workspace exists: the panel shows the empty row.

File: `examples/dropdown-menu/empty.vue`

#### Load more

Use `more-rows` when the server returns the items in pages: the panel ends in Load more, which emits `load-more`; here it shows the remaining workspaces.

File: `examples/dropdown-menu/load-more.vue`

### Icons

#### With icon

Use the `leading` slot to put an icon before each option, such as the glyphs of an account menu.

File: `examples/dropdown-menu/with-icon.vue`

### Content

#### With command

Use `command` to show the keyboard shortcut of an option, such as the editor actions: `mod` renders as the platform's modifier key, and the hint hides on touch and while keyboard shortcuts are off. `command` and the `trailing` slot are mutually exclusive: pick one per option.

File: `examples/dropdown-menu/with-command.vue`

#### With trailing tag

Use the `trailing` slot to add content after the label, such as a `Tag` that marks a new or preview product in a Create menu. `command` and the `trailing` slot are mutually exclusive: pick one per option.

File: `examples/dropdown-menu/with-trailing-tag.vue`

#### Groups

Use labeled groups when the options belong to different areas, such as `Account` and `Workspace`: the second group gets an automatic top divider. One option carries a `command` hint, another is `selected`. Grouping is the central anatomy of this component.

File: `examples/dropdown-menu/groups.vue`

#### With links

Use `href` when options go to pages instead of running actions. `target="_blank"` opens a new tab with `rel="noopener noreferrer"`, the external-link glyph and a screen-reader new-tab hint, and `description` adds a muted second line that describes the option. Keyboard, hover and the inset row fill stay the menu's own.

File: `examples/dropdown-menu/with-links.vue`

#### With items

Use the `items` prop to build the menu from data, here the account menu: entries with the same `group` sit under one labelled group, `icon` draws the leading glyph, and the disabled Billing entry carries a `disabledReason` that it reads as its description.

File: `examples/dropdown-menu/with-items.vue`

#### With header and footer

Use the root `header` and `footer` named slots for content that frames the whole list, typically a search input at the top and a footer action at the bottom. Both regions stick to their edges and stay outside the scrollable group list.

File: `examples/dropdown-menu/with-header-and-footer.vue`

#### Groups with header and footer

Use a group's own `header` and `footer` slots for a per-section caption above its options and a footer action below, its label on the same start edge as the caption and the option labels. Different from the root `header` / `footer` (which are sticky outside the scroll area), group-level slots render inline within the section.

File: `examples/dropdown-menu/groups-with-header-and-footer.vue`

#### Sub menus

Use `DropdownMenu.Sub` to nest a menu, such as Move to: `SubTrigger` is the row with the chevron and `SubContent` the panel beside it. It opens on hover, click, `Enter`, `Space` or `ArrowRight`; `ArrowLeft` or `Esc` closes it. Click the trigger to open the menu: `Move to` opens with it (`default-open`) and holds a second level; `Share` is disabled.

File: `examples/dropdown-menu/sub-menus.vue`

### Layout

#### Placements

Use `side` and `align` to anchor the panel to a corner of its trigger; the four corners (`side` `bottom` / `top` × `align` `start` / `end`) side by side. Click each trigger to see how the panel anchors against it. The panel is placed by CSS anchor positioning, or by the script fallback with `position: fixed` against the trigger's rect: no external positioning runtime.

File: `examples/dropdown-menu/placements.vue`

#### Auto placement

Use `side="auto"` for a trigger whose position you do not control: the dropdown opens below its trigger, or above it when there is no room below. The four triggers all use the same prop value; each resolves to a side from the space around it, reflected in `data-side` on the open panel.

File: `examples/dropdown-menu/auto-placement.vue`

### Compositions

#### Custom triggers

Use it when the trigger is not a Button, such as row actions or an account avatar. `DropdownMenu.Trigger` is abstract: it wires `aria-haspopup`, `aria-expanded`, `aria-controls` and the open and close click onto whatever element you put inside its default slot; here it wraps an `IconButton` (row actions) and an `Avatar` (account menu).

File: `examples/dropdown-menu/custom-triggers.vue`

#### Profile

Use it for the account menu of a console: a header group with the name, email and current workspace, a Switch account action with its shortcut, personal pages, a Theme row holding a switcher, Docs and Log out with trailing glyphs, and an upgrade action above the system status.

File: `examples/dropdown-menu/profile.vue`
