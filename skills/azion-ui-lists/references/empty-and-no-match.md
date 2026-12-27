# Empty, no match and failed

Which screen each `status` of the collection renders. The matrix of every state is in
[Loading, empty and error states](../../azion-ui-states/SKILL.md).

## Empty is not no-match

`status` is `loading`, `error`, `empty` (the source has no items), `no-match` (filters hide every item) or
`ready`. They need different screens, and only the composable knows which one it is.

## The list is empty

The unfiltered source has no items. Which screen depends on the list, never on whether
the account ever had one (the app cannot tell a first visit from a list emptied by deletion):

- **A first-level module list** (the rail routes to it) with ways to start: `state/state-first-use`
  in the table's place. The heading stays with Documentation only (the create actions are the
  block's methods), and the controls row goes, since there is nothing to narrow.
- **Any other list** (a list tab inside a resource, a settings list, a module with one way to
  create): keep the heading and the controls, and show a flush `Card` with a medium `EmptyState`
  and the create action instead of the table; the heading hides its own Create meanwhile.

## A filter hides every row

The filters hide everything: the table's own no-match state, drawn by the shared
`ListState` (a composed `Table` takes `no-match` and `filtered`; a `DataTable` places
`DataTableEmpty` with `no-match`, which adds **Clear filters**), titled "No matching applications",
one sentence; the heading, the filter tokens and the table header stay. When the filters live
outside the table (`useCollection`), the table's `#empty` slot holds a `ListState` with
`filtered` bound to `filtersActive` and a **Clear filters** button bound to `clearFilters` in its
`#no-match-actions` slot; a list that is not a table places the same `ListState` under its rows.
Never an `EmptyState` placed by hand for it.

## The load failed

With no rows, a `ListState` with `error` in the table's place, its `retry` bound to
`refresh`, the heading and the controls kept; with rows on screen, a danger `Alert` above the table
and the rows kept ([Loading, empty and error states](../../azion-ui-states/SKILL.md)).
