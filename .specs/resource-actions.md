---
name: resource-actions
category: action
structure: monolithic
status: implemented
stability: preview
spec_version: 1
template: 2
checksum: 72a74d151d72a0b39dc5dcb89f7f3b21d616d12cbbf2aa26db736dcc4660d036
created: 2026-12-31
last_updated: 2026-12-31
---

# ResourceActions — Component Spec

## Purpose

The … menu of one resource (a zone, a connector, a deployment, a list), the same in its row and in its page header. It owns the parts every such menu repeats: the outlined ellipsis button and its accessible name, the View in Events link with its wording, icon and place, and the destructive actions in their own last group. Built from `DropdownMenu`, `IconButton` and `Tooltip`.

## When to use

- The actions of one record in a table row or a list row (a resource, a person, a token, a card): pass `name`, so the button reads "Actions for shop.example.com".
- The actions of the resource a page is about, as the last heading action or in its summary card: pass `label` and `size="medium"`.
- A resource whose requests appear in Real-Time Events: pass `events-href` and the menu ends its everyday actions with View in Events.

## When NOT to use

- A page with tabs: pass the actions to the `menu` of `page-tabs`, which draws this menu at the end of the tabs line.
- A menu with checkable items, sub-menus, a search or a label on every group: compose `dropdown-menu`.
- A row whose menu holds content the item data cannot carry (a checkable item, a sub-menu): use `Table.CellActions` of `table`.
- One default action with alternatives: use `split-button`.
- A chart's options or a conversation's actions: compose `dropdown-menu`; they are not resources.

## Related

- `dropdown-menu`: the menu it draws, with the same item data.
- `page-tabs`: draws this menu for a resource with tabs.
- `table`: `Table.CellActions` is the row menu composed by hand, for content the item data cannot carry.
- `confirm-dialog`: what a destructive action opens before anything is removed.

## Best practices

- Pass the actions in the order they read. Mark a destructive one with `severity: 'danger'`; the menu moves it to the last group, so the order of the array does not matter for it.
- Never write View in Events as an item: pass `eventsHref`, already filtered to the resource and to the last 15 minutes. Leave it out when the resource has no events.
- Give every action an icon or none of them.
- Handle every action in `select` by its `value`. View in Events is a link and also emits `select` with `events`.
- Open a `confirm-dialog` from a destructive action; focus returns to the button when the dialog closes.
- Give an unavailable action `disabled` and a `disabledReason` instead of leaving it out.
- Pass a list of lists only when the everyday actions fall in groups a divider should part.

## Usage

```vue
<script setup>
  import ResourceActions from '@aziontech/ui/resource-actions'

  const items = [
    { value: 'edit', label: 'Edit', icon: 'az az-pencil' },
    { value: 'delete', label: 'Delete', icon: 'az az-trash', severity: 'danger' }
  ]
  const onSelect = (event, value) => {
    console.log(value)
  }
</script>

<template>
  <ResourceActions
    name="shop.example.com"
    :items="items"
    events-href="/real-time-events?domain=shop.example.com&period=15m"
    @select="onSelect"
  />
</template>
```

## Props

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| `items` | `DropdownMenuItemData[] \| DropdownMenuItemData[][]` | `[]` | false | The actions, in order, or a list of groups a divider parts; an action with `severity: 'danger'` moves to its own last group. |
| `eventsHref` | `string` | `''` | false | Address of the Events page filtered to the resource; adds View in Events as the last everyday action. Empty leaves it out. |
| `name` | `string` | `''` | false | The resource's name, for the button's accessible name (`Actions for shop.example.com`). |
| `label` | `string` | `''` | false | Accessible name and tooltip of the button, for a menu with no name beside it. Empty uses `name`, or the locale catalog (`Resource actions`). |
| `size` | `'small' \| 'medium'` | `'small'` | false | Height of the button: small in a row, medium beside the actions of a page header. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue)` | An action was picked; `value` is the value of the item, `events` for View in Events. |

## Slots

None. The menu is data, so the order and the look are the same everywhere.

## States

- Visual states: hover, focus-visible and pressed on the button (from `icon-button`), open and closed on the menu (from `dropdown-menu`)
- `data-state` on the root: `open` | `closed` (from `dropdown-menu`)
- empty: with no `items` and no `eventsHref` it renders nothing
- It has no loading or error state: the page draws the menu once the resource is known. A disabled action is an item with `disabled` and `disabledReason`.

## Motion & Animations

_none_: the open and close motion is owned by `dropdown-menu`.

## Tokens

| Region | Token (TOKENS.md) |
| --- | --- |
| button | `var(--height-control-sm)` (`small`) or `var(--height-control-md)` (`medium`), from `IconButton` `variant="outline"` |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `icon-button`.
- Keyboard map: owned by `dropdown-menu`: `Enter`, `Space` and `ArrowDown` open on the first action, `ArrowUp` on the last; the arrows move, `Escape` closes and returns focus to the button.
- ARIA: the button has `aria-haspopup="menu"` and `aria-expanded` and is named by `label`, by "Actions for `name`" or by "Resource actions", so two rows never share a name. Unnamed groups are `role="group"`. View in Events is a link in the menu.
- The tooltip shows only when the name of the button is a `label` or the default; a row already shows its name beside the button.
- Contrast ≥4.5:1, owned by the composed parts.
- Touch target: 44 × 44 px on a coarse pointer, owned by `icon-button`.
- Extension points: the root is the root of `dropdown-menu`, with the `data-testid` fallback `resource-actions`; attributes and `class` reach it. `ResourceActionsProps` is exported.
- WAI-ARIA patterns: `menu-button`.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `resourceActions.label` | Resource actions | `label` |
| `resourceActions.labelFor` | Actions for {name} | `label` |
| `resourceActions.viewInEvents` | View in Events | — |

- Formatting: none.

## Right-to-left

Follows `dropdown-menu`: the panel opens under the button with its end edges aligned in both directions.

## Responsive

Follows `dropdown-menu`.

## Performance

- Bundle budget: the `resource-actions` entry in `.size-limit.json`; it carries `dropdown-menu`, `icon-button` and `tooltip`.
- Runtime budget: none: the items mount when the menu opens.
- Heavy parts: none.

## Examples

- Default: the menu of a row, with View in Events and Delete in its own group.
- Sizes: `small` for a row and `medium` for a page header.
- PageHeader: the last action of a page header, named by `label` with its tooltip.
- DisabledAction: an action that is off and says why.
- DeleteAndWait: Delete opens a ConfirmDialog that waits for the server; justified because the menu and the dialog are used together in almost every list.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
