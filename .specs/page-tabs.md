---
name: page-tabs
category: navigation
structure: monolithic
status: implemented
checksum: b0fc098df022b400768e2bd597e78f11fd0884116eb8f1017907b3cae0fe3a7e
spec_version: 12
template: 2
created: 2026-11-10
last_updated: 2026-12-28
---

# PageTabs — Component Spec

## Purpose

The second-level navigation strip of a resource detail page: a full-bleed bar ruled at the bottom, its `Tabs` at the page boundary inset, with room for the actions the whole resource owns on the right (a staged-changes `Tag`, Deploy). It is `Tabs` plus the strip and the actions region, so every detail page stops re-creating the same bar.

## When to use

- Use PageTabs for the second-level navigation strip of a resource detail page; to switch peer views inside a page or panel use Tabs.
- The top of every resource detail page, under the global header.
- An account page split into tabs, such as Billing.

## When NOT to use

- Tabs inside a card, a drawer or a panel: use `tabs`.
- Steps of a flow: use `stepper` or `wizard`.
- Navigation between pages of the app: use `sidebar` or `navigation-menu`.

## Related

- `tabs`: the tablist it renders; pass one `Tabs.Trigger` per section in the default slot.
- `page-header`: the page heading under the strip.
- `tag` and `button`: the usual content of the `actions` slot.

## Best practices

- Bind `v-model` to the route (or a ref) and render the section below from it. PageTabs renders only the tab list, so it takes no `Tabs.Content`: the page renders the active section itself from the `v-model` value.
- Keep the labels to one word where possible.
- Put only actions that apply to the whole resource in `actions`; page-level actions go in the `page-header`.
- Set `column` to the column the page body uses (`form` over a settings form, `data` over a list) so the tabs start where the content starts.
- Place it at the full width of the page. Inside a padded page wrapper, wrap it in a `<div class="-mx-(--layout-boundary-inline)">` that pulls it out, or its row is inset twice.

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

## Props

| Prop     | Type                                      | Default  | Required | JSDoc                                                                                                    |
| -------- | ----------------------------------------- | -------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `column` | `'full' \| 'data' \| 'form' \| 'focused'` | `'full'` | false    | The page column the tab row lines up with: the full width, or the data, form or focused column below it. |
| `align`  | `'start' \| 'center'`                     | `'start'` | false    | Where the tab triggers sit in the row: at the start edge, or centred. Passed to `Tabs.List`. |

## v-model

- **`v-model`** (`modelValue`): `string | number | null`, default `null`. The active tab; it updates when a tab is picked.

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                         |
| --------- | ----- | --------------------------------------------------------------------------------------------- |
| `default` | —     | One Tabs.Trigger per section of the resource.                                                 |
| `actions` | —     | The actions the whole resource owns, on the right of the strip: a staged-changes Tag, Deploy. |

## States

- Visual states: `default`; the tab states are owned by `tabs`
- `data-column` mirrors the `column` prop on the root. The strip and its rule stay full bleed; with `data`, `form` or `focused` the tab row inside is capped at the same measure as the page column it sits over (`layout-column`, `layout-column-form`, `layout-column-focused`) and centred, so the box of the first tab, the one drawn while it is active, starts on the same line as the cards and headings below. `full` leaves the row at the page boundary inset.

## Motion & Animations

_none_: the active-tab indicator motion is owned by `tabs`.

## Tokens

| Region        | Token (TOKENS.md)       |
| ------------- | ----------------------- |
| bottom rule   | `var(--border-default)` |
| strip padding | `var(--spacing-sm)`     |
| actions gap   | `var(--spacing-xs)`     |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `Tabs.Trigger` and the actions.
- Keyboard map: the tablist follows `tabs` (arrows move between tabs, `Home`/`End` jump); `Tab` leaves the tablist for the actions.
- Focus in sight: while the row is sticky, its scroll region pads its scroll by the height of the row, so a control reached by keyboard never ends up under it (WCAG 2.4.11).
- ARIA: `role="tablist"` and `role="tab"` come from `tabs`.
- Contrast ≥4.5:1, owned by `tabs`.
- WAI-ARIA patterns: `tabs`.

## Internationalization

No built-in strings: the tab labels and the actions come from the consumer's slots.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only (`margin-inline` from the column utilities); the tabs start at the inline start and the actions sit at the inline end.
- Icons: none of its own.
- Keyboard: owned by `tabs` (the arrow keys follow the reading direction).
- User data: none.

## Responsive

- Container queries: the root is `@container/page-tabs`; the column utilities cap the tab row at the page column's measure and fall back to the full width below it.
- Narrow (the strip below 36rem, `@max-xl/page-tabs`): the row wraps, the tablist takes the full width and scrolls inline inside its own region (owned by `tabs`), and the actions move to their own line at the inline end, after the tabs in reading and focus order.
- Touch: tab targets are owned by `tabs`; no hover-only affordance.
- Reflow: no page-level horizontal scroll at 320 px and 200 % zoom; only the tablist scrolls.

## Performance

- Bundle budget: the `page-tabs` entry in `.size-limit.json` (it carries `tabs`).
- Runtime budget: none: static strip.
- Heavy parts: none.

## Examples

- Default: the detail-page strip.
- WithActions: the strip with a Tag and Deploy; justified because the actions region is the part `tabs` does not have.
- FormColumn: the strip over a settings form with `column="form"`; justified because `column` changes where the tab row starts.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
