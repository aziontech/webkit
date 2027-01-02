---
title: "Resource Actions"
description: "The … menu of one resource (a zone, a connector, a deployment, a list), the same in its row and in its page header."
import: "@aziontech/ui/resource-actions"
structure: monolithic
stability: preview
url: https://design.azion.run/components/resource-actions
md_url: https://design.azion.run/components/resource-actions.md
json_url: https://design.azion.run/components/resource-actions.json
---

# Resource Actions

> The … menu of one resource (a zone, a connector, a deployment, a list), the same in its row and in its page header. It owns the parts every such menu repeats: the outlined ellipsis button and its accessible name, the View logs and View metrics links with their wording, icon and place, and the destructive actions in their own last group. Built from `DropdownMenu`, `IconButton` and `Tooltip`.

- Import: `import ResourceActions from '@aziontech/ui/resource-actions'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- API as JSON: [resource-actions.json](resource-actions.json)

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
    logs-href="/real-time-events?domain=shop.example.com&period=15m"
    metrics-href="/real-time-metrics?product=applications&domain=shop.example.com"
    @select="onSelect"
  />
</template>
```

## When to use

- The actions of one record in a table row or a list row (a resource, a person, a token, a card): pass `name`, so the button reads "Actions for shop.example.com".
- The actions of the resource a page is about, as the last heading action or in its summary card: pass `label` and `size="medium"`.
- A resource whose requests appear in Real-Time Events: pass `logs-href` and the menu adds View logs after the everyday actions.
- A resource Real-Time Metrics can filter by: pass `metrics-href` and the menu adds View metrics after View logs.

## When not to use

- A page with tabs: pass the actions to the `menu` of `page-tabs`, which draws this menu at the end of the tabs line.
- A menu with checkable items, sub-menus, a search or a label on every group: compose `dropdown-menu`.
- One default action with alternatives: use `split-button`.
- A chart's options or a conversation's actions: compose `dropdown-menu`; they are not resources.

## Do

- Pass the actions in the order they read. Mark a destructive one with `severity: 'danger'`; the menu moves it to the last group, so the order of the array does not matter for it.
- Never write View logs or View metrics as an item: pass `logsHref`, already filtered to the resource and to the last 15 minutes, and `metricsHref`, filtered to the resource. Each one is independent: leave out the one the product has no data for.
- Give every action an icon or none of them.
- Handle every action in `select` by its `value`. View logs and View metrics are links and also emit `select`, with `logs` and `metrics`.
- Open a `confirm-dialog` from a destructive action; focus returns to the button when the dialog closes.
- Give an unavailable action `disabled` and a `disabledReason` instead of leaving it out.
- Pass a list of lists only when the everyday actions fall in groups a divider should part.

## Related

- [dropdown-menu](dropdown-menu.md): the menu it draws, with the same item data.
- [page-tabs](page-tabs.md): draws this menu for a resource with tabs.
- [data-table](data-table.md): draws this menu in its `action` column, through the `#cell-actions` slot.
- [confirm-dialog](confirm-dialog.md): what a destructive action opens before anything is removed.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `DropdownMenuItemData[] \| DropdownMenuItemData[][]` | `[]` | The actions, in order, or a list of groups a divider parts; an action with `severity: 'danger'` moves to its own last group. |
| `logsHref` | `string` | `''` | Address of the Events page filtered to the resource; adds View logs after the everyday actions. Empty leaves it out. |
| `metricsHref` | `string` | `''` | Address of the Metrics page filtered to the resource; adds View metrics after View logs. Empty leaves it out. |
| `name` | `string` | `''` | The resource's name, for the button's accessible name (`Actions for shop.example.com`). |
| `label` | `string` | `''` | Accessible name and tooltip of the button, for a menu with no name beside it. Empty uses `name`, or the locale catalog (`Resource actions`). |
| `size` | `'small' \| 'medium'` | `'small'` | Height of the button: small in a row, medium beside the actions of a page header. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue)` | An action was picked; `value` is the value of the item, `logs` for View logs and `metrics` for View metrics. |

## States

- Visual states: hover, focus-visible and pressed on the button (from `icon-button`), open and closed on the menu (from `dropdown-menu`)
- `data-state` on the root: `open` | `closed` (from `dropdown-menu`)
- empty: with no `items`, no `logsHref` and no `metricsHref` it renders nothing
- It has no loading or error state: the page draws the menu once the resource is known. A disabled action is an item with `disabled` and `disabledReason`.

## Accessibility

- Keyboard map: owned by `dropdown-menu`: `Enter`, `Space` and `ArrowDown` open on the first action, `ArrowUp` on the last; the arrows move, `Escape` closes and returns focus to the button.
- ARIA: the button has `aria-haspopup="menu"` and `aria-expanded` and is named by `label`, by "Actions for `name`" or by "Resource actions", so two rows never share a name. Unnamed groups are `role="group"`. View logs and View metrics are links in the menu.
- The tooltip shows only when the name of the button is a `label` or the default; a row already shows its name beside the button.
- Extension points: the root is the root of `dropdown-menu`, with the `data-testid` fallback `resource-actions`; attributes and `class` reach it. `ResourceActionsProps` is exported.
- WAI-ARIA patterns: `menu-button`.

## Right-to-left

Follows `dropdown-menu`: the panel opens under the button with its end edges aligned in both directions.

## Responsive

Follows `dropdown-menu`.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `resourceActions.label` | Resource actions | `label` |
| `resourceActions.labelFor` | Actions for {name} | `label` |
| `resourceActions.viewLogs` | View logs | — |
| `resourceActions.viewMetrics` | View metrics | — |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The menu of a row: `name` names the button after the resource, `logs-href` and `metrics-href` add View logs and View metrics after the everyday actions, and the action with `severity: 'danger'` sits in its own last group.

File: `examples/resource-actions/default.vue`

### Sizes

#### Sizes

The two sizes side by side: `small` (28px, the default) in a table or list row, `medium` (32px) beside the buttons of a page header or in a summary card.

File: `examples/resource-actions/sizes.vue`

### States

#### Disabled action

Use it when an action exists but cannot run now: `disabled` and `disabledReason` on the item keep it in the menu and say why.

File: `examples/resource-actions/disabled-action.vue`

### Compositions

#### Page header

The last action of the page of one resource: `label` names the button after the kind of resource and shows as its tooltip, and `size="medium"` matches the button beside it.

File: `examples/resource-actions/page-header.vue`

#### Delete and wait

Delete opens a `ConfirmDialog` bound to the request: it stays open while `loading`, closes by itself on success, and the row leaves only then.

File: `examples/resource-actions/delete-and-wait.vue`
