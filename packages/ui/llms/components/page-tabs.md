---
title: "Page Tabs"
description: "The second-level navigation strip of a resource detail page."
import: "@aziontech/ui/page-tabs"
structure: monolithic
stability: ga
url: https://design.azion.run/components/page-tabs
md_url: https://design.azion.run/components/page-tabs.md
json_url: https://design.azion.run/components/page-tabs.json
---

# Page Tabs

> The second-level navigation strip of a resource detail page: a full-bleed bar ruled at the bottom, its `Tabs` at the page boundary inset, with room for the actions the whole resource owns on the right (a staged-changes `Tag`, Deploy) and its … menu at the end of the line. It is `Tabs` plus the strip and the actions region, so every detail page stops re-creating the same bar.

- Import: `import PageTabs from '@aziontech/ui/page-tabs'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [page-tabs.json](page-tabs.json)

## Usage

```vue
<script setup>
  import Button from '@aziontech/ui/button'
  import PageTabs from '@aziontech/ui/page-tabs'
  import Tabs from '@aziontech/ui/tabs'
  import { ref } from 'vue'

  const activeTab = ref('overview')
</script>

<template>
  <PageTabs v-model="activeTab">
    <Tabs.Trigger
      value="overview"
      label="Overview"
    />
    <Tabs.Trigger
      value="settings"
      label="Settings"
    />
    <template #actions>
      <Button
        label="Deploy"
        variant="outline"
        size="medium"
        icon="az az-cloud-upload"
      />
    </template>
  </PageTabs>
</template>
```

## When to use

- Use PageTabs for the second-level navigation strip of a resource detail page; to switch peer views inside a page or panel use Tabs.
- The top of every resource detail page, under the global header.
- An account page split into tabs, such as Billing.

## When not to use

- Tabs inside a card, a drawer or a panel: use `tabs`.
- Steps of a flow: use `stepper` or `wizard`.
- Navigation between pages of the app: use `sidebar` or `navigation-menu`.

## Do

- Bind `v-model` to the route (or a ref) and render the section below from it. PageTabs renders only the tab list, so it takes no `Tabs.Content`: the page renders the active section itself from the `v-model` value.
- Keep the labels to one word where possible.
- Put only actions that apply to the whole resource in `actions`; page-level actions go in the `page-header`.
- Pass the rest of the resource's actions to `menu`, the same list on every tab, its logs and metrics to `logs-href` and `metrics-href`, and draw no second … menu for the resource in a tab. Leave out an action that opens a tab: the tab is on the same line.
- Set `column` to the column the page body uses (`form` over a settings form, `data` over a list) so the tabs start where the content starts.
- Place it at the full width of the page. Inside a padded page wrapper, wrap it in a `<div class="-mx-(--layout-boundary-inline)">` that pulls it out, or its row is inset twice.

## Related

- [tabs](tabs.md): the tablist it renders; pass one `Tabs.Trigger` per section in the default slot.
- [page-header](page-header.md): the page heading under the strip.
- [tag](tag.md) and `button`: the usual content of the `actions` slot.
- [resource-actions](resource-actions.md): the … menu it draws from `menu`, `logsHref` and `metricsHref`, and the same menu for a page with no tabs.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `column` | `'full' \| 'data' \| 'form' \| 'focused'` | `'full'` | The page column the tab row lines up with: the full width, or the data, form or focused column below it. |
| `align` | `'start' \| 'center'` | `'start'` | Where the tab triggers sit in the row: at the start edge, or centred. Passed to `Tabs.List`. |
| `menu` | `DropdownMenuItemData[]` | `[]` | Actions of the whole resource, in one … menu that ends the line of the tabs on every tab and at every width. With no item, no `logsHref` and no `metricsHref`, no menu. |
| `logsHref` | `string` | `''` | Address of the Events page filtered to the resource; adds View logs to the … menu. Empty leaves it out. |
| `metricsHref` | `string` | `''` | Address of the Metrics page filtered to the resource; adds View metrics to the … menu. Empty leaves it out. |
| `menuLabel` | `string` | `''` | Accessible name and tooltip of the … menu. Empty uses the locale catalog (`Resource actions`). |

Two-way values (`v-model`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `menu-select` | `[event: MouseEvent \| KeyboardEvent, value: DropdownMenuItemValue]` | An action of the … menu was picked; `value` is the value of the item, `logs` for View logs and `metrics` for View metrics. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | One Tabs.Trigger per section of the resource. |
| `actions` | — | The actions the whole resource owns, on the right of the strip: a staged-changes Tag, Deploy. |

## v-model

- **`v-model`** (`modelValue`): `string | number | null`, default `null`. The active tab; it updates when a tab is picked.

## States

- Visual states: `default`; the tab states are owned by `tabs`
- `data-column` mirrors the `column` prop on the root. The strip and its rule stay full bleed; with `data`, `form` or `focused` the tab row inside is capped at the same measure as the page column it sits over (`layout-column`, `layout-column-form`, `layout-column-focused`) and centred, so the box of the first tab, the one drawn while it is active, starts on the same line as the cards and headings below. `full` leaves the row at the page boundary inset.

## Accessibility

- Keyboard map: the tablist follows `tabs` (arrows move between tabs, `Home`/`End` jump); `Tab` leaves the tablist for the actions, then the … menu (`dropdown-menu`).
- Focus in sight: while the row is sticky, its scroll region pads its scroll by the height of the row, so a control reached by keyboard never ends up under it (WCAG 2.4.11).
- ARIA: `role="tablist"` and `role="tab"` come from `tabs`.
- WAI-ARIA patterns: `tabs`.

## Right-to-left

- Keyboard: owned by `tabs` (the arrow keys follow the reading direction).

## Responsive

- Container queries: the root is `@container/page-tabs`; the column utilities cap the tab row at the page column's measure and fall back to the full width below it.
- Narrow (the strip below 36rem, `@max-xl/page-tabs`): the row wraps, the tablist takes the width the … menu leaves and scrolls inline inside its own region (owned by `tabs`), the … menu stays at the end of the tabs line, and the actions move to their own line at the inline end. Focus keeps the order of the wide row: tabs, actions, menu.
- Touch: tab targets are owned by `tabs`; no hover-only affordance.
- Reflow: no page-level horizontal scroll at 320 px and 200 % zoom; only the tablist scrolls.

## Internationalization

The tab labels and the actions come from the consumer's slots, and the words of the actions from `menu`. `ResourceActions` owns the words of View logs and View metrics.

| Key | English source | Override prop |
| --- | --- | --- |
| `resourceActions.label` | Resource actions | `menuLabel` |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the second-level navigation of a resource detail page: a full-bleed strip ruled at the bottom, its tabs at the page boundary inset (`column="full"`, the default).

File: `examples/page-tabs/default.vue`

### Content

#### With actions

Use the `actions` slot when the resource owns actions that apply to every tab, such as a service's staged-changes Tag and the outlined medium Deploy button at the end of the strip.

File: `examples/page-tabs/with-actions.vue`

#### With menu

Use `menu` for the other actions of the resource, with `logs-href` and `metrics-href` for View logs and View metrics: one … menu at the end of the tabs line, the same on every tab. On a phone it keeps its place and the `actions` move under it.

File: `examples/page-tabs/with-menu.vue`

### Layout

#### Form column

Use `column="form"` over a settings form, such as account settings: the strip stays full bleed while the tab row starts at the edge of the form column below it.

File: `examples/page-tabs/form-column.vue`
