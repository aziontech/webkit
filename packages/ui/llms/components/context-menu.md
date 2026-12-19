---
title: "Context Menu"
description: "Menu of actions that opens at the pointer when the user right-clicks an area, presses `Shift+F10` or the context-menu key inside it, or long-presses it on touch."
import: "@aziontech/ui/context-menu"
structure: composition
stability: ga
url: https://design.azion.run/components/context-menu
md_url: https://design.azion.run/components/context-menu.md
json_url: https://design.azion.run/components/context-menu.json
---

# Context Menu

> Menu of actions that opens at the pointer when the user right-clicks an area, presses `Shift+F10` or the context-menu key inside it, or long-presses it on touch. It is the right-click twin of `DropdownMenu`: the root `ContextMenu` owns open state, the pointer anchor, positioning and focus return through the same internal menu core, `ContextMenu.Trigger` marks the area that listens, and the item parts are DropdownMenu's own (`Group`, `Item` with its checkbox and radio variants, `Sub`, `SubTrigger`, `SubContent`), attached to the compound so the two menus look and behave the same.

- Import (dot notation): `import ContextMenu from '@aziontech/ui/context-menu'`
- Root only (tree-shakeable): `import ContextMenuRoot from '@aziontech/ui/context-menu-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [context-menu.json](context-menu.json)

**Positioning.** The panel is placed by the shared `useAnchoredPopover`: in a browser with the Popover API and CSS anchor positioning it is shown in the top layer (`popover="manual"`, so no `z-index` is needed) and placed by CSS (`position-anchor`, `position-area`, `position-try-fallbacks`), with the script placement of `usePlacement` as the fallback.

## Usage

```vue
<script setup>
  import ContextMenu from '@aziontech/ui/context-menu'

  const onSelect = (event, value) => {
    console.log(value)
  }
</script>

<template>
  <ContextMenu
    aria-label="File actions"
    @select="onSelect"
  >
    <ContextMenu.Trigger>
      <FileGrid />
    </ContextMenu.Trigger>

    <ContextMenu.Group>
      <ContextMenu.Item
        value="open"
        label="Open"
      />
      <ContextMenu.Item
        value="rename"
        label="Rename"
        command="F2"
      />
      <ContextMenu.Sub>
        <ContextMenu.SubTrigger label="Move to" />
        <ContextMenu.SubContent>
          <ContextMenu.Group>
            <ContextMenu.Item
              value="production"
              label="production"
            />
          </ContextMenu.Group>
        </ContextMenu.SubContent>
      </ContextMenu.Sub>
    </ContextMenu.Group>

    <ContextMenu.Group>
      <ContextMenu.Item
        value="delete"
        label="Delete"
      />
    </ContextMenu.Group>
  </ContextMenu>
</template>
```

Tree-shaking alternative: the root and trigger as standalone imports, with the item parts from `dropdown-menu`:

```vue
<script setup>
  import ContextMenu from '@aziontech/ui/context-menu-root'
  import ContextMenuTrigger from '@aziontech/ui/context-menu-trigger'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
</script>
```

## When to use

- Use ContextMenu for the same actions as a DropdownMenu, opened by right-click or long-press on an item; opened from a button use DropdownMenu.
- Secondary actions on an object the user is pointing at: a table row, a file in a browser, a tree node, a canvas.
- Power-user shortcuts that also exist elsewhere in the interface.

## When not to use

- The only way to reach an action. Right-click is invisible; every action in a context menu must also be reachable from a visible control (a row-actions `DropdownMenu`, a toolbar button).
- A menu opened from a button: use `dropdown-menu`.
- A searchable palette of commands: use `command`.
- Free-form content such as forms: use `popover`.

## Do

- Wrap the object, not the page: one `ContextMenu.Trigger` around the table body, the file grid or the tree, and read which row was targeted from your own state (for example the row the `contextmenu` came from, captured with a native `@contextmenu` on the row).
- Mirror the visible row-actions menu; a context menu adds speed, never exclusive actions.
- Keep it short (under about ten items), group with `ContextMenu.Group`, and put destructive actions in their own last group.
- Give the panel a name with `aria-label` when the target is not obvious from focus (for example `aria-label="Actions for production"`).
- `disabled` gives the area back to the browser's native menu.

## Related

- [dropdown-menu](dropdown-menu.md): same panel, items and keyboard model, opened from a trigger button; `ContextMenu` reuses its item parts.
- [popover](popover.md): free-form floating content on the same `useAnchoredPopover` positioning.
- [table](table.md): row actions usually pair a visible `DropdownMenu` with a `ContextMenu` around the rows.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Leaves the area to the browser's native context menu and never opens the panel. |
| `ariaLabel` | `string` | `''` | Accessible name of the menu panel; when empty the panel has no name of its own. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue)` | Fires when an enabled option is activated, at any sub-menu depth. The panel closes and focus returns to the element that was focused in the area, except for checkbox and radio options. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Place `<ContextMenu.Trigger>` (the area) followed by one or more `<ContextMenu.Group>`. |

- Item parts, shared with `DropdownMenu` and attached to the compound under the same names: `ContextMenu.Group` (`dropdown-menu-group`), `ContextMenu.Item` (`dropdown-menu-item`, including `type="checkbox"` / `type="radio"` and `command`), `ContextMenu.Sub`, `ContextMenu.SubTrigger` and `ContextMenu.SubContent` (`dropdown-menu-sub*`). inside a `ContextMenu` they emit through this root's `select`.

The compound `./context-menu` also exports `useContextMenuContext` and the `ContextMenuContext` type, so an app can write its own context-aware part; the composable throws outside `<ContextMenu>`.

### ContextMenu.Trigger

Import: `import ContextMenuTrigger from '@aziontech/ui/context-menu-trigger'`

the area that opens the menu. Renders a block `div` that carries `data-testid` (`context-menu-trigger`), `data-state` and `data-disabled` and receives the consumer's attributes. It is not focusable itself and has no role; the focusable content inside it (rows, buttons, links) keeps its own semantics. It listens for `contextmenu` (opens at the pointer and prevents the native menu), `keydown` `Shift+F10` and the `ContextMenu` key from any focused descendant (opens at the inline-start bottom corner of the focused element), and a 500 ms touch long-press that does not move more than 10 px (opens at the touch point). When the root is disabled it does nothing and the native menu appears.
- Props: _none_.
- Events: _none_ (the root handles `update:open`).
- Slots: `default` with scope `{ isOpen: boolean }`, the area's content.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | Open state via `defineModel('open')`. While unbound the menu is uncontrolled and starts closed. Opened from the model without a pointer position, the panel anchors at the trigger area's inline-start top corner. |

## States

- Visual states of the items: as `dropdown-menu` (`default`, `hover`, `focus-visible`, `selected`, `disabled`, checked).
- `data-state` values (root, trigger, panel): `open` | `closed`.
- `data-disabled` on root and trigger mirrors `disabled`.
- `data-side` / `data-align` on the panel mirror the resolved side (`bottom` | `top`) and alignment (`start`, or `end` once it flips to fit); `start` is the pointer's inline-start, so under `rtl` the panel's right edge sits on the pointer.
- `loading`, `empty`, `error`, `readonly`, `invalid`: not states of this component; it renders the items the consumer passes.

## Accessibility

- Keyboard map:
  - Inside the trigger area: `Shift+F10` or the `ContextMenu` key opens the panel at the focused element and focuses the first enabled item.
  - Inside the panel: `Down` / `Up` move between enabled items (wrap-around); `Home` / `End` jump to the first / last; `Enter` / `Space` activate; `ArrowRight` (`ArrowLeft` under rtl) opens a sub-menu; `Esc` closes and returns focus to the element that was focused in the area; `Tab` closes.
  - Focus on close after a pointer opened the menu: the focusable element at or around the pressed spot inside the area, else the first focusable element in the area, else the element that held focus before the menu opened (never `body`), so a right-click on an area with nothing focusable does not drop focus.
- ARIA: the panel is `role="menu"` named by `aria-label` when set; items are `menuitem` / `menuitemcheckbox` / `menuitemradio` (shared parts). The trigger area keeps no role: it is a region of content, and the context menu is a shortcut layer over controls that are reachable on their own.
- Teleported panel: binds `dir` and `lang` from the nearest `ConfigProvider` (`usePortalLocale`).
- WAI-ARIA patterns: `menu-button`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the sub-trigger chevron mirrors (shared part); no other icon.
- Keyboard: a keyboard-opened panel anchors at the inline-start bottom corner of the focused element (its right edge under rtl) and prefers opening toward the inline end; `ArrowLeft` opens a sub-menu under rtl. Pointer opens anchor at the pointer in both directions.

## Responsive

- Container queries: none; the panel is sized between `--container-3xs` and `--container-2xs`.
- Narrow (≤ 640 px or a narrow container): the placement picks the corner with room and keeps the panel inside the viewport; labels truncate.
- Touch: a 500 ms long-press opens the menu at the touch point, so the right-click has a touch path; rows are 44 px on a coarse pointer.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to give each row of a list its own actions without a visible button. Wrap the list in `ContextMenu.Trigger`, then right-click a row, press `Shift+F10` or the context-menu key on a focused row, or long-press it on touch: the menu opens at the pointer (or under the row) and focus returns to the row on close. Read which row was targeted from a native `@contextmenu` on the row.

File: `examples/context-menu/default.vue`

### States

#### Disabled

Use `disabled` when the area should keep the browser's own menu, for example while it is read only: right-click shows the native context menu and the panel never opens.

File: `examples/context-menu/disabled.vue`

### Compositions

#### With sub menu

Use it for the file actions of a resource. Right-click the area, or press `Shift+F10` on it, to see the anatomy it shares with `DropdownMenu`: groups, a `command` hint, a `Sub` that opens with the panel (`default-open`), `type="checkbox"` items that keep the panel open, and a `severity="danger"` Delete in its own group.

File: `examples/context-menu/with-sub-menu.vue`
