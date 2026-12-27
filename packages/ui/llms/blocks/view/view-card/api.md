# ViewCard API (`view/view-card`)

> The sections of [ViewCard](../view-card.md) this page holds in full: Building blocks, Data.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens the docs in a new tab, and the primary `Create <object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears.

### B. Controls row — `CollectionControls` (required)

One `CollectionControls` with `preferences-type="menus"` and `show-view`, bound to `propertyFilterProps` and `preferencesProps`, draws the controls row; it has no Refresh and no Download (`:show-refresh="false"`, `:show-download="false"`), and the Delete trigger goes in its `trailing` slot. Its `PropertyFilter` grows to fill the row. Status and Region are properties with `options`, in the domain's order (Active, Degraded, Inactive); Requests is `type: 'number'`, which adds `>`, `<`, `>=` and `<=`; Name is a plain property. Text typed without a property is a free-text token over the name, domain and owner. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. It takes `:show-clear="false"`, so while nothing matches its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Bulk action — `Button` (required)

An outlined medium Delete `Button` with the trash icon beside the filter acts on the selected cards. Its label counts the selection, `Delete (3)`, from `selectedCount`, and it is disabled at zero. It is the trigger of the confirmation dialog below. A list with more bulk actions keeps the most common one as a button and moves the rest into one Actions menu beside it.

### D. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` pattern adapted to a selection: a medium `ConfirmDialog` whose trigger is the Delete (n) button, titled with the count (`Delete 3 applications`, `Delete application` for one). The body stacks the warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence that lists the selected names, and the typed confirmation from `ConfirmDialog` `confirmation-phrase`: one application asks for its name, several ask for `delete` (a list of names cannot be retyped, so the confirmation is the verb), matched exactly and case-sensitive. The actions are Cancel and a danger `Delete applications` that enables only once the text matches; confirming removes the selected items and clears the selection. The typed word resets each time the dialog opens.

### E. Columns and View settings — `CollectionControls` `preferences-type="menus"` (required)

The last controls of the row, the same pair as `view/view-table`, both applying at once with no Confirm. The Columns menu, drawn by `CollectionControls`, is a `DropdownMenu` of checkbox items, one per field, that shows or hides it in the rows and the cards alike; Name is locked (Always shown). The View settings `Popover` (the sliders icon; `show-view` adds its View section) leads with View, a `ToggleGroup` of List and Cards (`preferences.view`, `list` by default); in the list it goes on with Appearance (density, column lines, row stripes, wrap lines) and Columns (resizable, movable), which the cards do not have and hide while Cards is on; Reset columns ends it in both views. `preferences.storageKey` saves every choice per list; `defaults.columns` hides Owner until someone shows it. The page size is the pagination's.

### F. List — `DataTable`, `TableCellStatus` (default view)

A `DataTable` bound with `v-bind="tableProps"` inside a flush `Card :padded="false"`, `:bordered="false"`: selectable rows, Name, Status, Domain, Region and Requests in 24h as sortable columns (Domain not sortable), the status through `TableCellStatus`, the domain in `bdi`, the request count in compact notation. `DataTablePagination` sits in its `#pagination` slot.

Every row and card names the application with the same part (`parts/application-name.vue`): the glyph and the name. In the list the glyph stands alone at `text-body-lg`, `--spacing-xs` from the name, so it lines up with the other cells of the row; the card header sets `framed`, which puts it in a 32px tile (`--bg-surface-raised`, a `--border-muted` hairline, `--shape-control` corners). With `applicationHref` set (a function from the record to its page address), the name is a link to the application page in both views: a `TableCellLink` in default text that wraps onto two lines, underlined on hover, with the focus ring; left out, the name is plain text. The glyph is the colour logo of the application's framework preset (`framework`: `next`, `vue`, `astro`, `react` and the rest of `frameworks.ts`), or the monochrome application glyph `az az-applications` when it has none or the preset has no logo. The glyph is decorative (`aria-hidden`, the framework name as its `title`), so the row's and the card's checkbox are named by the application name alone. Add a preset to `frameworks.ts` with its whole class (`az-color az-<name>`); never build the class from the preset at runtime.

### G. Cards — `CardList`, `StatusIndicator` (the Cards view)

`CardList` bound with `v-bind="cardListProps"` (one page of items, the selection mode and the selected keys) and an `aria-label` naming the collection. The `header` slot names each card with the application name part above. The name is the card's only link: it opens the application page, while the rest of the card stays a selectable surface. Hovering anywhere on the card fills it with `--bg-hover` and underlines the name (`group-hover/card-list-item:underline`); at rest the name has no underline. The tile, the name and the checkbox share one centre line; the default slot lists the visible fields as a `dl` of label and value pairs, in the order the preferences set. Status is a `StatusIndicator` with the same severity on every card (success, warning, neutral); the domain is isolated in `bdi`; the request count uses compact notation with tabular numerals. Each card has a checkbox labelled by its name, and a visible Select all items sits above the grid; the selection is a set of keys, so it survives paging and sorting. Four cards a row in a wide container, down to one in a narrow one, through container queries.

### H. Pagination — `Pagination` (the Cards view)

`Pagination` bound with `v-bind="paginationProps"` sits below the cards and carries the page, the total and the page size from the preferences. It hides when nothing matches.

### I. No matching applications — `ListState`, `Button` (required)

When `status` is `no-match`, the `#empty` slot of the `DataTable` or the `CardList` holds (`parts/applications-no-match.vue`) a medium no-match `ListState` with "No matching applications", one sentence, and a secondary small Clear filters `Button` bound to `clearFilters` in its `no-match-actions` slot. The heading and the filter tokens stay, so the user can see and undo what hid the cards.

### J. Empty listing and load failure — `Card`, `EmptyState`, `Alert`, `Button` (required)

When `error` is set, a danger `Alert` with that message and Try again (which emits `retry`) takes the cards' place. When `status` is `empty`, the cards and the pagination give way to a flush `Card :padded="false"` holding a medium `EmptyState`, as view-table does, with the module glyph, one sentence, and the primary medium `Create <object>` with the heading's label. The heading and the controls row stay; the heading hides its own Create while the list is empty, so the empty state owns the only call to action.

## Data

The block takes its records through props and emits every action; it fetches nothing. `CardViewApplication` and `CardViewProps` are exported from `view-card.vue`, and `sample.ts` holds the applications the preview and the variants pass. With `applications` left out the list is empty, never a sample. The filter and the page live in the URL; the view, the appearance and the visible fields are saved per account in `localStorage`.

| Prop | Type | What it does |
| --- | --- | --- |
| `applications` | `CardViewApplication[]` | The cards; the filter, the selection and the pages run on them in the browser. Pass `[]` for an account with none. |
| `loading` | `boolean` | A request is in flight. With no cards it is the first load (the controls disable, `CardList` shows placeholder cards); with cards a refresh. |
| `error` | `string` | Why the load failed, shown in the danger `Alert` with Try again that replaces the cards. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `applicationHref` | `(application) => string` | Builds the address of an application's page; set, the name in every row and card is a link to it. |
| `labels` | `CardViewLabels` | Copy that replaces the English defaults, key by key. |

Each `CardViewApplication` may carry `framework`, the preset it builds with (`next`, `vue`, `astro`): the row and the card show that framework's logo, and an application without one shows the application glyph.

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create application, in the heading, or in the empty card while the list is empty. |
| `retry` | `(event)` | Try again in the error alert. |
| `delete` | `(event, applications)` | The delete dialog was confirmed; the selected cards are already gone from view. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { useApplications } from '@/api'
  import ViewCard from './view-card.vue'

  const { data, pending, error, refresh } = useApplications()
  const loadError = "Could not load the applications. Check your connection and retry."
</script>

<template>
  <ViewCard
    :applications="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    @retry="refresh"
  />
</template>
```

Then you may delete `sample.ts` with the variants: the page imports neither.
