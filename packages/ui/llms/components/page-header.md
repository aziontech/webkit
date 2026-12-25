---
title: "Page Header"
description: "The heading that opens a console page: an h1 (an h2 with `headingLevel` 2, on a tab under the page's own h1) in the console type set: 16px medium on a top-level page, 14px semibold on a deeper page (one with `breadcru…"
import: "@aziontech/ui/page-header"
structure: monolithic
stability: ga
url: https://design.azion.run/components/page-header
md_url: https://design.azion.run/components/page-header.md
json_url: https://design.azion.run/components/page-header.json
---

# Page Header

> The heading that opens a console page: an h1 (an h2 with `headingLevel` 2, on a tab under the page's own h1) in the console type set: 16px medium on a top-level page, 14px semibold on a deeper page (one with `breadcrumbs`, or `size="small"`), a one-line description, and the actions the page owns on the right. When the row runs out of room the actions move below the copy together; on a phone they stack, each at full width. Four optional regions complete a detail page's header without local markup: a `breadcrumbs` trail above the title, an `icon` before it, `meta` (a status tag, a version) beside it, and `tabs` across the bottom. It replaces the header markup every list, detail, settings and create page used to copy by hand.

- Import: `import PageHeader from '@aziontech/ui/page-header'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [page-header.json](page-header.json)

## Usage

```vue
<script setup>
  import Breadcrumb from '@aziontech/ui/breadcrumb'
  import Button from '@aziontech/ui/button'
  import PageHeader from '@aziontech/ui/page-header'
  import Tabs from '@aziontech/ui/tabs'
  import Tag from '@aziontech/ui/tag'
  import { ref } from 'vue'

  const tab = ref('overview')
</script>

<template>
  <PageHeader
    title="Resources"
    description="View and manage your resources."
  >
    <template #actions>
      <Button
        label="Documentation"
        icon="az az-book"
        variant="outline"
        size="medium"
        href="https://example.com/docs/resources"
        target="_blank"
      />
      <Button
        label="Create Resource"
        icon="az az-plus"
        variant="primary"
        size="medium"
      />
    </template>
  </PageHeader>

  
  <PageHeader
    title="acme-store"
    description="Storefront served from three regions."
  >
    <template #breadcrumbs>
      <Breadcrumb :items="[{ label: 'Resources', href: '/resources' }, { label: 'acme-store' }]" />
    </template>
    <template #icon>
      <i class="az az-box" />
    </template>
    <template #meta>
      <Tag
        label="Active"
        severity="success"
        size="small"
      />
    </template>
    <template #tabs>
      <Tabs v-model="tab">
        <Tabs.List>
          <Tabs.Trigger
            value="overview"
            label="Overview"
          />
          <Tabs.Trigger
            value="settings"
            label="Settings"
          />
        </Tabs.List>
      </Tabs>
    </template>
  </PageHeader>
</template>
```

## When to use

- Use PageHeader once per console page for the h1, description and page actions; a band inside the page uses Subheader.
- The top of any console page: a first-level list (`medium`), a detail tab or settings sub-page (`small`), a creation hub headline or the card of a sign-in screen (`large`).
- A page that owns actions (Documentation, a create action) that belong next to its title.
- The heading of one tab of a tabbed resource page (`size="small"`, `heading-level="2"`): the page's h1 is the resource name, so the tab's heading sits under it.
- A detail page outside `ConsoleLayout`, whose header carries the trail back to the list, the resource's icon, its status and the tabs of its sections (`breadcrumbs`, `icon`, `meta`, `tabs`). Inside the console a tabbed resource page opens on `PageTabs` and renders no PageHeader above it (`skills/azion-ui-navigation`).

## When not to use

- The heading of one band inside a page: use `subheader`.
- A settings band with a Hint and a card of rows: use `settings-group`.
- A documentation page heading: use `doc-page-header`.

## Do

- One PageHeader per page; at level 1 it renders the page's only h1. On a tab of a tabbed resource page, whose h1 is the resource name, set `heading-level="2"` so the tab's heading never adds a second h1.
- Put the Documentation link first and the create action on the outer edge. Every action is `size="medium"`, so the row keeps one height; the create action is `variant="primary"`, Documentation and the others `variant="outline"` (`azion-ui/consistent-header-action-size`).
- Do not set `class="w-full"` on the action buttons; the header makes them full width on a phone.
- Set `titleId` when a form or landmark names itself with `aria-labelledby`.
- `breadcrumbs`: pass a `Breadcrumb` with `items`; its last entry is the current page and should match the title.
- `icon`: one decorative glyph or a square `Avatar`, at most 32 px; it is `aria-hidden` by default, since the title already names the page.
- `meta`: one or two small `Tag`s (status, environment). Longer facts (owner, created date) belong in the page body, not the header.
- Page help: put `ConsoleLayout.ToolsTrigger` first in `meta`, so the `Info` link sits right after the title on the same line and opens the page's `HelpPanel` in the console's tools region. One per page. Never a boxed `IconButton`, a typed `?` or a `Tooltip` beside the title; a one-line explanation is the `description`.
- `tabs`: a `Tabs` row of the page's sections, on a detail page outside `ConsoleLayout` or a first-level page whose content splits into in-content tabs. A console page that shows `PageTabs` leaves this slot empty; never both.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- Slot `#breadcrumb` is now `#breadcrumbs`.

## Related

- [subheader](subheader.md): the h2 band heading inside a page.
- [page-tabs](page-tabs.md): the second-level navigation strip that opens a tabbed resource page in the console; a tab's own heading under it is a PageHeader with `heading-level="2"`.
- [breadcrumb](breadcrumb.md): the usual content of the `breadcrumbs` slot.
- [tag](tag.md): the usual content of the `meta` slot (a status, an environment, a version).
- [console-layout](console-layout.md): `ConsoleLayout.ToolsTrigger`, the page's `Info` link, goes first in the `meta` slot and opens the page's `HelpPanel` in the layout's tools region.
- [button](button.md): the usual content of the `actions` slot (`size="medium"`; the create action primary, the others outlined).

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** The page title, rendered as the page h1. |
| `description` | `string` | `''` | One sentence under the title that says what the page is for. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | `small` marks a deeper page (14px semibold title); `medium` is 16px; `large` is 16px and steps up to 18px (`text-title-lg`) from `md` |
| `titleId` | `string` | `''` | Id set on the h1, so a landmark or form can name itself with aria-labelledby. |
| `headingLevel` | ``PageHeaderHeadingLevel` (`1 \| 2`)` | `1` | Level of the title heading: 1 for the page's own h1, 2 for the heading of a tab or section under a page that already draws its h1 (a tabbed detail page's Settings tab). |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `description` | — | Rich description content (links, inline buttons); replaces the `description` prop. |
| `actions` | — | The actions the page owns, Documentation first and the create action on the outer edge. |
| `breadcrumbs` | — | The trail back to the parent pages, above the title row; usually a `Breadcrumb` with `items`. |
| `icon` | — | A leading glyph or square avatar before the title, decorative (`aria-hidden`). |
| `meta` | — | Short facts beside the title, such as a status `Tag`, and the page's `Info` link (`ConsoleLayout.ToolsTrigger`, first); wraps under the title when the row is narrow. |
| `tabs` | — | The tabs of the page's sections, across the full width under the title and actions. |

## States

- Visual states: `default`
- `data-size` mirrors the `size` prop on the root and the h1
- The title is an `h1`, or an `h2` when `headingLevel` is 2; the level changes no style
- `data-heading-level` mirrors `headingLevel` on the title; the look (size, nested) does not change with the level
- `data-nested` on the h1 when the page is a deeper page (a `breadcrumbs` slot, or `size="small"`)
- Each region renders only when its slot is filled: `__breadcrumbs` (a full-width row above the title row), `__icon` (before the h1, `aria-hidden`), `__meta` (after the h1 on the same line, wrapping under it), `__tabs` (a full-width row after the copy and the actions). With no region slot the header renders exactly as before.
- Responsive: the root is the `@container/page-header`. Below `@md` of its own box the actions drop under the copy and each one stretches to the full width; from `@md` they sit beside the title at their own width. A header inside a drawer or a split view lays out for that box, not the window.

## Accessibility

- Keyboard map: `Tab` moves through the actions in DOM order; the header itself is not interactive.
- ARIA: the root is a `header` element and the title is the page's only `h1` (with `headingLevel` 2, an `h2` under the page's own `h1`, with no `tabindex`: focus on navigation goes to the page's `h1`). The `h1` carries `tabindex="-1"` and no focus ring (`outline-none`): it is not a tab stop, but a router or a page can move focus to it on navigation so a screen reader announces the page (the console keyboard standard, `rules/azion-ui-keyboard.md`); it is a heading, not a control, so it draws no ring; `titleId` lets a form or landmark reference it with `aria-labelledby`. The breadcrumb comes first in reading order (its own `nav` landmark), then the h1, the meta, the description, the actions and the tabs. The icon wrapper is `aria-hidden`.
- Keyboard map with regions: `Tab` reaches the breadcrumb links, then the actions, then the tabs (which own their arrow-key model).

## Right-to-left

- Layout: flex order and logical utilities only, so the icon leads the title and the actions trail under `dir="rtl"`.
- Icons: the `icon` region is consumer content; the header mirrors nothing itself.
- User data: the title is consumer text; a resource name in another script can be wrapped in `bdi` by the consumer.

## Responsive

- Container queries: the root is `@container/page-header`; below `@md` the actions drop under the copy at full width.
- Narrow (≤ 640 px or a narrow container): the meta wraps under the title; the breadcrumb collapses on its own (`Breadcrumb` `items` mode); the tabs row scrolls inside `Tabs`.
- Touch: the actions keep the Button sizes; no hover-only affordance.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### List page

Use on a first-level list page: medium h1, one-line description, and the medium actions on the right, the outlined Documentation and the primary create action at one height. On a phone they stack, each at full width.

File: `examples/page-header/default.vue`

### Sizes

#### Sizes

Pick `size` by the depth of the page: `large` for a creation hub headline, `medium` for a first-level page, `small` for detail tabs and settings sub-pages.

File: `examples/page-header/sizes.vue`

### Content

#### Rich description

Use the `description` slot when one plain sentence is not enough and the description needs inline actions, such as Buttons with `variant="link"`.

File: `examples/page-header/rich-description.vue`

#### With info

Use to offer page help beside the title. `ConsoleLayout.ToolsTrigger` first in the `meta` slot puts the `Info` link right after the title, on the same line. Inside `ConsoleLayout` it opens the page's `HelpPanel` in the tools region; rendered alone, as here, it only emits `click`.

File: `examples/page-header/with-info.vue`

### Compositions

#### Settings page

Use on a settings sub-page or as the heading of a tab: small title and description, no actions. On a tab of a tabbed resource page the page's h1 is the resource name, so the tab's title is an h2 (`heading-level="2"`).

File: `examples/page-header/settings-page.vue`

#### Detail page

Use on a detail page outside `ConsoleLayout`: the `breadcrumbs` trail above, a decorative `icon` before the title, status tags in `meta` beside it, the actions on the right and the section `tabs` across the bottom. Inside the console a tabbed resource page opens on `PageTabs` instead.

File: `examples/page-header/detail-page.vue`
