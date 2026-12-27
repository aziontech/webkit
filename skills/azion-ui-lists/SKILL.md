---
name: azion-ui-lists
description: The list page on @aziontech/ui, the one shape every resource index takes. Use when you build or review an index, a list, a card view or an "all X" page, add filtering to a table, or when filters differ between pages, the table jumps to an empty page after filtering, or search and filters fight. Covers the page skeleton, useCollection in client and server mode, which columns become filter properties, empty against no-match, the state in the URL, saved preferences, and selection with bulk actions.
status: active
last_updated: 2026-12-27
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
properties**. [Tables](../azion-ui-tables/SKILL.md) owns what happens inside the `DataTable`: the column
model and the cell recipes. This pattern owns everything around it: the page's structure, the controls
row, and the state that connects them.

Find the components named here through the `azion-ui` MCP (`suggest_component` / `get_component`) or
`node_modules/@aziontech/ui/catalog.json`.

## How to use

- Build any index page in this conversation to the shape below, starting from a block: `view/view-table`
  (rows) or `view/view-card` (cards).
- `/azion-ui-lists <file>`: review that page against the patterns; per gap report the exact line/element
  (quoted), which pattern it breaks (one sentence), and the concrete fix.

## When to invoke

- Building any "all X" / resource index / management list page.
- Adding filtering to an existing table, or being asked "how do I filter this".
- Reviewing a page whose controls row has grown a third `Select`.
- The user says the filters look different from the other pages, the table jumps to an empty page after
  filtering, or the search and the filters fight each other.

## The page, top to bottom

1. **The page body**, in the app layout's default slot (no `<main>`): `layout-boundary`, then a column.
2. **The heading**: a `PageHeader` with `size="medium"`, the module's name, one line of purpose and the
   create action in `#actions`.
3. **One band** at the group step (`--layout-group-gap`) that holds the controls and the rows they
   narrow:
   - the controls row, `CollectionControls`: `PropertyFilter`, Refresh, Download CSV, then the
     preferences, always last;
   - the card: `Card :padded="false"` around `DataTable :bordered="false"`, or a `CardList`.
4. **The `SelectionBar`**, only while something is selected, docked at the bottom.

The state of the band is one `useCollection` call (`@aziontech/ui/use-collection`):

- **Client mode**: pass `items`. Filtering, sorting and paging run in memory.
- **Server mode**: pass `fetch`, from the first line, for a list the API pages.

It returns `tableProps` for `DataTable`, `propertyFilterProps` and `preferencesProps` for the controls,
`paginationProps` for the pagination and `cardListProps` for `CardList`.

## Empty is not no-match

| `status` | What the page shows |
| --- | --- |
| `loading` | skeleton rows on the first load; the rows stay on every later one |
| `empty`, first-level module with ways to start | `state/state-first-use` in the table's place |
| `empty`, any other list | the heading and the controls, and a card with an `EmptyState` and the create action |
| `no-match` | the table's no-match state with **Clear filters**; heading, tokens and column headers stay |
| `error`, no rows | a `ListState` with `error` and Try again in the table's place |
| `error`, rows on screen | a danger `Alert` above the table; the rows stay |
| `ready` | the rows |

**An empty table fills the page**: the card reaches the bottom edge with the state centred in it. With
rows, the card is as tall as its rows.

## Read next

| You are about to | Read |
| --- | --- |
| Write the page: heading, controls row, card, and the empty state that fills the page | [The list page skeleton](references/page-skeleton.md) |
| Bind `useCollection`, export, keep the filter in the URL, save preferences, or show cards | [The collection: useCollection](references/collection.md) |
| Connect a list its API filters and pages | [Server mode](references/server-mode.md) |
| Choose the filter properties and their operators | [The property filter](references/property-filter.md) |
| Render the empty, no-match or failed state | [Empty, no match and failed](references/empty-and-no-match.md) |
| Add a selection or bulk actions | [Selection and bulk actions](references/selection.md) |

## Hard rules

- **Every list runs on `useCollection`.** No loose `ref`s for filter, sort, page or selection, no
  `computed` that filters rows outside the table, no `watch` that rewinds the page: the composable does
  all three.
- The controls row and the table are **one band** at the group step: never a section step between the
  filter and the rows it narrows.
- A first-level module index **opens with a `PageHeader`** (`size="medium"`) carrying the create action,
  never the controls row.
- **Every heading action is `medium`; the create action is the one `primary`, the rest `outline`.** The
  whole controls row is `medium` too (`azion-ui/consistent-header-action-size`).
- `Card :padded="false"` + `DataTable :bordered="false"`: never a padded card around a bordered table.
- **One `PropertyFilter`** narrows the list: no row of Selects, no separate search field beside it, no
  badged funnel button.
- **Every enumerable column is a property with `options`**; a number or a date carries its `type`; a
  reference offers names, never an ID typed as text.
- **The filter offers only what the server applies**: no property, operator, Match any, free text or sort
  the endpoint ignores.
- The preferences are the **last** control of the row.
- **Bulk actions live in `SelectionBar`**, rendered with `v-if` on the count as the last child of the
  page column, docked to the bottom on the inverted surface: never a selection row drawn by hand in the
  table toolbar or the controls band.
- **`empty` and `no-match` render different states**, and `no-match` always offers Clear filters.
- **An empty list fills the page.** The section grows on `empty`, on `no-match` and on a failed load with
  no rows, and a component of the app that wraps the list is a link of the chain like any wrapper.
- **A refresh or a failed fetch keeps the rows** already on screen.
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
          propertyFilterProps on a PropertyFilter, tableProps on the DataTable

✗ ConnectorsList.vue:22
  quoted: <EmptyState title="Create your first connector" /> in the #empty slot
  rule:   a filtered-to-nothing list is no-match, not empty
  fix:    branch on status: 'empty' → first-use state; 'no-match' → a ListState with
          filtered bound to filtersActive, no-match "No connectors match these filters" and
          Clear filters bound to clearFilters in #no-match-actions
```

Close with `List sound` or `N gaps — fix before polish`.

## References

- [Showing API data](../azion-ui-api-data/SKILL.md): server-owned lists, the default order, a new item on
  the first page, and reference columns rendered by name.
- [Tables](../azion-ui-tables/SKILL.md): the `DataTable`, the column model and the cell recipes inside the
  card.
- [Navigation](../azion-ui-navigation/SKILL.md): the shell the page sits in and how its nav row is
  activated.
- [Loading, empty and error states](../azion-ui-states/SKILL.md): the loading skeleton, the error alert,
  and the empty vs no-match states.
- [Interface text](../azion-ui-microcopy/SKILL.md): property labels, the empty-state sentences, the filter
  placeholder.
- Resolvable through the MCP or the catalog: `useCollection`, `CollectionControls`, `PropertyFilter`,
  `CollectionPreferences`, `DataTable`, `CardList`, `Pagination`, `Card`, `EmptyState`, `Button`.

## How to check it works

- Every hard rule above holds.
- One `useCollection` call holds filter, sort, page, selection and preferences; `tableProps` /
  `cardListProps`, `propertyFilterProps` and `preferencesProps` are bound from it.
- A server list passes `fetch` and forwards `signal` to the request.
- The list emptied, and a filter that matches nothing, both reach the bottom of the page.
- `url: true` (or a router adapter) on any list someone will share or reload.
- The naming column is locked in the preferences.
- The bulk action counts the selection; "Select all N items" uses `selectAllMatching` in the `#start`
  slot of the bar.
- Verified in both themes with `/azion-ui-verify`.
