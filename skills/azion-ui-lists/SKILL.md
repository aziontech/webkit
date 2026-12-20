---
name: azion-ui-lists
description: The list page — the one shape every resource index takes on @aziontech/ui, and the collection model behind it. Every list runs on `useCollection` (`@aziontech/ui/use-collection`), in client mode (in-memory items) or server mode (a `fetch` that returns one page and the total) — it owns the text and property filters, sorting, pagination, selection across pages, the empty vs no-match states, the filter, sort and page in the URL and the saved preferences, and hands back props to bind on `Table`, `Pagination`, `PropertyFilter`, `CollectionPreferences` and `CardList`. Fixes the page skeleton (shell → page heading carrying the create action → controls row with the PropertyFilter and CollectionPreferences → card-wrapped Table, or CardList), which columns become filter properties, and the two empty states. Use when building or reviewing any resource index, list, card view or "all X" page. The page-level companion to /azion-ui-tables (which owns the Table and its cell recipes).
status: active
last_updated: 2026-12-20
scope: general
enforced_by: [azion-ui-prefer-over-custom, azion-ui-component-states, azion-ui-styling, ui-verify, review]
---

# Skill: azion-ui-lists

## Purpose

A product's list pages are the screens people spend the most time on and the ones that drift the fastest.
Each one is built by whoever needed it, so one index puts a row of Selects above the table, the next hides
the same job behind a badged funnel button, a third filters in the page and pages in the table so a filter
lands on an empty page 4, and none of them keep the filter when the link is shared or remember the page
size someone picked yesterday.

They are all the same page, and they all hold the same state. This pattern fixes that page: **one
skeleton**, **one collection model** (`useCollection`), and **one rule for which columns become filter
properties**. [Tables](../azion-ui-tables/SKILL.md) owns what happens inside the `Table`: the column model and the cell
recipes. This pattern owns everything around it: the page's structure, the controls row, and the state
that connects them.

Find the components named here through the `azion-ui` MCP (`suggest_component` / `get_component`) or
`node_modules/@aziontech/ui/catalog.json`.

## How to use

- [List pages](../azion-ui-lists/SKILL.md): build any index page in this conversation to the shape below.
- `/azion-ui-lists <file>`: review that page against the patterns; per gap report the exact line/element
  (quoted), which pattern it breaks (one sentence), and the concrete fix.

Related: [Tables](../azion-ui-tables/SKILL.md) (the Table, columns, cells) · [Navigation](../azion-ui-navigation/SKILL.md) (the app shell the page sits
in) · [Loading, empty and error states](../azion-ui-states/SKILL.md) (the empty and loading states a filtered list must render) ·
[Interface text](../azion-ui-microcopy/SKILL.md) (field labels, the empty-state sentence).

## When to invoke

- Building any "all X" / resource index / management list page.
- Adding filtering to an existing table, or being asked "how do I filter this".
- Reviewing a page whose controls row has grown a third `Select`.
- The user says the filters look different from the other pages, the table jumps to an empty page after
  filtering, or the search and the filters fight each other.

---

## 1. The list page, one shape

A heading, then one band holding the controls and the rows they narrow, and nothing else. The state of
the band is one `useCollection` call:

```vue list-page.vue
<script setup>
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import DataTable from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  const { tableProps, propertyFilterProps, preferencesProps, status, clearFilters } = useCollection(
    {
      items: applications, // client mode; server mode passes `fetch` instead
      columns,
      propertyFiltering: { properties },
      pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] },
      preferences: { storageKey: 'applications-table' },
      url: true
    }
  )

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
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                placeholder="Filter applications"
                aria-label="Filter applications"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <!-- Refresh · Download CSV · then the preferences, always last -->
              <CollectionPreferences v-bind="preferencesProps" />
            </div>
          </header>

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
                  v-bind="tableProps"
                  :bordered="false"
                  @row-click="open"
                >
                  <template #empty>
                    <!-- status === 'no-match' here; 'empty' renders state-first-use instead (section 4) -->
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

**A first-level module index opens with a `PageHeader` (`@aziontech/ui/page-header`), and the module's
create action lives in it.** `ConsoleLayout` passes no breadcrumb on a first-level page; the trail
starts at the **second** level ([Navigation](../azion-ui-navigation/SKILL.md)), so the heading is the only place the module's
name appears. Title, one line of what the module is, `size="medium"`, and the create button in
`#actions`. The page is only a body in the layout's default slot: it sets its own `layout-boundary` and
column, and renders no `<main>` ([Page layout](../azion-ui-layout/SKILL.md)).

**One height in the heading, colour for emphasis.** Every action in the `PageHeader` actions slot is
`size="medium"` (32px), the create action included: buttons side by side share one height
(`/azion-ui-quick-cleanup`, control size rhythm). The create action stands out by colour, `variant="primary"`;
Documentation and any other action stay `variant="outline"`. The controls row below is `medium` too.
What the page is _for_ reads first because it is the one primary button, not because it is taller.

**Where each action goes.** The page's create action is the heading's. An action on the **selection** (a
bulk operation over the selected rows) goes in the `SelectionBar` docked at the bottom of the list
(section 6, The selection bar), never in the controls row. Never move the create button onto the
controls row. The label reads `Create <object>` for a list the sidebar routes to,
`Add <object>` for a list that is a tab inside a resource ([Interface text](../azion-ui-microcopy/SKILL.md)).

**The controls and the table are ONE band**, joined by the group step (`--layout-group-gap`), not the
section step. Pushing the filter a full section step away from the rows it narrows is the single most
common version of this page done wrong.

**The card is unpadded and the table is unbordered** (`:padded="false"` + `:bordered="false"`), so the card
frames the table edge to edge.

**An empty table fills the page.** When the list has no rows to show (`empty` or `no-match`), the card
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

- **The condition counts every state with no rows.** Grow on `status === 'empty' || status === 'no-match'`,
  never while loading. A page whose `empty` means only first use (it swaps the table for the first-use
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
written by hand as well as the ones copied from a block. The styled visual suite does it for every
block state and for the demo lists with a filter that matches nothing
(`apps/visual/tests/empty-fill.spec.ts`): it fails when a state stops more than 80px short of the page
bottom with nothing below it.

The canonical blocks are `view/view-table` (rows) and `view/view-card` (cards): copy
one of them before writing a list from scratch.

---

## 2. `useCollection` is the default for every list

A list is a set of items plus five pieces of state (filter, sort, page, selection, preferences) and
every page that keeps them in loose refs gets one of them wrong (a filter that leaves you on page 4, a
selection that forgets the other pages, a sort the URL does not carry). `useCollection` holds all five
and returns props for every component that shows them:

| Return                | Bind on                 | Carries                                                                                           |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------------- |
| `tableProps`          | `Table`                 | one page of rows, ordered/visible columns, sorting, pagination, selection, density, wrap, stripes |
| `paginationProps`     | `Pagination`            | page, total, page size and its options                                                            |
| `propertyFilterProps` | `PropertyFilter`        | the query, the properties, the match count                                                        |
| `filterProps`         | `Input`                 | free text only (`v-model`), for a list too small for properties                                   |
| `preferencesProps`    | `CollectionPreferences` | the saved preferences, the columns, the page sizes                                                |
| `cardListProps`       | `CardList`              | one page of items, the selection mode and keys                                                    |

Plus `status`, `totalCount`, `selectedCount`, `selectedItems`, `allMatchingSelected`, and the actions
(`setQuery`, `clearFilters`, `setPage`, `selectPage`, `selectAllMatching`, `clearSelection`, `refresh`, …).

**Client mode**: pass `items` (an array, ref or getter). Filtering, sorting and paging run in memory.

**Server mode**: pass `fetch` instead. It receives `{ filteringText, filter, sort, page, pageSize,
signal }` and resolves `{ items, total }`; the composable tracks `loading` and `error`, debounces the
text (`filtering.debounce`, 300 ms), aborts the previous request through `signal` when a newer one
starts, and ignores a late answer. The page passes the query straight to its API.

**Export**: give `exportItems` to `TableExportButton` (`<TableExportButton :rows="exportItems" />`), so the
export writes every match, not the one page the Table holds. In client mode that is the matching items; in
server mode pass `exportAll` (it receives `{ filteringText, filter, sort, scope }` and resolves every
item to write), or the export holds the loaded page only. `exportItems(scope?)` returns the same rows
for a custom export. A Download CSV button outside the Table calls
`tableEl.value.exportCsv({ rows: await exportItems() })`.

```js list-page.vue
const { tableProps, paginationProps, exportItems } = useCollection({
  fetch: ({ filter, sort, page, pageSize, signal }) =>
    api.listApplications({ filter, sort, page, pageSize }, { signal }),
  columns,
  propertyFiltering: { properties, showOperations: false },
  pagination: { pageSize: 25 },
  selection: {}
})
```

### Server mode contract

A list the API pages is server mode from the first line; it is not a client list to convert later.
The blocks' samples filter in memory, and what the filter may offer in server mode is decided by
what the server applies.

- **`fetch` maps the query to the API's parameters and resolves `{ items, total }`.** `filter` is
  `{ tokens, operation, groups? }`; a token is `{ propertyKey?, operator, value }`, and a token with
  no `propertyKey` is free text. `sort` is `[{ id, desc }]`. `page` starts at 1. `total` is the
  count that matches the filter, not the length of the page.
- **Offer only what the server applies.** A filter the request drops is a list that lies.
  - A property is listed only when the endpoint filters that field, and its `operators` are limited
    to the ones the endpoint has (`operators: ['=']` for an exact match, `[':']` for contains).
  - The API cannot combine filters with OR: set `propertyFiltering.showOperations: false` on
    `useCollection` (it reaches `PropertyFilter` through `propertyFilterProps`), so Match any is
    not offered and the tokens stay AND.
  - The endpoint has no free-text search (or ignores its `search` parameter): set
    `propertyFiltering.freeText: false`, so text without a property is not accepted. Where it has
    one, send the free-text tokens to it.
  - Every token on screen is in the request. A second token on one property is a second
    condition, never a silent replacement of the first.
  - A column is `sortable` only when the endpoint orders by it.
- **`loading` is true during every fetch**, the first and each later one (a filter, a sort, a page,
  `refresh`), and `status` is `'loading'` for all of them. The rows of the last answer stay in
  `tableProps.data` meanwhile, but `tableProps.loading` is true too, so a bare
  `v-bind="tableProps"` draws skeleton rows on every fetch. Keep the rows while refreshing
  ([Tables](../azion-ui-tables/SKILL.md), Refresh): give the table's `loading` only to a fetch with
  no rows yet (`:loading="loading && !items.length"` after the `v-bind`) and spin the Refresh
  button on the others. Do not swap the table for a skeleton on `status === 'loading'`.
- **A failed fetch keeps the last rows.** `error` is set, `status` is `'error'`, and the rows of the
  last good answer are still in `tableProps.data`. With no rows, a `ListState` with `error` takes the
  table's place and draws Try again; with rows on screen, a danger `Alert` sits above the table and
  the rows stay (Tables, Refresh, rule 6).
- **Empty and no-match come from `total` and the filter.** `total: 0` with no token and no text is
  `'empty'` (first use or the empty card, section 4); `total: 0` with a filter is `'no-match'`
  (Clear filters). An
  answer the API gives as `204` or without a results array is `{ items: [], total: 0 }`, not an
  error.
- **The composable debounces the text** (`filtering.debounce`, 300 ms), aborts the previous request
  through `signal` and ignores a late answer; forward `signal` to the request and add no debounce
  or request counter of your own.
- **Export needs `exportAll`**; without it Download CSV writes the loaded page only.
- **A reference column is still a name.** A page of rows resolves its references in one batched
  request per referenced resource ([Showing API data](../azion-ui-api-data/SKILL.md)).

The table stays a renderer: `tableProps` sets `manualSorting` and `manualFiltering`, and
`<DataTablePagination v-bind="paginationProps" manual />` in the DataTable `pagination` slot pages it (`manual`:
the table renders the one page it is given). Never also pass `:data`, a non-manual `DataTablePagination` or a
`TableSearch` `v-model` by hand beside it.

---

## 3. The property filter — the columns decide the properties

One `PropertyFilter` replaces the search field and every per-column Select. Typing suggests a property,
then an operator, then a value; each choice is a removable token (`Status = Active`); text typed without
a property is a free-text token that searches every text field. The page declares the properties:

```js list-page.vue
const properties = [
  { key: 'name', label: 'Name' },
  {
    key: 'status',
    label: 'Status',
    options: [{ value: 'Active' }, { value: 'Inactive' }]
  },
  { key: 'owner', label: 'Author', options: owners.map((value) => ({ value })) },
  { key: 'requests', label: 'Requests', type: 'number' }
]
```

**Which columns become properties:**

- **Enumerable column: a property with `options`.** Status, type, environment, runtime, author. Options
  are suggested and printed by label in the token.
- **Number or date column: a property with `type: 'number'` / `'date'`**, which offers `>`, `<`, `>=`,
  `<=` as well as `=` and `!=`.
- **Reference column (another resource: the organization, the assignee): a property whose values
  come from `loadValues`**, the `PropertyFilter` prop that fetches the values for the typed text. The
  suggestion and the token print the name, the query keeps the ID; nobody types an ID into a filter.
  It is the filter form of the searchable picker in [Forms](../azion-ui-form/SKILL.md) (Pick the control from the kind of value).
- **Date column on a time-ordered list: a `DateRangePicker` next to the filter** when the period is
  the main question (logs, activity, invoices); a `type: 'date'` property when it is one filter among
  many. Never a text token holding an ISO date.
- **Free-text column: a plain property** (name, domain); the free-text token covers it too, so keep
  only the ones people name ("Name contains api").
- **A column with two values that are never both interesting: nothing.**
- A property does not have to be a column: "Author" can be the avatar on the Last Modified cell.

**Order the options the way the domain does**, not alphabetically, when the domain has an order
(Production · Staging · Development).

Tokens combine with **Match all** (and) by default; **Match any** (or) appears with two tokens or more.
Bind `totalCount` (it comes in `propertyFilterProps`) so the count is announced after each change.

---

## 4. Empty is not no-match

`status` is `loading`, `error`, `empty` (the source has no items), `no-match` (filters hide every item) or
`ready`. They need different screens, and only the composable knows which one it is:

- **`empty`**: the unfiltered source has no items. Which screen depends on the list, never on whether
  the account ever had one (the app cannot tell a first visit from a list emptied by deletion):
  - **A first-level module list** (the rail routes to it) with ways to start: `state/state-first-use`
    in the table's place. The heading stays with Documentation only (the create actions are the
    block's methods), and the controls row goes, since there is nothing to narrow.
  - **Any other list** (a list tab inside a resource, a settings list, a module with one way to
    create): keep the heading and the controls, and show a flush `Card` with a medium `EmptyState`
    and the create action instead of the table; the heading hides its own Create meanwhile.
- **`no-match`**: the filters hide everything: the table's own no-match state, drawn by the shared
  `ListState` (a composed `Table` takes `no-match` and `filtered`; a `DataTable` places
  `DataTableEmpty` with `no-match`, which adds **Clear filters**), titled "No matching applications",
  one sentence; the heading, the filter tokens and the table header stay. When the filters live
  outside the table (`useCollection`), the table's `#empty` slot holds a `ListState` with
  `filtered` bound to `filtersActive` and a **Clear filters** button bound to `clearFilters` in its
  `#no-match-actions` slot; a list that is not a table places the same `ListState` under its rows.
  Never an `EmptyState` placed by hand for it.
- **`error`**: with no rows, a `ListState` with `error` in the table's place, its `retry` bound to
  `refresh`, the heading and the controls kept; with rows on screen, a danger `Alert` above the table
  and the rows kept ([Loading, empty and error states](../azion-ui-states/SKILL.md)).

---

## 5. Filters in the URL, preferences saved

- **`url: true`** keeps the text (`q`), the tokens (`filter`, `op`), the sort (`sort=-requests,name`),
  the page (`page`) and the page size (`size`) in the query string through `history.replaceState`, and
  reads them back on load and on back/forward. Other query keys are left alone. Two lists on one page
  pass `url: { prefix: 'domains.' }`. With Vue Router, pass `url: { adapter: routerAdapter(useRouter()) }`
  (`routerAdapter` from `@aziontech/ui/use-collection`), which also works during server rendering.
- **`preferences: { storageKey }`** saves the page size, the visible columns and their order, wrapped
  lines, striped rows, density and the widths of the columns someone resized in `localStorage` under
  that key, read after mount so server and
  client render the same first page. `defaults.columns` hides columns until someone shows them.
- `CollectionPreferences` edits a draft and confirms it; it is the only place those settings change.
  Lock the column that names the row (`hideable: false` on the column shows it `locked` in the panel).

---

## 6. Selection across pages

`selection: {}` (multi) or `selection: { mode: 'single' }`. Selection is a set of keys (`itemKey`, `id` by
default), so it survives paging, sorting and filtering (a filter drops the keys it hides unless
`keepSelection: true`).

- The table's header checkbox (and the visible **Select all rows** above stacked rows) selects the
  **current page**.
- After the page is selected, offer **Select all N items** bound to `selectAllMatching()`: in client mode
  it selects every match; in server mode it sets `allMatchingSelected`, counts `totalCount` minus the
  rows unticked since, and the bulk action sends the query instead of a list of keys.
- The bulk action's label counts the selection (`Delete (3)`) and is disabled at zero.

### The selection bar

The bulk actions live in `SelectionBar` (`@aziontech/ui/selection-bar`), never in a row drawn by hand
in the table toolbar. It docks to the bottom of the scroll region on the inverted surface with a large
shadow, so the count and the actions stay in reach while the reader scrolls and picks rows.

```vue
<SelectionBar
  v-if="selectedKeys.length"
  :count="selectedKeys.length"
  @clear="selectedKeys = []"
>
  <template #start>
    <Button
      v-if="canSelectAll"
      :label="`Select all ${totalCount} items`"
      variant="ghost"
      size="small"
      @click="selectAllMatching"
    />
  </template>
  <template #actions>
    <Button
      label="Move"
      icon="az az-arrow-right-left"
      variant="outline"
      size="small"
    />
  </template>
</SelectionBar>
```

- Render it with `v-if` on the count, as the **last child of the page column** (or of the pane the list
  scrolls in). It sticks to the bottom of that region, sits at the bottom of a short list too
  (`margin-top: auto` in a column that fills the region), and takes its own space at the end of a long
  one, so it never covers the last row or the pagination.
- The bar shows the count and Clear selection itself; pass `count` and handle `clear`. `Select all N
  items` goes in `#start`; the actions in `#actions`, `size="small"`, each naming what it does to the
  selection. An action that does not apply takes `disabledReason`; a destructive one opens a
  `ConfirmDialog` that repeats the count.
- Do not restyle it: the inverted surface is the contrast with the canvas in both themes, and the
  buttons inside read on it without classes of their own.
- After the action runs, clear the selection (the bar unmounts) and confirm in a toast, which stacks
  above the bar.

---

## 7. CardList — the same collection, as cards

When items are recognised by a few fields or a picture rather than compared column by column, render
`CardList` (`@aziontech/ui/card-list`) with `cardListProps` and a `Pagination` with `paginationProps`. The same
`useCollection` call drives it; the preferences panel then offers `sections: ['page-size', 'columns']`,
the "columns" being the fields each card shows. Name each card in the `header` slot with a link to the
item. Four cards a row in a wide container, one in a narrow one: the grid uses container queries.

---

## Hard rules

- **Every list runs on `useCollection`.** No loose `ref`s for filter, sort, page or selection, no
  `computed` that filters rows outside the table, no `watch` that rewinds the page: the composable does
  all three.
- The controls row and the table are **one band** at the group step: never a section step between the
  filter and the rows it narrows.
- A first-level module index **opens with a `PageHeader`** (`size="medium"`) carrying the create action.
- **Every heading action is `medium`; the create action is the one `primary`, the rest `outline`.** The whole controls row is `medium` too (`azion-ui/consistent-header-action-size`).
- `Card :padded="false"` + `Table :bordered="false"`: never a padded card around a bordered table.
- **One `PropertyFilter`** narrows the list: no row of Selects, no separate search field beside it, no
  badged funnel button.
- `CollectionPreferences` is the **last** control of the row.
- **Bulk actions live in `SelectionBar`**, rendered with `v-if` on the count as the last child of the
  page column, docked to the bottom on the inverted surface: never a selection row drawn by hand in the
  table toolbar or the controls band.
- **`empty` and `no-match` render different states**, and `no-match` always offers Clear filters.
- **An empty list fills the page**: the card reaches the bottom edge with the state centred in it; with
  rows, the card is as tall as its rows.
  The section grows on `empty` **or** `no-match`, and a component of the app that wraps the list is a
  link of the chain like any wrapper.
- A list whose state matters after a reload or a shared link sets **`url: true`**; a list with
  preferences sets a **`storageKey`** unique to that list.
- **The actions menu of a row, a card or an item opens from an outlined ellipsis**: `IconButton`
  `icon="az az-ellipsis"` `variant="outline"` `size="small"`, named after its subject (`Actions for
  edge-app`, `OpenAI key options`), the way `TableCellActions` draws it in a table. A ghost ellipsis
  only sits inside a group of ghost icon buttons (a chat header, a message toolbar), where the group
  keeps one look.

## Review output

Per gap:

```
✗ ApplicationsList.vue:38
  quoted: <section class="layout-section-start flex flex-col gap-(--layout-section-gap)">
  rule:   the controls row and the table it narrows are one band, joined at the group step
  fix:    gap-(--layout-group-gap) — keep the section step for the gap ABOVE the band

✗ WorkloadsIndex.vue:71
  quoted: const visibleRows = computed(() => rows.value.filter((r) => r.status === status.value))
  rule:   every list runs on useCollection; filtering outside it loses the page rewind, the URL
          and the no-match state
  fix:    useCollection({ items: rows, propertyFiltering: { properties } }) and bind
          propertyFilterProps on a PropertyFilter, tableProps on the Table

✗ ConnectorsList.vue:22
  quoted: <EmptyState title="Create your first connector" /> in the #empty slot
  rule:   a filtered-to-nothing list is no-match, not empty
  fix:    branch on status: 'empty' → first-use state; 'no-match' → a ListState with
          filtered bound to filtersActive, no-match "No connectors match these filters" and
          Clear filters bound to clearFilters in #no-match-actions
```

Close with `List sound` or `N gaps — fix before polish`.

## References

- [Showing API data](../azion-ui-api-data/SKILL.md): server-owned lists, the default order, a new item on the first page, and
  reference columns rendered by name.
- [Tables](../azion-ui-tables/SKILL.md): the `Table`, the column model and the cell recipes inside the card.
- [Navigation](../azion-ui-navigation/SKILL.md): the shell the page sits in and how its nav row is activated.
- [Loading, empty and error states](../azion-ui-states/SKILL.md): the loading skeleton, the error alert, and the empty vs no-match states.
- [Interface text](../azion-ui-microcopy/SKILL.md): property labels, the empty-state sentences, the filter placeholder.
- Blocks: `view/view-table` (rows) and `view/view-card` (cards).
- Resolvable through the MCP or the catalog: `useCollection`, `PropertyFilter`, `CollectionPreferences`,
  `Table`, `CardList`, `Pagination`, `Card`, `EmptyState`, `Button`.

## How to check it works

- Page body (in the app layout's slot, no `<main>`) is boundary, column, heading, section, then one band holding the controls and the card.
- First-level index carries a `size="medium"` `PageHeader` with the create action in `#actions`.
- Every heading action `medium` (`azion-ui/consistent-header-action-size`); every control on the controls row `medium`.
- One `useCollection` call holds filter, sort, page, selection and preferences; `tableProps` /
  `cardListProps`, `propertyFilterProps` and `preferencesProps` are bound with `v-bind`.
- Server lists pass `fetch` and forward `signal` to the request; the filter offers no property, operator, Match any or free text the server does not apply; a refresh keeps the rows.
- Every enumerable column is a property with `options`; ordered columns carry `type`.
- `empty` and `no-match` render different states; `no-match` offers Clear filters.
- `url: true` (or a router adapter) on any list someone will share or reload.
- `preferences.storageKey` unique to the list; the naming column is locked.
- Bulk actions sit in a `SelectionBar` docked at the bottom, count the selection; "Select all N items" uses `selectAllMatching` in its `#start` slot.
- Verified in both themes with `/azion-ui-verify`.
