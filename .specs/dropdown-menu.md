---
name: dropdown-menu
category: navigation
structure: composition
status: implemented
spec_version: 19
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3775-16746&m=dev
  node_id: 3775:16746
checksum: 00d78d9c925b116031ee2c69bf54ef559d8cb592d9a39b499ad27a1aba294eb8
created: 2026-06-26
last_updated: 2026-12-24
---

# DropdownMenu — Component Spec

## Purpose

Overlay menu that opens from a consumer-supplied trigger and renders a list of selectable options grouped into named sections. The root `DropdownMenu` owns open/closed state, positioning, focus return and keyboard navigation; `DropdownMenu.Trigger` wires `aria-haspopup`/`aria-expanded`/`aria-controls` onto whatever element the consumer passes through its slot; `DropdownMenu.Group` groups options under an optional label; `DropdownMenu.Item` (the shadcn / Radix name) is the selectable row with leading/trailing/command affordances, and with `type="checkbox"`, `type="switch"` or `type="radio"` it becomes a checkable item (`menuitemcheckbox` / `menuitemradio`). `DropdownMenu.Sub`, `DropdownMenu.SubTrigger` and `DropdownMenu.SubContent` nest a sub-menu that opens on hover or with `ArrowRight` and nests to any depth. Replaces and removes the legacy monolithic input `dropdown` and the previous `dropdown-menu` composition: there is one `DropdownMenu` in the project, in `navigation/`.

**Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## When to use

- Use DropdownMenu for a list of actions opened from a button (row actions, kebab, More); for the same actions on right-click or long-press use ContextMenu, and for a searchable palette use Command.
- A menu of actions opened from a button: row actions, an account menu, an overflow ("more") menu.
- Options grouped under section labels, optionally with keyboard-shortcut hints.

## When NOT to use

- Choosing a value that a form submits: use `select` (inside a `field` for a label).
- A primary action joined to a menu of alternatives: use `split-button`.
- A searchable palette of commands: use `command`.
- Free-form or interactive content such as forms or filters: use `popover`.
- Vertical application navigation: use `sidebar-menu`.

## Related

- `split-button`: composes `DropdownMenu` for its chevron menu.
- `select`: form control with a field trigger and a bound value.
- `popover`: same trigger and anchoring model, with free-form content instead of option rows.
- `command`: modal ⌘K palette with search and filtering.

## Best practices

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

## Sub-components

The root `DropdownMenu` renders an `inline-flex` box aligned to the middle of the line, so it is exactly as tall as its trigger: in a centred row (a header, a toolbar) the trigger lines up with its neighbours, with no baseline gap below it.

- `parts/dropdown-menu-panel.vue` (private, shared with `context-menu`): the floating panel: the optional header, the `role="menu"` body (with `aria-busy` while the list loads), the list state (a `ListState` of size `small`, outside the `role="menu"` element because its buttons are not menu items) and the optional footer.
- `dropdown-menu-trigger/dropdown-menu-trigger.vue`: as-child trigger. Reads `inject` for `isOpen`, `triggerId`, `panelId`, `setOpen`. Renders a non-interactive inline wrapper (no `role`, no `tabindex`) that carries `data-testid`, `data-state` and `data-disabled` and listens for the bubbling `click` / `keydown`. It gives `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, `aria-disabled` (when the root is disabled) and the trigger `id` (unless the control already has one) to the slotted control, which also becomes the positioning anchor and the focus-return target. When the first node in the slot is an Azion UI `Button` / `IconButton` or a native control (`button`, `a[href]`, form controls, `[role=button]`, `[tabindex]` ≥ 0), or one of those as the first node inside a `Tooltip` (the trigger looks through the `Tooltip` to its slotted control), the ARIA and `id` are merged into that control at render, so server-rendered HTML already carries them on the control; for anything else (a control nested in another component) the trigger forwards them onto the first focusable element in its slot after mount and on every update. So an `IconButton`, a `Button`, or either wrapped in a `Tooltip` is the one tab stop and the one ARIA owner: no nested interactive control. When the slot holds no focusable element (plain text, an icon, an `Avatar`, or a `Badge` / `Tag` / `SeverityTag` without slot content), the wrapper itself becomes the control: `role="button"`, `tabindex="0"` (`-1` when disabled); for these and for native elements this is in the server HTML too.
  - Props: _none_.
  - Events: _none_ (the root handles `update:open`).
  - Slots: `default` with scope `{ isOpen: boolean }`, the consumer's trigger element. The trigger forwards aria + click; the consumer must not bind those props itself.
- `dropdown-menu-group/dropdown-menu-group.vue`: labeled section. Renders a `label` row (`text-label-sm` in `--text-muted`, sentence case) above its default slot and a top divider when it is not the first group inside the panel. The divider runs edge-to-edge across the panel's inner width (the panel carries only vertical padding, and the horizontal inset the option rows need lives on the group's own content wrapper) so the hairline reads like the panel's own border rather than a floated rule. It carries `--spacing-sm` above and `--spacing-xs` below.
  - Props: `label: string` default `''`: section label rendered above the options. Omit for an unlabeled group.
  - Events: _none_.
  - Slots: `default`: one or more `<DropdownMenu.Item>`; `header`: inline region rendered between the group label and the options (e.g. a per-section search or description); `footer`: inline region rendered after the options (e.g. a "see all" link).
- `dropdown-menu-item/dropdown-menu-item.vue`: selectable row, attached as `DropdownMenu.Item`. Renders the leading slot, the label, the trailing slot, an optional `command` hint and, when `selected`, a trailing check (default type) or the checked state of its indicator or switch (checkable types). Calls injected `selectOption(value, event)` on click / `Enter` / `Space`. Every row is `tabindex="-1"`; the root moves focus with the arrows and typeahead. Outside a group the row teleports itself into the panel body (`data-ungrouped`, with the group's horizontal inset). With a `description` the row grows to two lines: the label (two lines) over the description (`text-body-xs`, `--text-muted`, two lines), the leading slot aligned to the top.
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
- `dropdown-menu-sub/dropdown-menu-sub.vue`: sub-menu scope. Owns the open state of one nested menu and shares it with its `SubTrigger` and `SubContent`. Renders a `display: contents` wrapper carrying `data-testid` (`<root>__sub`) and `data-state`. Only one sub-menu per menu level is open at a time: hovering or focusing a sibling item closes it after a 150 ms grace period, so a pointer moving diagonally toward the sub-panel does not close it; entering the sub-panel cancels the close. Closing the root closes every sub-menu.
  - Props: `defaultOpen: boolean` default `false`: opens the sub-menu when the parent panel opens (for documentation and screenshots); the user can still close it.
  - Events: _none_ (activation inside bubbles to the root `select`).
  - Slots: `default`: one `<DropdownMenu.SubTrigger>` followed by one `<DropdownMenu.SubContent>`.
- `dropdown-menu-sub-trigger/dropdown-menu-sub-trigger.vue`: the row that opens the sub-menu. Same 32 px row as an option, with a trailing chevron (`az az-chevron-right`, mirrored under rtl). `role="menuitem"`, `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` pointing at the sub-panel; keeps the hover background while its sub-menu is open (`data-state="open"`). Opens on pointer enter, click, `Enter`, `Space` and `ArrowRight` (`ArrowLeft` under rtl); the keyboard paths move focus to the first sub-menu item.
  - Props: `label: string` default `''`: plain-text label; falls back to the default slot. `disabled: boolean` default `false`: the row cannot open its sub-menu and applies disabled tokens.
  - Events: _none_.
  - Slots: `default` (rich label), `leading` (icon before the label).
- `dropdown-menu-sub-content/dropdown-menu-sub-content.vue`: the nested panel. Teleported to `body` and positioned by the shared `useAnchoredPopover` (top layer and CSS anchor positioning where supported, `usePlacement` otherwise) against the sub-trigger at `side="end"` + `align="start"` (the right side in ltr, the left side under rtl), flipping to the other side when it does not fit, and placed again whenever the panel that holds its sub-trigger moves or ends its open motion (a `default-open` sub-menu opens beside the trigger's final box, never the scaled one, and follows a `ContextMenu` to the pointer); the same surface, border, shadow and motion as the top-level panel, `role="menu"` labelled by the sub-trigger. It is its own menu level: `Down` / `Up` / `Home` / `End` move inside it, `ArrowLeft` (`ArrowRight` under rtl) and `Esc` close it and return focus to the sub-trigger, `Tab` closes the whole menu. Clicks inside it never dismiss the menu. When neither side of the parent has room for it (a phone), it is not teleported: it opens inline under its sub-trigger, indented, without border or shadow (`data-inline`), its list a `role="group"` labelled by the sub-trigger inside the parent menu, so it never covers the row that opened it; the keyboard is unchanged.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: one or more `<DropdownMenu.Group>` (groups render into this panel exactly as they do at the top level), which may hold further `<DropdownMenu.Sub>`.

## Props

| Prop               | Type                                                                   | Default    | Required | JSDoc                                                                                                                             |
| ------------------ | ---------------------------------------------------------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `side`             | `DropdownMenuSide \| 'auto'` (`'top' \| 'bottom' \| 'start' \| 'end'`) | `'bottom'` | false    | Side of the trigger the panel opens on, flipped when it does not fit; `'auto'` opens below, or above when there is no room below. |
| `align`            | `DropdownMenuAlign` (`'start' \| 'center' \| 'end'`)                   | `'start'`  | false    | Alignment along the trigger edge.                                                                                                 |
| `sideOffset`       | `number`                                                               | `4`        | false    | Pixel gap between the trigger and the panel.                                                                                      |
| `disabled`         | `boolean`                                                              | `false`    | false    | Prevents the trigger from opening the panel and applies disabled tokens.                                                          |
| `defaultOpen`      | `boolean`                                                              | `false`    | false    | Initial open state when uncontrolled (`v-model:open` unbound).                                                                    |
| `items`            | `DropdownMenuItemData[]`                                               | `[]`       | false    | Menu actions rendered as items after any slotted parts; entries sharing a `group` sit under one labelled group.                   |
| `loading`          | `boolean`                                                              | `false`    | false    | The actions are loading: the panel shows the loading row and the menu is busy.                                                    |
| `error`            | `string`                                                               | `''`       | false    | Message of a failed load; non-empty shows it with a Try again button that emits `retry`.                                          |
| `moreRows`         | `boolean`                                                              | `false`    | false    | More actions exist after the last one: a Load more button emits `load-more`.                                                      |
| `loadingMore`      | `boolean`                                                              | `false`    | false    | The next actions are loading: a loading-more row replaces the Load more button.                                                   |
| `moreCount`        | `number`                                                               | `0`        | false    | Actions the next load brings. Above zero Load more reads Load N more.                                                             |
| `emptyTitle`       | `string`                                                               | `''`       | false    | Text shown when the menu has no items; empty uses the locale catalog.                                                             |
| `emptyDescription` | `string`                                                               | `''`       | false    | Supporting line under the empty title.                                                                                            |
| `noMatch`          | `string`                                                               | `''`       | false    | Text shown when a search narrows the items to none; set it only while a search is active.                                         |

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                                                                                                                                                                                                         |
| -------------- | --------- | ----------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`, the only declaration of `open`, so `@update:open` is typed `(value: boolean) => void` and fires once per open/closed transition (trigger, option activation, `Esc`, outside click). While unbound the menu is uncontrolled and starts at `defaultOpen`. |

## Events

| Event       | Payload                                                              | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `select`    | `(event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue)` | Fires when an enabled option is activated (click, `Enter`/`Space`, or a `command` shortcut). `event` is the activation event; `value` is the activated option's identifier. The panel closes automatically and focus returns to the trigger when activated from inside the open panel, except for `type="checkbox"` / `type="switch"` / `type="radio"` options, which keep it open. Options inside a sub-menu emit on the same root event. |
| `retry`     | `(event: MouseEvent)`                                                | Fired by Try again in the failed state; load the actions again.                                                                                                                                                                                                                                                                                                                                                                            |
| `load-more` | `(event: MouseEvent)`                                                | Fired by Load more while `moreRows` and not `loadingMore`; append the next actions to `items`.                                                                                                                                                                                                                                                                                                                                             |

**`DropdownMenuItemData`** (one entry of `items`): `value: DropdownMenuItemValue` (required), `label: string` (required), `icon?: string` (icon class drawn in the `leading` slot, such as `az az-copy`), `description?: string`, `href?: string`, `target?: DropdownMenuItemTarget`, `command?: string`, `severity?: DropdownMenuItemSeverity`, `disabled?: boolean`, `disabledReason?: string`, `group?: string` (label of the group the entry sits under; entries without one render as ungrouped items where they stand, and a group renders where its first entry stands). Each field maps to the `DropdownMenu.Item` prop of the same name.

**Types.** `@aziontech/ui/dropdown-menu` (and `-root`) export `DropdownMenuItemData` (one entry of `items`), `DropdownMenuItemValue` (`string | number`, the `select` payload and `DropdownMenu.Item`'s `value`), `DropdownMenuSide` and `DropdownMenuAlign` (the `side` and `align` props), so a `select` handler is typed without a local alias.

## Slots

| Slot      | Scope | Notes                                                                                                          |
| --------- | ----- | -------------------------------------------------------------------------------------------------------------- |
| `default` | —     | Place `<DropdownMenu.Trigger>` followed by one or more `<DropdownMenu.Group>`; with `items`, only the trigger. |
| `header`  | —     | Sticky region rendered above the scrollable group list (e.g. search input).                                    |
| `footer`  | —     | Sticky region rendered below the scrollable group list (e.g. footer action).                                   |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`, `selected`
- `data-state` values (root + trigger): `open` | `closed`
- `data-disabled` mirrors the `disabled` prop on root, trigger, and option
- `data-selected` on option mirrors the `selected` prop
- `data-type` on option mirrors the `type` prop (`default` | `checkbox` | `switch` | `radio`)
- `data-checked` and `data-disabled` on a switch item's `__switch` drawing mirror `selected` and `disabled`; a disabled switch item keeps its on/off reading (track `--accent-mask` when on, `--bg-disabled` when off)
- `data-description` on option when `description` is set (the row grows to fit two lines)
- `data-severity` on option mirrors the `severity` prop (`neutral` | `danger`)
- `data-state` on sub, sub-trigger and sub-panel: `open` | `closed`; `data-disabled` on sub-trigger mirrors its `disabled` prop
- `data-side` / `data-align` on the sub-panel mirror its resolved side and alignment (`end` or `start`, after flipping)
- `data-side` / `data-align` on the root mirror the `side` / `align` props (`'auto'` stays as `'auto'`)
- `data-side` / `data-align` on the panel mirror the resolved side and alignment after flipping
- `start` and `end` follow the text direction: under `dir="rtl"`, `align="start"` lines the panel up with the trigger's right edge and `side="end"` opens on the left
- Anchor: when an element marked `data-slot="dropdown-menu-anchor"` inside the root wraps the trigger, the panel is positioned against that element instead of the trigger (the nearest one to the trigger), so a menu opened by one segment of a compound control lines up with the whole control (`SplitButton`). Focus still returns to the trigger
- Extension points: every part's root carries `data-slot` with its own name (`dropdown-menu`, `dropdown-menu-trigger`, `dropdown-menu-group`, `dropdown-menu-item`, `dropdown-menu-sub`, `dropdown-menu-sub-trigger`, `dropdown-menu-sub-content`); the compound exports `useDropdownMenuContext` and the `DropdownMenuContext` type for a custom part.
- List state (`contributing/docs/CODE_QUALITY.md` § 3.7): inside the open panel, after the `role="menu"` element, a `ListState` of size `small` shows, in this order, the loading row (`loading`), the failed row with Try again (`error`, emits `retry`), the empty row (`emptyTitle`, `emptyDescription`) or the no-match row (`noMatch`) when the menu has no items, and the Load more button or the loading-more row after the items (`moreRows`, `loadingMore`, emits `load-more`; `Load N more` with `moreCount`). The load-more row drops its inline padding and cancels the panel's bottom padding, so its divider runs from one panel edge to the other and the full-width button sits `--spacing-2xs` below the divider and `--spacing-2xs` above the panel edge (or the footer). The row count is the number of top-level items mounted (from `items` or slotted, counted through `useItemRegistry`; items of a sub-menu do not count). The menu has no typed search of its own, so the list reads as filtered (no-match instead of empty, result counts announced) while `noMatch` is non-empty. `aria-busy="true"` is on the `role="menu"` element while `loading` or `loadingMore`. The state is announced through the page's one live region (`useAnnouncer`); the panel has no `aria-live` of its own.
- Disabled with a reason: `data-disabled-reason` on an item whose `disabled` and `disabledReason` are both set.
- Shortcuts off: under a `ConfigProvider` with `keyboardShortcuts` set to `false`, an option's `command` registers nothing and its key hint is not drawn; the `trailing` slot shows instead when the option has one.

## Motion & Animations

| Trigger                        | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations)     | Reduced-motion fallback                |
| ------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------- |
| panel open                     | `animate-popup-scale-in` (origin from `--popup-origin`)           | semantic (`moderate-01` · `productive-entrance`)           | `motion-reduce:animate-none` (instant) |
| panel close                    | `animate-popup-scale-out`                                         | semantic (`fast-02` · `productive-exit`)                   | `motion-reduce:animate-none` (instant) |
| option hover / selected change | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                                   | `motion-reduce:transition-none`        |
| switch item on / off           | thumb `transition-transform duration-moderate-01`                 | inline (a lighter `Switch`: no ease, instant track colour) | `motion-reduce:transition-none`        |

## Tokens

| Region                          | Token (TOKENS.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| panel surface                   | `var(--bg-surface)`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| panel border                    | `var(--border-default)`                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| panel shape                     | `var(--shape-card)`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| panel shadow                    | `var(--shadow-sm)`                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| panel typography (group label)  | `.text-label-sm` + `text-(--text-muted)`                                                                                                                                                                                                                                                                                                                                                                                                                          |
| panel typography (option label) | `.text-label-sm` + `text-(--text-default)`                                                                                                                                                                                                                                                                                                                                                                                                                        |
| option shape                    | `var(--shape-button)`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| option spacing.x                | `var(--spacing-sm)`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| option spacing.y                | `var(--spacing-2xs)`                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| option gap                      | `var(--spacing-xs)`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| option hover surface            | `var(--bg-hover)`                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| option selected surface         | `var(--bg-selected)`                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| row fill inset (2px gap)        | `border-y border-transparent bg-clip-padding`                                                                                                                                                                                                                                                                                                                                                                                                                     |
| option disabled text            | `var(--text-disabled)`                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| option command text             | `text-(--text-muted)`, hidden on a coarse pointer                                                                                                                                                                                                                                                                                                                                                                                                                 |
| option description              | `.text-body-xs` + `text-(--text-muted)`, two lines; row padding.y `var(--spacing-xs)`                                                                                                                                                                                                                                                                                                                                                                             |
| option external glyph           | `az az-external-link` + `text-(--text-muted)`                                                                                                                                                                                                                                                                                                                                                                                                                     |
| checkable indicator             | `az az-check` / a `size-1.5` `rounded-full` `bg-current` dot in `text-(--text-default)`, in a `size-4` column                                                                                                                                                                                                                                                                                                                                                     |
| switch item                     | the `Switch` shape: track `h-5 w-9` `rounded-(--shape-control)` `border-(--border-mark)`, on `border-transparent` `bg-(--accent)` (`Highlight` in forced colours); thumb `size-4` `rounded-(--radius)` `bg-(--text-muted)`, on `bg-(--accent-foreground)`; a disabled row keeps the `Switch` locked pairs: track `bg-(--bg-disabled)` off and `bg-(--accent-mask)` on, thumb `bg-(--text-disabled)` off and `bg-(--text-muted)` on (`GrayText` in forced colours) |
| sub-trigger chevron             | `az az-chevron-right` + `text-(--text-muted)`, `rtl:-scale-x-100`                                                                                                                                                                                                                                                                                                                                                                                                 |
| sub-trigger open surface        | `var(--bg-hover)`                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| group divider                   | `border-t border-(--border-default)`, full-bleed (no horizontal padding on the panel or the group root)                                                                                                                                                                                                                                                                                                                                                           |
| group divider spacing.above     | `var(--spacing-sm)`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| group divider spacing.below     | `var(--spacing-xs)`                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| group content inset.x           | `var(--spacing-2xs)`                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| panel spacing.y                 | `var(--spacing-xs)` — the vertical seam is one step up from the row inset so the first/last row does not crowd the panel border                                                                                                                                                                                                                                                                                                                                   |
| focus ring                      | `var(--ring-color)`, 2px, inset in the row                                                                                                                                                                                                                                                                                                                                                                                                                        |
| popup origin                    | `var(--popup-origin)`                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Theme gaps

| Figma variable                  | Temporary primitive | Follow-up                                                           |
| ------------------------------- | ------------------- | ------------------------------------------------------------------- |
| `--bg-surface-raised` (#141414) | `var(--bg-surface)` | `TODO: tokenizar bg-surface-raised como camada acima de bg-surface` |
| `--radius-md` (6px)             | `var(--shape-card)` | `TODO: confirmar se panel deve usar 6px (md) ou herdar shape-card`  |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-ring-inset` on every item; the trigger is the host control and keeps its own focus ring.
- Keyboard map:
  - On the trigger: `Enter` / `Space` opens the panel and focuses the first enabled option; `Down` opens and focuses the first option; `Up` opens and focuses the last option.
  - On a sub-trigger: `ArrowRight` (`ArrowLeft` under rtl), `Enter` or `Space` opens the sub-menu and focuses its first enabled item.
  - Inside a sub-menu: `Down` / `Up` / `Home` / `End` move within it; `ArrowLeft` (`ArrowRight` under rtl) or `Esc` closes it and returns focus to its sub-trigger; `Enter` / `Space` activate; a printable character moves to the matching item (the same typeahead as the panel); `Tab` closes the whole menu and moves on to the control after the trigger (`Shift+Tab` leaves focus on the trigger). Every move scrolls the item it lands on into view. Tests: `dropdown-menu.test.ts` › sub-menus.
  - Inside the panel: `Down` / `Up` move between enabled options (wrap-around); `Home` / `End` jump to first/last enabled option; a printable character moves to the next enabled option whose label starts with it (typeahead: characters typed within 500 ms accumulate, a repeated character cycles); `Enter` / `Space` activate the focused option; `Esc` closes the panel and returns focus to the trigger; `Tab` closes the panel and lets focus proceed to the next focusable element after the trigger; `Shift+Tab` closes it and returns focus to the trigger. Tests: `dropdown-menu.test.ts` › keyboard map (spec).
  - Header and footer regions (owner decision OD-1129-1): when the `header` slot holds a focusable control, the panel opens with focus on it instead of the first option (on a touch screen a text field there is skipped, since it would open the on-screen keyboard over the menu, A9-TCH-1). When the header, the list state or the `footer` holds focusable controls, `Tab` / `Shift+Tab` move between them and the list in panel order (header controls, the list, the list state's buttons, footer controls) and keep the panel open; entering the list focuses the active option, else the one last focused, else the first. `Tab` past the last region closes the panel and moves on past the trigger, `Shift+Tab` before the first closes it and returns focus to the trigger. In a text field of a region (a search input), `Down` / `Up` move the active option without moving focus: the option gets `data-highlighted` (the hover background) and the field's `aria-activedescendant` points at its `id`, like `Command`; `Enter` activates the active option; printable characters type into the field (no typeahead) and `Home` / `End` keep the caret. From a button in a region the arrows move focus into the list. `Esc` closes from any region and returns focus to the trigger. Tests: `dropdown-menu.test.ts` › header and footer regions (OD-1129-1).
  - Nested overlays: the open panel joins the shared overlay layer stack (`useOverlayLayer`), so inside a `Popover`, `Dialog` or `Drawer` activating an option or pressing `Esc` closes only the menu; a pointer-down inside a higher layer (a `Select` list opened from the header slot) does not close the menu.
- ARIA: the slotted control (or the wrapper, when the slot has none) exposes `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, with a single tab stop; the panel's `aria-labelledby` follows the control's `id`; the `role="menu"` element wraps only the groups and options, and the optional header and footer slots (search fields, footers with buttons) sit beside it inside the floating panel, because a `menu` may own only menu items, groups and separators (`aria-required-children`); each group uses `role="group"` + `aria-labelledby` pointing at its label id (when `label` is set); each option uses `role="menuitem"`, `aria-disabled` mirrors `disabled`; a selected option is `role="menuitemradio"` with `aria-checked="true"` and a visible check mark; `type="checkbox"` / `type="switch"` / `type="radio"` options are `menuitemcheckbox` / `menuitemcheckbox` / `menuitemradio` with `aria-checked` mirroring `selected` (the switch drawing is `aria-hidden`, never a second control); a sub-trigger is a `menuitem` with `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`, and its sub-panel is a `role="menu"` labelled by it. The check and chevron glyphs are `aria-hidden`. Options are `tabindex="-1"` (roving focus through the arrows), so `Tab` leaves the menu, or moves to the header, list-state and footer controls when the panel has them; every option carries an `id` so a header search field can point `aria-activedescendant` at the active one. While closed, a menu attaches no `document` listener; the outside-`mousedown` listener lives only while the panel is open.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including the disabled state (validated via `--text-disabled` token).
- `motion-reduce:animate-none` on `animate-popup-scale-*`; `motion-reduce:transition-none` on `transition-colors` for hover/selected states.
- Teleported panel: the `role="menu"` panel binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`), so it lays out and is announced in the provider's direction and language although it renders under `body`.
- Touch target: the trigger is the host control and keeps its own target; option and sub-menu rows are 32 px tall on a fine pointer and 44 px (`--height-touch`) on a coarse pointer, full-row click targets whose fills stay inset 1 px so two filled rows never touch.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): renders a plain item.
- A `target="_blank"` link is announced with the `common.newTab` hint; the glyph is `aria-hidden`.
- Disabled items: `aria-disabled="true"` (never native `disabled`); per the WAI-ARIA menu pattern a disabled item stays focusable, and one with a `disabledReason` is described by the reason (`aria-describedby` to a visually hidden span, plus `title`).
- List state: the `ListState` row and its Try again / Load more buttons sit outside the `role="menu"` element, inside the panel; `aria-busy` marks the menu while it loads.
- WAI-ARIA patterns: `menu-button`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

Labels come from the consumer (`label` props, `items` and slots); the one built-in string of its own is `common.newTab` (`(opens in a new tab)`), read after the label of a `target="_blank"` link. The list state texts default to the `listState` catalog of `ListState` (`listState.loading`, `listState.emptyTitle`, `listState.noMatch`, `listState.retry`, `listState.loadMore`, `listState.loadingMore`, `listState.count`); `emptyTitle` and `noMatch` override theirs.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only (`text-start`, `ps-`/`pe-`, `gap`); the panel and every sub-panel bind `dir` / `lang` from `ConfigProvider`, so they lay out in the provider's direction under `body`.
- Icons: the sub-trigger chevron mirrors (`rtl:-scale-x-100`); the check and radio dot do not. A switch item's thumb moves to the inline end when on (`rtl:` translates it the other way).
- Keyboard: under rtl `ArrowLeft` opens a sub-menu and `ArrowRight` closes it; the sub-panel opens on the inline end (the left) and flips to the right when it does not fit. `Up` / `Down` are unchanged.
- User data: none (labels are consumer text).

## Responsive

- Container queries: none; panels are sized between `--container-3xs` and `--container-2xs`, and a sub-panel never wider than the viewport less `--spacing-xs` on each side (its minimum fits a 320px screen).
- Narrow (≤ 640 px or a narrow container): the placement keeps every panel inside the viewport. A sub-panel tries the trailing side, then the leading side; when neither has room (a phone) it opens below its row (above when below has no room), starting at the row's leading edge and shifted back inside the screen, so it never leaves the viewport and the rows above its trigger stay visible; labels truncate.
- Touch: rows are 44 px on a coarse pointer (32 px on a fine one); a sub-menu opens on tap (click) as well as hover, so nothing is hover-only.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: `./dropdown-menu-root` and the item parts keep their entries in `.size-limit.json`; the sub-menu parts add `./dropdown-menu-sub`, `./dropdown-menu-sub-trigger` and `./dropdown-menu-sub-content`. The shared menu behaviour lives in the internal `use-menu-root` composable, also used by `context-menu`.
- Runtime budget: none beyond the existing menu; a sub-panel renders only while open.
- Heavy parts: none.

## Examples

- Default: one trigger, one group, six options, no leading/trailing affordances.
- Groups: composite story rendering two `<DropdownMenu.Group>` with labels and a divider between them; required because grouping is the central anatomy of this component and is not covered by `Default`.
- Selected, Disabled: one example per option state (`selected` on the current sort, `disabled` on an action that cannot run); hover and focus-visible show on any option. Required because the option states are the component's visual identity.
- Placements: composite story rendering the four corners (`bottom` / `top` × `start` / `end`) side-by-side. Required because `side` × `align` is a multi-value prop axis with no other coverage; consumers need to see how each anchors against its trigger.
- AutoPlacement: composite story demonstrating `side="auto"`: four triggers anchored near each viewport corner so the resolver opens the panel toward the side with the most available space. Required because `'auto'` is the only `side` value not covered by `Placements` and is the recommended default for consumer-positioned triggers.
- WithIcon, WithCommand, WithTrailingTag: one example per option affordance: the `leading` slot, the `command` prop and the `trailing` slot. Required because these affordances are public Option API surface the other examples do not exercise, and `command` and `trailing` are mutually exclusive.
- WithLinks: a panel, opened by the reader, of link options with a `leading` icon and a `description` line, one with `target="_blank"`. Required because `href`, `target` and `description` are public Option API with no other coverage.
- WithHeaderAndFooter: a single panel, opened by the reader, showing the root `header` and `footer` named slots in use (e.g. a search input on top, a footer action on bottom). Required because both slots are public root API documented in the Slots table and have no other coverage.
- GroupsWithHeaderAndFooter: a panel, opened by the reader, with two `<DropdownMenu.Group>` each using its own `header` (per-section caption) and `footer` (per-section action) slots. Required because the group-level `header`/`footer` are public API on `DropdownMenu.Group` and behave differently from the root slots (inline, per-section: not sticky).
- SubMenus: a panel, opened by the reader, with a `DropdownMenu.Sub` that opens with it by `defaultOpen`, one nested level holding a second sub-menu. Required because the sub-menu parts are public API with no other coverage.
- Checkbox, Switch, Radio: one example per checkable `type` of `DropdownMenu.Item`, each a panel opened by the reader and wired to local state. Required because `type` is a public Option axis with no other coverage.
- WithItems: the same account menu as Default built from the `items` prop, with a `group`, an `icon`, a `command` and a disabled entry with a `disabledReason`. Required because `items`, `DropdownMenuItemData` and `disabledReason` are public API with no other coverage.
- Loading, Error, Empty, LoadMore: one example per list state of a workspace switcher: `loading`, `error` with Try again (`retry`), `empty-title`, and `more-rows` with Load more (`load-more`). Required because the list state props and the `retry` / `load-more` events are public API with no other coverage.
- CustomTriggers: composite story showing the abstract `<DropdownMenu.Trigger>` wrapping different elements (Button, IconButton, plain text). Required because the spec mandates the trigger is abstract and the consumer chooses the inner element; the existing stories only show a `Button`.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export and the root `package.json` main/module point at `index.ts`, `types` at `index.d.ts`. Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
