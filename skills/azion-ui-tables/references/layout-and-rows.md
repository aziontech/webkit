# Layout, long lists and row order

Where a table scrolls, how it fills an empty page, what it does in a narrow box, and the row options.

## Page scroll or internal scroll

A list page grows with its rows and the page scrolls; the table takes no `max-height`. A table that
fills a full-height workspace, a pane or a drawer scrolls its own **body** while the toolbar and the
column headers stay pinned. Do that with a height chain, not a fixed pixel height:

```vue list-page.vue
<section class="flex min-h-0 flex-1 flex-col">
  <Card :padded="false" class="h-full">
    <template #default>
      <DataTable :data="rows" :columns="columns" max-height="100%" class="h-full" />
    </template>
  </Card>
</section>
```

`min-h-0` on the flex parent (so it can shrink), `h-full` down the chain (`Card`, then `DataTable`), and
`max-height="100%"` on the `DataTable`: the body scrolls inside, the toolbar and column headers don't move.

## Empty, no match and failed: the state fills the table

While a state replaces the rows (empty, no match, a failed load; never loading), `DataTable` sets
`data-empty` on its root and grows to the height its flex column parent gives it: the column headers stay
at the top, the pagination band at the foot, and the state centres in the space between. In a parent
with no height the table keeps its content height, so nothing changes where the page does not pass one.

A page whose main content is the table passes the height: every wrapper from the page root down is a
flex column with `flex-1`, and the section around the `Card` grows only while the list is empty, so a
short list never stretches ([List pages](../../azion-ui-lists/SKILL.md)):

```vue list-page.vue
<section
  :data-empty="empty || undefined"
  class="flex min-h-0 flex-col data-[empty]:flex-1"
>
  <Card :padded="false" class="flex-1">
    <template #default>
      <DataTable v-bind="tableProps" :bordered="false" />
    </template>
  </Card>
</section>
```

`empty` is `status === 'empty' || status === 'no-match'` from `useCollection`, or a failed load
with no rows, and false while loading.

## Narrow boxes — the grid scrolls sideways; stacked rows are opt-in

On a phone, in a drawer or in one pane of a split view, a console table keeps its grid and scrolls
sideways inside its own viewport (the page never scrolls sideways). This is the default and what the
Azion console does on an iPhone: the reader keeps the column headers and compares rows across them.

```vue list-page.vue
<DataTable :data="rows" :columns="columns" row-key="id" />
```

`stackable` opts a data-driven table into **stacked rows**: below `--container-lg` (552 px) of its own
box it sets `data-stacked` and renders each row as a card. The checkbox, the principal column and the
actions share the first line, and every other column becomes a line of **label · value** (the column
`label` or `header`). The column headers stay in the DOM, visually hidden, for screen readers.

- Set `stackable` only for a short list read one record at a time on a narrow, phone-first surface (a
  marketing listing, a summary list in a side panel). Never on a resource index, a deployments list, a
  log or anything compared across columns.
- With `stackable`, keep `principal: true` on the column that names the row (it is the card title) and
  give a column `label` when its `header` is a slot, so the stacked line has a label.
- The toolbar is a container too (`@container/table`): below `@md` of the table the toolbar slot
  drops under the title and wraps. Keep `TableSearch` `flex-1` so it takes the free line.
- A hand-composed table (`Table.Header` / `Table.Row` without `columns`) never stacks.

## Thousands of rows — `virtual`

A table that must show every row at once (a log, an export preview) with more than a few hundred rows
sets `virtual`: only the rows in view (plus 8 above and below) render, the rest are space, so 10,000 rows
mount and scroll fast. The viewport scrolls within `max-height` (40rem when unset); a row counts 48 px
until the first row is measured. The root keeps `aria-rowcount` and every row its
`aria-rowindex`. A paged list does not need it: page instead.

```vue logs-page.vue
<DataTable :data="logLines" :columns="columns" virtual max-height="32rem" />
```

## Density, wrapped lines and stripes

`density="compact"` shrinks the body rows, `wrap-lines` lets cell text (and any `truncate` inside a
cell) wrap instead of ellipsizing, `striped` shades every other body row. They are the person's choice,
not the page's: let `CollectionPreferences` set them through `useCollection` instead of hard-coding them.

## Selection in a narrow box

In the stacked layout (`stackable`) the column headers are hidden, so the table renders a visible,
labelled **Select all rows** checkbox above the stacked rows. Nothing to configure; do not add your own.

## Order that matters — `reorderable`

When the order of the rows **is** the data (rules that run top to bottom, a fallback list, steps), set
`reorderable` and bind `v-model:data`. Each row gets a grip: drag it, or focus it and press Arrow Up,
Arrow Down, Home or End. Every move is announced (`Moved Block unknown bots to position 2 of 5.`),
focus stays on the moved row's grip, and the table emits `reorder` with `{ from, to, row }` for the
save call.

```vue rules-page.vue
<DataTable
  v-model:data="rules"
  :columns="columns"
  row-key="id"
  reorderable
  aria-label="Rules, in the order they run"
/>
```

- Reordering a sorted view means nothing, so the grips lock while a sort is applied and say why.
  Do not offer a sort on a table whose order is the data.
- Save the order the way the rest of the screen saves (a `SaveBar`, or at once with the async-submit
  toast), not silently on every move.
- Name the table after the order (`Rules, in the order they run`), so the position in each grip's
  name has a meaning.
