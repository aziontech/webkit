# Page bodies and module lists

How a page body sits inside `ConsoleLayout`, and the shape of a first-level list page. It is a
reference file of [Navigation](../SKILL.md); read it when you build a page the rail opens.

The layout frames the page; this is how the page body sits inside it. Every browse/list page and
every resource-detail page follows the **same** layout and spacing, so moving between modules never
feels like a different app.

## The page body owns its boundary; the layout pads nothing

`ConsoleLayout` renders the `<main>` and adds no padding, so the page body names its own inset and
measure with the `layout-*` utilities ([Page layout](../../azion-ui-layout/SKILL.md)):

- **List, dashboard, settings, form:** `layout-boundary` + a column class (`layout-column` for data,
  `layout-column-form` for a settings form) on the body's outer blocks.
- **Detail page with tabs:** opens **flush** on a full-bleed `PageTabs`, kept sticky at the top of the
  layout's scrolling region; each tab's view then carries `layout-boundary` + its own column.
- **Workspace (an editor, pinned panes):** `data-layout-fill` on the body's root makes the `<main>` a
  fixed-height region that does not scroll, and the body's own panes scroll. Never size a body with
  `calc(100dvh - …)` (lint `azion-ui/no-viewport-height-calc`).

Never a bespoke `p-(--spacing-*)` page inset, never a `max-w-*` of your own, and never a `<main>`.

## First-level module list — the `PageHeader` leads, then one band

A **first-level** page is one the rail routes to directly (Applications, Workloads, Object Storage,
Deployments). It passes **no** breadcrumb, so its `PageHeader` is the only place the module's name
appears, and the module's create action lives in that heading. Below it, one band: the controls that
narrow the list and the table they narrow.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  Applications                                Documentation  + Create app…   │  ← PageHeader (create = medium)
│  Build, deploy, and manage your applications.                               │
│                                                                              │
│  [ property filter …                                    ]  ⟳  ⤓  ⚙          │  ← controls row (medium)
│  ╭────────────────────────────────────────────────────────────────────────╮  │
│  │  table (flush, borderless, inside the card)                            │  │
│  ╰────────────────────────────────────────────────────────────────────────╯  │
└──────────────────────────────────────────────────────────────────────────────┘
```

```vue applications-view.vue
<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-w-0 flex-col">
      <PageHeader
        size="medium"
        title="Applications"
        description="Build, deploy, and manage your applications."
      >
        <template #actions>
          <Button
            label="Documentation"
            variant="outline"
            size="medium"
            icon="az az-book"
            href="https://www.azion.com/en/documentation/"
            target="_blank"
          />
          <Button
            label="Create application"
            variant="primary"
            size="medium"
            icon="az az-plus"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <!-- ONE band: the controls and the rows they narrow -->
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <div class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                placeholder="Filter applications"
                aria-label="Filter applications"
              />
            </div>
            <CollectionPreferences v-bind="preferencesProps" />
          </div>
          <Card :padded="false">
            <template #default>
              <DataTable
                v-bind="tableProps"
                :bordered="false"
              />
            </template>
          </Card>
        </section>
      </section>
    </div>
  </div>
</template>
```

- **The heading names the module.** The trail starts at the second level, so at first level the
  `PageHeader` is the only place the name appears: never a lone crumb repeating it.
- **The create action is the heading's**: `primary`, at `medium` like every other heading action;
  everything on the controls row is `medium` too. Never move the create button onto the controls row.
- **The controls row and the table are ONE band**, stacked at the group step, not two sections.
- **The table is framed by the card, not itself:** `Card :padded="false"` + `Table :bordered="false"`:
  the card is the only border, so the table sits edge-to-edge.
- **`Documentation` is a first-level affordance only.** It introduces the module. An internal level is
  already inside the module, so it carries only the action that level can perform; reference material
  a band needs is a `documentation` link on that band's own section heading instead.
- The full list page (`useCollection`, the property filter, the preferences, the empty and no-match
  states) is [List pages](../../azion-ui-lists/SKILL.md) and the `view/view-table` block.

A page that opens a resource, or a module split into several pages, has tabs instead:
[Tabs](tabs.md).

## The breadcrumb and the heading

- The breadcrumb and an in-page `PageHeader` are **different roles**: the crumb is top chrome that
  says _where you are_ once you are below a module; the `PageHeader` is the page's own title +
  description + actions.
- **Two breadcrumbs on one page take two names.** A page whose body draws its own trail (the
  path of `view/view-file-browser` under the header's trail) names that one for what it walks
  (`aria-label="Folder path"`), so a screen reader's landmark list reads two navigations, not two
  called Breadcrumb.
