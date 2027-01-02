# The list page skeleton

The full page: the heading, the one band and the empty state that fills the page.

## The page in code

A heading, then one band holding the controls and the rows they narrow, and nothing else. The state of
the band is one `useCollection` call:

```vue list-page.vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionControls from '@aziontech/ui/collection-controls'
  import PageHeader from '@aziontech/ui/page-header'
  import DataTable from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed, ref } from 'vue'

  const {
    tableProps,
    propertyFilterProps,
    preferencesProps,
    status,
    clearFilters,
    refresh,
    exportItems
  } = useCollection({
    items: applications, // client mode; server mode passes `fetch` instead
    columns,
    propertyFiltering: { properties },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
    preferences: { storageKey: 'applications-table' },
    url: true
  })

  const tableEl = ref(null)
  const downloadCsv = async () =>
    tableEl.value?.exportCsv({ filename: 'applications.csv', rows: await exportItems() })

  const empty = computed(() => status.value === 'empty' || status.value === 'no-match')
</script>

<template>
  <!-- a page body in ConsoleLayout's default slot: no main, no shell -->
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full min-w-0 flex-1 flex-col">
      <!-- THE PAGE HEADING. At first level this is the only place the module's name
           appears. The create action lives HERE: primary, at the same medium size as every other action in the row. -->
      <PageHeader
        size="medium"
        title="Applications"
        description="Build, deploy, and manage your applications."
      >
        <template #actions>
          <Button
            label="Create application"
            variant="primary"
            size="medium"
            icon="az az-plus"
          />
        </template>
      </PageHeader>

      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <!-- ONE band: the controls and the rows they narrow -->
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <!-- PropertyFilter · Refresh · Download CSV · then the preferences, always last -->
          <CollectionControls
            :property-filter-props="propertyFilterProps"
            :preferences-props="preferencesProps"
            :show-clear="false"
            label="Filter applications"
            @refresh="refresh"
            @download="downloadCsv"
          />

          <!-- an empty table fills the page down to its bottom edge -->
          <section
            :data-empty="empty || undefined"
            class="flex min-h-0 flex-col data-[empty]:flex-1"
          >
            <Card
              :padded="false"
              class="flex-1"
            >
              <template #default>
                <DataTable
                  ref="tableEl"
                  v-bind="tableProps"
                  :bordered="false"
                  @row-click="open"
                >
                  <template #empty>
                    <!-- status === 'no-match' here; 'empty' renders its own screen instead -->
                  </template>
                </DataTable>
              </template>
            </Card>
          </section>
        </section>
      </section>
    </div>
  </div>
</template>
```

## The page heading

**A first-level module index opens with a `PageHeader` (`@aziontech/ui/page-header`), and the module's
create action lives in it.** `ConsoleLayout` passes no breadcrumb on a first-level page; the trail
starts at the **second** level ([Navigation levels](../../azion-ui-navigation/references/navigation-levels.md)), so the heading is the only place the module's
name appears. Title, one line of what the module is, `size="medium"`, and the create button in
`#actions`. The page is only a body in the layout's default slot: it sets its own `layout-boundary` and
column, and renders no `<main>` ([Page layout](../../azion-ui-layout/SKILL.md)).

**One height in the heading, colour for emphasis.** Every action in the `PageHeader` actions slot is
`size="medium"` (32px), the create action included: buttons side by side share one height
(`/azion-ui-quick-cleanup`, control size rhythm). The create action stands out by colour, `variant="primary"`;
Documentation and any other action stay `variant="outline"`. The controls row below is `medium` too.
What the page is _for_ reads first because it is the one primary button, not because it is taller.

**Where each action goes.** The page's create action is the heading's. An action on the **selection** (a
bulk operation over the selected rows) goes in the `SelectionBar` docked at the bottom of the list
([Selection and bulk actions](selection.md)), never in the controls row. Never move the create button onto the
controls row. The label reads `Create <object>` for a list the sidebar routes to,
`Add <object>` for a list that is a tab inside a resource ([Interface text](../../azion-ui-microcopy/SKILL.md)).

## The controls row

`CollectionControls` (`@aziontech/ui/collection-controls`) draws the row: a `PropertyFilter` that
takes the free width, then Refresh, Download CSV and the preferences. It takes `propertyFilterProps`
and `preferencesProps`, and emits `refresh` and `download`. A list with its own leading control (a
saved-view `Select`) puts it in the `leading` slot.

**The controls and the table are ONE band**, joined by the group step (`--layout-group-gap`), not the
section step. Pushing the filter a full section step away from the rows it narrows is the single most
common version of this page done wrong.

**The card is unpadded and the table is unbordered** (`:padded="false"` + `:bordered="false"`), so the card
frames the table edge to edge.

## An empty table fills the page

When the list has no rows to show (`empty` or `no-match`), the card
reaches the bottom of the page and the empty state centres in it, under the column headers, with the
pagination band at the foot. A short card over a blank half page reads as a broken page. Every wrapper
from the page root down to the card is a flex column with `flex-1` (the page root, the column, both
bands); the section around the card grows only while the list is empty
(`:data-empty="empty || undefined"` + `class="data-[empty]:flex-1"`) and the card fills it
(`class="flex-1"`), so a list with three rows stays three rows tall. The condition sits on the plain
section, because an Azion UI tag takes only bare layout utilities (`azion-ui/no-style-override`). A
`ConfigProvider` in the chain is a plain wrapper and takes `flex flex-1 flex-col`. `DataTable` does the rest: while a state replaces its rows it sets `data-empty` and
fills the card. A card that replaces the table with an `EmptyState` (the first-use state) takes
`class="flex-1"`, and so does its `EmptyState`. A tab inside a detail page follows the same chain from
the tab panel down.

**The chain breaks at the first link that does not grow**, and nothing fails: the card just stops
short. Where it breaks:

- **The condition counts every state with no rows.** Grow on `status === 'empty' || status === 'no-match'`
  (and on a failed load with no rows), never while loading. A page whose `empty` means only first use (it swaps the table for the first-use
  card) needs a second condition for the section, or a filter that matches nothing leaves a short card.
- **A component that wraps the controls and the card is a link.** When the list lives in a component
  of the app (one deployments table shown on a page, on a resource tab and on the account list), its
  root is the section that grows: it knows the state, so it takes `:data-empty` +
  `class="min-h-0 data-[empty]:flex-1"`, its card takes `class="flex-1"`, and every page or tab that
  renders it gives the band around it `flex-1`.
- **Every wrapper the router or a tab adds is a link.** A route wrapper, a `Transition` child or a tab
  panel `section` is `flex min-h-0 flex-1 flex-col`; a bare `min-h-0 flex-1` without `flex flex-col`
  stops the chain at its child.
- **A shell or drawer host around the page is a link.** A wrapper that hosts a side drawer, an agent
  panel or a layout switch is `flex flex-1 flex-col` on every page, not only on the pages that fill the
  viewport (`data-layout-fill`).
- **A state with no card grows too.** An `EmptyState` in open space (a grid of results narrowed to
  nothing, a catalog that failed to load) takes `flex-1` through the same chain, so it centres in the
  height that is left.
- **A tab or an accordion panel passes the height on.** `Tabs.Content` and `Accordion.Content` lay
  their content out as a flex column, so the `Tabs` root takes `flex-1`, the panel takes `flex-1`, and
  what is inside it grows like any other link. Never style a panel's inner elements from outside to
  get there.

Check every list of the app with the list emptied and with a filter that matches nothing, the lists
written by hand as well as the ones copied from a block. The state fails when it stops more than
80px short of the page bottom with nothing below it.

## Blocks to copy

The canonical blocks are `view/view-table` (rows) and `view/view-card` (cards): copy
one of them before writing a list from scratch.
