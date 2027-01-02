# Dropdown Menu API

> The sections of [Dropdown Menu](../dropdown-menu.md) this page holds in full: how it works, props, events and slots, the API of each part.

## Overview

`DropdownMenu.Sub`, `DropdownMenu.SubTrigger` and `DropdownMenu.SubContent` nest a sub-menu that opens on hover or with `ArrowRight` and nests to any depth. Replaces and removes the legacy monolithic input `dropdown` and the previous `dropdown-menu` composition: there is one `DropdownMenu` in the project, in `navigation/`. **Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## Props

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

Two-way values (`v-model:open`) are in [v-model](../dropdown-menu.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue)` | Fires when an enabled option is activated (click, `Enter`/`Space`, or a `command` shortcut). `event` is the activation event; `value` is the activated option's identifier. The panel closes automatically and focus returns to the trigger when activated from inside the open panel, except for `type="checkbox"` / `type="switch"` / `type="radio"` options, which keep it open. Options inside a sub-menu emit on the same root event. A `click` listener on a `DropdownMenu.Item` runs after `select` on every activation, the keyboard and the shortcut included, and never on a disabled item. |
| `retry` | `(event: MouseEvent)` | Fired by Try again in the failed state; load the actions again. |
| `load-more` | `(event: MouseEvent)` | Fired by Load more while `moreRows` and not `loadingMore`; append the next actions to `items`. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Place `<DropdownMenu.Trigger>` followed by one or more `<DropdownMenu.Group>`; with `items`, only the trigger. |
| `header` | — | Sticky region rendered above the scrollable group list (e.g. search input). |
| `footer` | — | Sticky region rendered below the scrollable group list (e.g. footer action). |

The root `DropdownMenu` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it.

- `parts/handle-menu.vue` (private, loaded on the first click through `lib/lazy-handle-menu.ts`): the handle menu, the single-click path of every drag (WCAG 2.5.7). It is this menu, opened at the pointer by a click on a drag handle, with the steps the drag can take. State and the click-or-drag test live in the internal composable `composables/use-handle-menu`: a press that moves less than 4 px is a click, a longer one is a drag and opens nothing. A step that changes a size or a place leaves the menu open for the next click, and one that ends the job (`closes`) closes it. A step that cannot go further is disabled. `Escape`, a press outside or a second click on the handle closes it, and focus returns to the handle. Each new size is announced politely. Used by DataTable, Table, DataGrid, Resizable, AppLayout, Sidebar, ChartCard, DashboardGrid, BrowserFrame, FlowDiagram and Trace.

- `parts/dropdown-menu-panel.vue` (private, shared with `context-menu`): the floating panel: the optional header, the `role="menu"` body (with `aria-busy` while the list loads), the list state (a `ListState` of size `small`, outside the `role="menu"` element because its buttons are not menu items) and the optional footer.

## DropdownMenu.Trigger

Import: `import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'`

as-child trigger. Reads `inject` for `isOpen`, `triggerId`, `panelId`, `setOpen`. Renders a non-interactive inline wrapper (no `role`, no `tabindex`) that carries `data-testid`, `data-state` and `data-disabled` and listens for the bubbling `click` / `keydown`. It gives `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, `aria-disabled` (when the root is disabled) and the trigger `id` (unless the control already has one) to the slotted control, which also becomes the positioning anchor and the focus-return target. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. So an `IconButton`, a `Button`, or either wrapped in a `Tooltip` is the one tab stop and the one ARIA owner: no nested interactive control. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"` (`-1` when disabled); for these and for native elements this is in the server HTML too.
- Props: _none_.
- Events: _none_ (the root handles `update:open`).
- Slots: `default` with scope `{ isOpen: boolean }`, the consumer's trigger element. The trigger forwards aria + click; the consumer must not bind those props itself.

## DropdownMenu.Group

Import: `import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'`

labeled section. Renders a `label` row (`text-label-sm` in `--text-muted`, sentence case) above its default slot and a top divider when it is not the first group inside the panel. The divider runs edge-to-edge across the panel's inner width (the panel carries only vertical padding, and the horizontal inset the option rows need lives on the group's own content wrapper) so the hairline reads like the panel's own border rather than a floated rule. It carries `--spacing-sm` above and `--spacing-xs` below.
- Props: `label: string` default `''`: section label rendered above the options. Omit for an unlabeled group.
- Events: _none_.
- Slots: `default`: one or more `<DropdownMenu.Item>`; `header`: inline region rendered between the group label and the options (e.g. a per-section search or description); `footer`: inline region rendered after the options (e.g. a "see all" link).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Section label rendered above the options. Omit for an unlabeled group. |

## DropdownMenu.Item

Import: `import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'`

selectable row, attached as `DropdownMenu.Item`. Renders the leading slot, the label, the trailing slot, an optional `command` hint and, when `selected`, a trailing check (default type) or the checked state of its indicator or switch (checkable types). Calls injected `selectOption(value, event)` on click / `Enter` / `Space`. Every row is `tabindex="-1"`; the root moves focus with the arrows and typeahead. Outside a group the row teleports itself into the panel body (`data-ungrouped`, with the group's horizontal inset). With a `description` the row grows to two lines: the label (two lines) over the description (`text-body-xs`, `--text-muted`, two lines), the leading slot aligned to the top.
- Props:
  - `value: string | number` (required): identifier emitted on the root `select` event when this option is activated.
  - `label: string` default `''`: plain-text label; falls back to the default slot when omitted.
  - `command: string` default `''`: keyboard shortcut, written as keys joined by `+` (`'mod+P'`, `'shift+mod+P'`, `'ctrl+,'`); `mod` (or `⌘`, `cmd`, `meta`) is the platform's primary modifier, `Meta` on macOS and `Ctrl` elsewhere, and the glyphs `⇧ ⌥ ⌃` work as well as `shift`, `alt`, `ctrl`. The hint is a `kbd` in `text-label-sm` `--text-muted` that names the keys the way `Kbd` does (`⌘P` on macOS, `Ctrl P` elsewhere; the key caps `Ctrl` and `Alt` are not translated), and it is hidden on a coarse pointer, where no keyboard is assumed. The hint is `aria-hidden`: while shortcuts are enabled the row carries the keys as `aria-keyshortcuts` (`Meta+P Control+P` for `mod+P`), so the glyphs never join the item's name. A module-level registry holds one `window` `keydown` listener for every menu on the page (attached while at least one shortcut is registered); it matches the shortcut against the registered options of enabled menus and emits `select` for one match only (preventing the browser default): an option of the open menu wins, then an option of the menu whose trigger holds focus, then the first registered, so a row menu repeated on every table row fires for the row the person is on. Mutually exclusive with the `trailing` slot.
  - `disabled: boolean` default `false`: disables interaction and applies disabled tokens.
  - `selected: boolean` default `false`: marks the option as checked: `role="menuitemradio"` with `aria-checked="true"`, the selected background and a trailing `az az-check`.
  - `href: string` default `''`: destination URL; the row renders as an anchor (still `role="menuitem"`) that emits `select` and then follows the link, so it can be opened in a new tab. `Enter` follows it natively; `Space` clicks it.
  - `target: '_self' | '_blank'` default `'_self'`: where the link opens; `_blank` (only with a safe `href`) adds `rel="noopener noreferrer"`, a trailing `aria-hidden` `az az-external-link` glyph (unless the `trailing` slot or `command` is set) and the sr-only `common.newTab` hint in the name. Exported as `DropdownMenuItemTarget`.
  - `description: string` default `''`: secondary line under the label (`data-description`); the line is `aria-hidden`, so the item is named by its label alone and described by this line (`aria-describedby`).
  - `type: 'default' | 'checkbox' | 'switch' | 'radio'` default `'default'`: item role. `default` renders `role="menuitem"` (`menuitemradio` with `aria-checked="true"` and a trailing check when `selected`) and closes the panel on activation; `checkbox` renders `role="menuitemcheckbox"` and `radio` renders `role="menuitemradio"`, both with a leading check / dot indicator column instead of the trailing check; `switch` renders `role="menuitemcheckbox"` with no indicator column and an `aria-hidden` switch at the row's end (`__switch`, the `Switch` track and thumb, `data-checked` when `selected`), so the row, not the switch, is the control. All three mirror `selected` in `aria-checked` and keep the panel open on activation (`select` still fires). Exported as `DropdownMenuItemType`.
  - `disabledReason: string` default `''`: why the item is disabled. Set on a disabled item, the item keeps `aria-disabled="true"` (activation stays blocked), stays in the arrow-key order, carries the reason as its `title` and is described by a visually hidden, `aria-hidden` span holding it (`aria-describedby`, after the `description` line when both are set), so the reason never joins the item's name. Ignored while `disabled` is false.
  - `severity: 'neutral' | 'danger'` default `'neutral'`: colour meaning of the row. `danger` marks a destructive action (Delete, Remove): the label and leading glyph take `--text-danger` (`data-severity="danger"`) on the same hover fill, so the row reads as destructive before it is activated. Exported as `DropdownMenuItemSeverity` (derived from `Severity`).
- Events: _none_ (root emits `select`).
- Slots: `default` (override of the `label` prop, for rich label content), `leading` (icon / avatar before the label), `trailing` (icon / badge after the label; mutually exclusive with `command`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` |  | **Required.** Identifier emitted on the root select event when this option is activated. |
| `label` | `string` | `''` | Plain-text label; falls back to the default slot when omitted. |
| `command` | `string` | `''` | Keyboard shortcut such as mod+P, drawn as a key hint on the trailing side; mod is Meta on macOS and Ctrl elsewhere. A shared window listener matches the shortcut and emits `select` for this option. Mutually exclusive with the trailing slot. |
| `disabled` | `boolean` | `false` | Disables interaction and applies disabled tokens. |
| `disabledReason` | `string` | `''` | Why the item is disabled; the item stays reachable by the arrow keys and reads this as its description. |
| `selected` | `boolean` | `false` | Marks the option as checked: a radio-style check on a default option, the check or dot on a checkbox or radio option. |
| `href` | `string` | `''` | Destination URL; the option renders as a link that still emits select. |
| `target` | `'_self' \| '_blank'` | `'_self'` | Where the link opens; `_blank` adds `rel="noopener noreferrer"`, the external-link glyph and the new-tab hint. |
| `description` | `string` | `''` | Secondary line under the label, cut at two lines; set, the row grows to fit both lines. |
| `type` | `'default' \| 'checkbox' \| 'switch' \| 'radio'` | `'default'` | Item role: a plain action that closes the menu, or a checkbox, switch or radio item that keeps it open. |
| `severity` | `DropdownMenuItemSeverity` | `'neutral'` | Colour meaning of the row: danger marks a destructive action such as Delete. |

## DropdownMenu.Sub

Import: `import DropdownMenuSub from '@aziontech/ui/dropdown-menu-sub'`

sub-menu scope. Owns the open state of one nested menu and shares it with its `SubTrigger` and `SubContent`. Renders a `display: contents` wrapper carrying `data-testid` (`<root>__sub`) and `data-state`. Only one sub-menu per menu level is open at a time: hovering or focusing a sibling item closes it after a 150 ms grace period, so a pointer moving diagonally toward the sub-panel does not close it; entering the sub-panel cancels the close. Closing the root closes every sub-menu.
- Props: `defaultOpen: boolean` default `false`: opens the sub-menu when the parent panel opens (for documentation and screenshots); the user can still close it.
- Events: _none_ (activation inside bubbles to the root `select`).
- Slots: `default`: one `<DropdownMenu.SubTrigger>` followed by one `<DropdownMenu.SubContent>`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `defaultOpen` | `boolean` | `false` | Opens the sub-menu when its parent panel opens; the user can still close it. |

## DropdownMenu.SubContent

Import: `import DropdownMenuSubContent from '@aziontech/ui/dropdown-menu-sub-content'`

the nested panel. Teleported to `body` and positioned by the shared `useAnchoredPopover` (top layer and CSS anchor positioning where supported, `usePlacement` otherwise) against the sub-trigger at `side="end"` + `align="start"` (the right side in ltr, the left side under rtl), flipping to the other side when it does not fit, and placed again whenever the panel that holds its sub-trigger moves or ends its open motion (a `default-open` sub-menu opens beside the trigger's final box, never the scaled one, and follows a `ContextMenu` to the pointer); the same surface, border, shadow and motion as the top-level panel, `role="menu"` labelled by the sub-trigger. It is its own menu level: `Down` / `Up` / `Home` / `End` move inside it, `ArrowLeft` (`ArrowRight` under rtl) and `Esc` close it and return focus to the sub-trigger, `Tab` closes the whole menu. Clicks inside it never dismiss the menu. When neither side of the parent has room for it (a phone), it is not teleported: it opens inline under its sub-trigger, indented, without border or shadow (`data-inline`), its list a `role="group"` labelled by the sub-trigger inside the parent menu, so it never covers the row that opened it; the keyboard is unchanged.
- Props: _none_.
- Events: _none_.
- Slots: `default`: one or more `<DropdownMenu.Group>` (groups render into this panel exactly as they do at the top level), which may hold further `<DropdownMenu.Sub>`.

## DropdownMenu.SubTrigger

Import: `import DropdownMenuSubTrigger from '@aziontech/ui/dropdown-menu-sub-trigger'`

the row that opens the sub-menu. Same 32 px row as an option, with a trailing chevron (`az az-chevron-right`, mirrored under rtl). `role="menuitem"`, `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` pointing at the sub-panel; keeps the hover background while its sub-menu is open (`data-state="open"`). Opens on pointer enter, click, `Enter`, `Space` and `ArrowRight` (`ArrowLeft` under rtl); the keyboard paths move focus to the first sub-menu item.
- Props: `label: string` default `''`: plain-text label; falls back to the default slot. `disabled: boolean` default `false`: the row cannot open its sub-menu and applies disabled tokens.
- Events: _none_.
- Slots: `default` (rich label), `leading` (icon before the label).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Plain-text label; falls back to the default slot when omitted. |
| `disabled` | `boolean` | `false` | Prevents the row from opening its sub-menu and applies disabled tokens. |
