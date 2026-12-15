# ViewCard (`view/view-card`)

> A first-level list page that shows its resources as a list or as cards, the person's choice: a medium page heading with the resource name and its one-line description and the outlined medium Documentation action beside a primary medium Create application at the same height, then the controls row: a `PropertyFilter` (Name, Status, Region, Requests in 24h, or free text) that grows to fill the row, a Delete button that counts the selection and opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert`, the selected names and its typed confirmation phrase, delete), then the Columns menu (a `DropdownMenu` of checkbox items: which fields the rows and cards show, Name always shown) and the View settings `Popover`, the same pair as view-table: View (a `ToggleGroup`, List or Cards) leads it, then, in the list only, Appearance (density, column lines, row stripes, wrap lines) and Columns (resizable, movable), and Reset columns; every change applies at once. The list is a selectable, sortable `DataTable` in a flush `Card` with its pagination; the cards are a `CardList` and a `Pagination`, four a row in a wide container down to one in a narrow one. Every row and card names the application with its framework logo in a tile (the colour mark of Next.js, Vue, Astro and the other presets) or, when it has no framework, the application glyph, then its name as plain text; the status is a `StatusIndicator`, the domain is isolated in `bdi` and the request count uses compact notation. All of it runs on one `useCollection` in client mode: the filter and the page live in the URL, and the view, the appearance and the visible fields are saved per account in localStorage; the list is the default view. An account with no applications keeps the heading and the controls and shows a flush `Card` holding a medium `EmptyState` with a Create action; a load failure shows a danger `Alert` with Retry; a filter that matches nothing shows a No matching applications state with Clear filters, in both views. Laid out with the theme’s `layout-boundary`, `layout-column` and `layout-section-start` utilities. Its page-level parts are `PageHeader`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-card/view-card.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-card")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CardList](../../components/card-list.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellStatus`, [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`, `use-media-query`
- Skills: `azion-ui-lists`, `azion-ui-states`

## Asked as

card view; cards view; card list; cards list; resource cards; grid of cards; card grid page; gallery of resources; applications as cards; selectable cards; cards with filters; cards with pagination; visualização em cards; lista em cards; cartões de recursos; grade de cards; list or cards; applications list; framework icon; lista de aplicações; alternar lista e cards

The first-level index of one resource type, as a list or as cards: the list by default, the cards one choice away in the preferences. The user lands here from the sidebar to find a resource they recognise by its name and a few fields (its status, domain, region, traffic), narrow the list by those fields, open one, or select several and act on them together. One `useCollection` call holds the filter, the sort, the page, the selection across pages and the saved preferences, so the page is one heading over one band: the controls row, the list or the cards, and the pagination.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- The module the sidebar routes to lists resources people tell apart by a handful of fields or a picture rather than by comparing one column across many rows (applications, sites, images).
- Each item has a short, stable set of fields (four to six) that reads well as label and value pairs.
- Users act on several items at once (delete, move, tag) and need the selection to survive paging and filtering.
- The filtered list must survive a reload or a shared link, and each person's page size and visible fields must survive the next visit.

## When not to use

- Records compared and sorted column by column, or more than six fields per item: use `view/view-table`.
- A list nested inside one resource (a tab of a details page): use `detail/detail-resource` or `detail/detail-dns-zone`, with `Add <Module>` instead of `Create`.
- Templates to start from: use `view/view-template-browser`.
- Choosing a starting point to create from (products): use `create/create-hub` or `create/create-deploy-template`.
- Files and folders of a storage resource: use `view/view-file-browser`.
- A first-level module list whose source is empty and that has ways to start: use `state/state-first-use`, whether the account never created one or deleted them all.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens the docs in a new tab, and the primary `Create <object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears.

### B. Property filter — `PropertyFilter` (required)

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` grows to fill the controls row. Status and Region are properties with `options`, in the domain's order (Active, Degraded, Inactive); Requests is `type: 'number'`, which adds `>`, `<`, `>=` and `<=`; Name is a plain property. Text typed without a property is a free-text token over the name, domain and owner. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. While nothing matches, it takes `:show-clear="loading || propertyFilterProps.totalCount > 0"`, so its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Bulk action — `Button` (required)

An outlined medium Delete `Button` with the trash icon beside the filter acts on the selected cards. Its label counts the selection, `Delete (3)`, from `selectedCount`, and it is disabled at zero. It is the trigger of the confirmation dialog below. A list with more bulk actions keeps the most common one as a button and moves the rest into one Actions menu beside it.

### D. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` pattern adapted to a selection: a medium `ConfirmDialog` whose trigger is the Delete (n) button, titled with the count (`Delete 3 applications`, `Delete application` for one). The body stacks the warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence that lists the selected names, and the typed confirmation from `ConfirmDialog` `confirmation-phrase`: one application asks for its name, several ask for `delete` (a list of names cannot be retyped, so the confirmation is the verb), matched exactly and case-sensitive. The actions are Cancel and a danger `Delete applications` that enables only once the text matches; confirming removes the selected items and clears the selection. The typed word resets each time the dialog opens.

### E. Columns and View settings — `DropdownMenu`, `Popover`, `ToggleGroup`, `Select`, `Switch` (required)

The last controls of the row, the same pair as `view/view-table`, both applying at once with no Confirm. The Columns menu (`parts/columns-menu.vue`) is a `DropdownMenu` of checkbox items, one per field, that shows or hides it in the rows and the cards alike; Name is locked (Always shown). The View settings `Popover` (`parts/view-settings.vue`, the sliders icon) leads with View, a `ToggleGroup` of List and Cards (`preferences.view`, `list` by default); in the list it goes on with Appearance (density, column lines, row stripes, wrap lines) and Columns (resizable, movable), which the cards do not have and hide while Cards is on; Reset columns ends it in both views. `preferences.storageKey` saves every choice per list; `defaults.columns` hides Owner until someone shows it. The page size is the pagination's.

### F. List — `DataTable`, `TableCellStatus` (default view)

A `DataTable` bound with `v-bind="tableProps"` inside a flush `Card :padded="false"`, `:bordered="false"`: selectable rows, Name, Status, Domain, Region and Requests in 24h as sortable columns (Domain not sortable), the status through `TableCellStatus`, the domain in `bdi`, the request count in compact notation. `DataTablePagination` sits in its `#pagination` slot.

Every row and card names the application with the same part (`parts/application-name.vue`): the glyph and the name. In the list the glyph stands alone at `text-body-lg`, `--spacing-xs` from the name, so it lines up with the other cells of the row; the card header sets `framed`, which puts it in a 32px tile (`--bg-surface-raised`, a `--border-muted` hairline, `--shape-control` corners). With `applicationHref` set (a function from the record to its page address), the name is a link to the application page in both views: default text, underlined on hover, with the focus ring; left out, the name is plain text. The glyph is the colour logo of the application's framework preset (`framework`: `next`, `vue`, `astro`, `react` and the rest of `frameworks.ts`), or the monochrome application glyph `az az-applications` when it has none or the preset has no logo. The glyph is decorative (`aria-hidden`, the framework name as its `title`), so the row's and the card's checkbox are named by the application name alone. Add a preset to `frameworks.ts` with its whole class (`az-color az-<name>`); never build the class from the preset at runtime.

### G. Cards — `CardList`, `StatusIndicator` (the Cards view)

`CardList` bound with `v-bind="cardListProps"` (one page of items, the selection mode and the selected keys) and an `aria-label` naming the collection. The `header` slot names each card with the application name part above. The name is the card's only link: it opens the application page, while the rest of the card stays a selectable surface. Hovering anywhere on the card fills it with `--bg-hover` and underlines the name (`group-hover/card-list-item:underline`); at rest the name has no underline. The tile, the name and the checkbox share one centre line; the default slot lists the visible fields as a `dl` of label and value pairs, in the order the preferences set. Status is a `StatusIndicator` with the same severity on every card (success, warning, neutral); the domain is isolated in `bdi`; the request count uses compact notation with tabular numerals. Each card has a checkbox labelled by its name, and a visible Select all items sits above the grid; the selection is a set of keys, so it survives paging and sorting. Four cards a row in a wide container, down to one in a narrow one, through container queries.

### H. Pagination — `Pagination` (the Cards view)

`Pagination` bound with `v-bind="paginationProps"` sits below the cards and carries the page, the total and the page size from the preferences. It hides when nothing matches.

### I. No matching applications — `EmptyState`, `Button` (required)

When `status` is `no-match`, the `#empty` slot of the `DataTable` or the `CardList` holds (`parts/applications-no-match.vue`) a medium `EmptyState` with the filter-slash glyph, "No matching applications", one sentence, and an outlined small Clear filters `Button` bound to `clearFilters`. The heading and the filter tokens stay, so the user can see and undo what hid the cards.

### J. Empty listing and load failure — `Card`, `EmptyState`, `Alert`, `Button` (required)

When `error` is set, a danger `Alert` with that message and Retry (which emits `retry`) takes the cards' place. When `status` is `empty`, the cards and the pagination give way to a flush `Card :padded="false"` holding a medium `EmptyState`, as view-table does, with the module glyph, one sentence, and the primary medium `Create <object>` with the heading's label. The heading and the controls row stay; the heading hides its own Create while the list is empty, so the empty state owns the only call to action.

## Data

The block takes its records through props and emits every action; it fetches nothing. `CardViewApplication` and `CardViewProps` are exported from `view-card.vue`, and `sample.ts` holds the sample cards the block renders when `applications` is left out (and never while `loading` or `error` is set).

| Prop              | Type                      | What it does                                                                                                                                 |
| ----------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `applications`    | `CardViewApplication[]`   | The cards; the filter, the selection and the pages run on them in the browser. Pass `[]` for an account with none.                           |
| `loading`         | `boolean`                 | A request is in flight. With no cards it is the first load (the controls disable, `CardList` shows placeholder cards); with cards a refresh. |
| `error`           | `string`                  | Why the load failed, shown in the danger `Alert` with Retry that replaces the cards.                                                         |
| `defaultText`     | `string`                  | Search text the filter starts with, shown as a free-text token.                                                                              |
| `applicationHref` | `(application) => string` | Builds the address of an application's page; set, the name in every row and card is a link to it.                                            |

Each `CardViewApplication` may carry `framework`, the preset it builds with (`next`, `vue`, `astro`): the row and the card show that framework's logo, and an application without one shows the application glyph.

| Event    | Payload                 | When                                                                              |
| -------- | ----------------------- | --------------------------------------------------------------------------------- |
| `create` | `(event)`               | Create application, in the heading, or in the empty card while the list is empty. |
| `retry`  | `(event)`               | Retry in the error alert.                                                         |
| `delete` | `(event, applications)` | The delete dialog was confirmed; the selected cards are already gone from view.   |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import ViewCard from './view-card.vue'

  const { data, pending, error, refresh } = useApplications()
  const loadError = "Couldn't load the applications. Check your connection and retry."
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

Then delete `sample.ts` and its import.

## Do

- Run the whole list on one `useCollection` call with `selection: { mode: 'multiple' }` and bind `cardListProps`, `paginationProps`, `propertyFilterProps` and `preferencesProps` with `v-bind`.
- Keep the controls row, the cards and the pagination in one band at the group gap; the heading sits one section step above.
- Name every card with the resource's glyph and its name in the `header` slot, underlined on card hover, and pass `applicationHref` so the name opens the resource's page; keep its fields to the few that tell one item from another.
- Render the fields from `preferences.columns`, so the order and visibility set in the dialog reach every card.
- Count the selection in the bulk action's label and disable it at zero.
- Put every Delete behind the confirmation dialog, with the count in its title and the names in its body.
- Set `url: true` so the tokens and the page live in the query string, and give the list a `storageKey` of its own.
- Choose page sizes that fill whole rows of four.
- Branch on `status`: `empty` replaces the cards with the create state, `no-match` fills the `#empty` slot with Clear filters.

## Don't

- Don't add a search `Input`, a filter popover or a row of `Select`s beside the `PropertyFilter`.
- Don't make the whole card a link or a click target when it is also selectable; the checkbox selects it and the name is the link.
- Don't put row-style action menus on every card for actions the bulk action already covers.
- Don't vary a card's height or field order from one card to the next; every card shows the same fields in the same order, with a dash for a missing value.
- Don't truncate the name in the header to fit a badge; the status lives in the fields.
- Don't hide Delete when nothing is selected; disable it so its place in the row stays put.
- Don't show the state-first-use screen when filters hide every card, or Clear filters when the source has none.

## Copy

- **Translate or reword through `labels`:** every string lives in `card-copy.ts`; pass `labels` with any key (`{ createApplication: 'Criar aplicação' }`) to replace it.
- **Title:** the module name as the sidebar shows it, e.g. "Applications". Description: one sentence with a period.
- **Create action:** `Create <object>` in sentence case, e.g. "Create application"; never "New" or a bare noun. The empty state uses the same label and is the only Create while the list is empty.
- **Filter:** placeholder and `aria-label` name what is filtered, e.g. "Filter applications".
- **Bulk action:** the verb, then the count in parentheses, e.g. "Delete", "Delete (3)".
- **Field labels:** one or two words, sentence case, no colon, e.g. "Status", "Domain", "Region", "Requests in 24h", "Owner". Preferences title: "Card preferences".
- **Delete dialog:** title `Delete <n> applications`, consequence `The selected applications will be deleted, along with their domains and settings:` followed by the names, prompt `Type <name> to confirm.` for one, `Type delete to confirm.` for several, actions `Cancel` and `Delete applications` (singular for one).
- **No match:** "No matching applications", then "No application matches these filters.", and the action "Clear filters".
- **Empty:** title states the fact, e.g. "No applications yet"; description is one sentence with what to do, e.g. "Create an application to start serving traffic."
- Follow `skills/azion-ui-microcopy`: sentence case, no em dash, no "please", no exclamation marks.

## Accessibility

- The layout owns the one `main` landmark; the `PageHeader` title is the page's only `h1`.
- `CardList` is a list named by its `aria-label`; each card is labelled by its header, and its checkbox is named by the same text.
- Select all items is a visible, labelled checkbox, not an icon; its state is mixed when part of the page is selected.
- Field labels and values are a `dl`, so each value is read with its label; status is a `StatusIndicator` with text, never color alone.
- The `PropertyFilter` has an `aria-label` that matches its placeholder, and the match count is announced after each change.
- Focus order follows reading order: heading actions, filter, Delete, Preferences, Select all items, each card's checkbox, pagination.
- The delete dialog traps focus, names itself by its title, labels its input by the prompt and returns focus to Delete (n) when it closes.
- The preferences dialog traps focus, is named by its title and returns focus to its trigger when it closes.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- Cards are reached with Tab (each card's checkbox); Space toggles the focused checkbox. Delete deletes nothing on its own: select the cards, then Delete (n) asks before it deletes.

## States

- Default: applications exist; the cards show them with the property filter, multi-select with Delete (n) behind its confirmation dialog, preferences and pagination wired, and filtering to nothing shows No matching applications with Clear filters.
- Loading: the first load (`loading` with no `applications`); the heading stays, the filter, Delete and preferences are disabled, and `CardList` shows its placeholder cards (`loading`, `aria-busy`) in the shape of the cards: a title bar, one label and value pair per shown field (`:loading-fields="shownFields.length"`) and the select-all row kept, so the grid does not reflow when the cards arrive.
- Error: the applications could not load (`error` is set); the heading and the disabled controls stay and a danger `Alert` with Retry takes the cards' place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Empty: the account has no applications (`applications` is `[]`); `useCollection` reports `empty`, the heading and controls stay, and a flush card holding a medium empty state with Create application replaces the cards.
- NoMatch: `defaultText="kubernetes"`, a search that matches no application; the heading and controls stay and the cards give way to No matching applications with Clear filters.

## Related

- `view/view-table`: the same collection, rendered as a sortable table.
- `edit/edit-delete-dialog`: the dialog behind Delete (n).
- `create/create-page`: where the Create action leads for a short form.
- `detail/detail-resource`: the page one card stands for.
- `state/state-first-use`: the module before its first resource.
- `useCollection`, `CardList` and `Pagination`: see `skills/azion-ui-lists`.

## Variants

- `Default` — primary (the files below)
- `Loading` — The first load: the heading stays, the filter, Delete and preferences are disabled, and `CardList` shows its placeholder cards with `aria-busy`.
- `Error` — The applications could not load: the heading and the disabled controls stay, and a danger Alert with Retry takes the cards' place.
- `Empty` — An account with no applications: the heading and the controls stay, and the cards give way to a medium EmptyState whose primary Create application is the page's only Create (the heading hides its own while the list is empty).
- `NoMatch` — A search that matches no application: the filter keeps the token, the controls stay, and the cards give way to No matching applications with Clear filters.

Each variant is the same screen in another state: `get_block("view/view-card", { variant })`, or the file under `blocks/view/view-card/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add view/view-card`.

- `blocks/view/view-card/view-card.vue` (`Default`)
- `blocks/view/view-card/sample.ts`
- `blocks/view/view-card/card-copy.ts`
- `blocks/view/view-card/use-view-card.ts`
- `blocks/view/view-card/frameworks.ts`
- `blocks/view/view-card/parts/delete-applications-dialog.vue`
- `blocks/view/view-card/parts/application-fields.vue`
- `blocks/view/view-card/parts/application-name.vue`
- `blocks/view/view-card/parts/application-table.vue`
- `blocks/view/view-card/parts/application-cards.vue`
- `blocks/view/view-card/parts/applications-no-match.vue`
- `blocks/view/view-card/parts/columns-menu.vue`
- `blocks/view/view-card/parts/view-settings.vue`
