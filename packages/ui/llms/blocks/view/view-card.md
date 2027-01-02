# ViewCard (`view/view-card`)

> A first-level list people switch between rows and cards, with one filter, multi-select delete and saved view settings. Use it for items known by sight, such as applications with a logo. For items compared field by field, use `view/view-table`.

- Surface: app
- Source: `blocks/view/view-card/view-card.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-card")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CardList](../../components/card-list.md), [CollectionControls](../../components/collection-controls.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [EmptyState](../../components/empty-state.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), [ResourceActions](../../components/resource-actions.md), [StatusIndicator](../../components/status-indicator.md), `TableCellLink`, `TableCellStatus`, `use-collection`, `use-locale`
- Skills: `azion-ui-lists`, `azion-ui-states`

## Asked as

card view; cards view; card list; cards list; resource cards; grid of cards; card grid page; gallery of resources; applications as cards; selectable cards; cards with filters; cards with pagination; visualização em cards; lista em cards; cartões de recursos; grade de cards; list or cards; applications list; framework icon; lista de aplicações; trocar entre lista e cards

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

- A. Page heading — `PageHeader`, `Button` (required)
- B. Controls row — `CollectionControls` (required)
- C. Bulk action — `Button` (required)
- D. Delete confirmation — `ConfirmDialog` (required)
- E. Columns and View settings — `CollectionControls` `preferences-type="menus"` (required)
- F. List — `DataTable`, `TableCellStatus` (default view)
- G. Cards — `CardList`, `StatusIndicator` (the Cards view)
- H. Pagination — `Pagination` (the Cards view)
- I. No matching applications — `ListState`, `Button` (required)
- J. Empty listing and load failure — `Card`, `EmptyState`, `Alert`, `Button` (required)

What each part takes: [view-card/api.md](view-card/api.md#building-blocks).

## Data

The block takes its records through props and emits every action; it fetches nothing. `CardViewApplication` and `CardViewProps` are exported from `view-card.vue`, and `sample.ts` holds the applications the preview and the variants pass. With `applications` left out the list is empty, never a sample. The filter and the page live in the URL; the view, the appearance and the visible fields are saved per account in `localStorage`.

| Prop | Type | What it does |
| --- | --- | --- |
| `applications` | `CardViewApplication[]` | The cards; the filter, the selection and the pages run on them in the browser. Pass `[]` for an account with none. |
| `loading` | `boolean` | A request is in flight. With no cards it is the first load (the controls disable, `CardList` shows placeholder cards); with cards a refresh. |
| `error` | `string` | Why the load failed, shown in the danger `Alert` with Try again that replaces the cards. |
| `defaultText` | `string` | Search text the filter starts with, shown as a free-text token. |
| `applicationHref` | `(application) => string` | Builds the address of an application's page; set, the name in every row and card is a link to it. |
| `deleting` | `boolean` | The delete request is in flight: the dialog stays open and Delete spins; when it ends with no `deleteError`, the dialog closes. |
| `deleteError` | `string` | Why the delete was refused, shown in the dialog, which stays open for another try. |
| `logsHref` | `(application) => string` | Builds the Events page filtered to an application over the last 15 minutes; adds View logs to its … menu. Left out, the item is hidden. |
| `metricsHref` | `(application) => string` | Builds the Metrics page filtered to an application; adds View metrics after View logs. Left out, the item is hidden. |
| `labels` | `CardViewLabels` | Copy that replaces the English defaults, key by key. |

Each `CardViewApplication` may carry `framework`, the preset it builds with (`next`, `vue`, `astro`): the row and the card show that framework's logo, and an application without one shows the application glyph.

| Event | Payload | When |
| --- | --- | --- |
| `create` | `(event)` | Create application, in the heading, or in the empty card while the list is empty. |
| `retry` | `(event)` | Try again in the error alert. |
| `delete` | `(event, applications)` | The delete dialog was confirmed; the cards stay until your page removes them. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { deleteApplications, useApplications } from '@/api'
  import ViewCard, { type CardViewApplication } from './view-card.vue'

  const { data, pending, error, refresh } = useApplications()
  const loadError = "Could not load the applications. Check your connection and retry."
  const deleting = ref(false)
  const deleteError = ref('')
  const onDelete = async (_event: Event, applications: CardViewApplication[]) => {
    deleting.value = true
    deleteError.value = ''
    try {
      await deleteApplications(applications.map((item) => item.id))
      await refresh()
    } catch {
      deleteError.value = 'Could not delete the applications. Try again.'
    }
    deleting.value = false
  }
</script>

<template>
  <ViewCard
    :applications="data ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :deleting="deleting"
    :delete-error="deleteError"
    @retry="refresh"
    @delete="onDelete"
  />
</template>
```

Then you may delete `sample.ts` with the variants: the page imports neither.

## Do

- Run the whole list on one `useCollection` call with `selection: { mode: 'multiple' }` and bind `cardListProps`, `paginationProps`, `propertyFilterProps` and `preferencesProps` with `v-bind`.
- Keep the controls row, the cards and the pagination in one band at the group gap; the heading sits one section step above.
- Name every card with the resource's glyph and its name in the `header` slot, underlined on card hover, and pass `applicationHref` so the name opens the resource's page; keep its fields to the few that tell one item from another.
- Render the fields from `preferences.columns`, so the order and visibility set in the Columns menu reach every row and card.
- Count the selection in the bulk action's label and disable it at zero.
- Put every Delete behind the confirmation dialog, with the count in its title and the names in its body.
- Set `url: true` so the tokens and the page live in the query string, and give the list a `storageKey` of its own.
- Choose page sizes that fill whole rows of four.
- Branch on `status`: `empty` replaces the cards with the create state, `no-match` fills the `#empty` slot with Clear filters.

## Don't

- Don't add a search `Input`, a filter popover or a row of `Select`s beside the `PropertyFilter`.
- Don't make the whole card a link or a click target when it is also selectable; the checkbox selects it and the name is the link.
- Don't put row-style action menus on every card for actions the bulk action already covers; the … menu holds View logs and View metrics and nothing the bulk action does.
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
- **Field labels:** one or two words, sentence case, no colon, e.g. "Status", "Domain", "Region", "Requests in 24h", "Owner".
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
- Focus order follows reading order: heading actions, filter, Delete, Columns, View settings, Select all items, each card's checkbox, pagination.
- The delete dialog traps focus, names itself by its title, labels its input by the prompt and returns focus to Delete (n) when it closes.
- The Columns menu and the View settings popover return focus to their trigger when they close.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- Cards are reached with Tab (each card's checkbox); Space toggles the focused checkbox. Delete deletes nothing on its own: select the cards, then Delete (n) asks before it deletes.

## States

- Default: applications exist; the list shows them (Cards is one choice away in the view settings), with the property filter, multi-select with Delete (n) behind its confirmation dialog, preferences and pagination wired, and filtering to nothing shows No matching applications with Clear filters.
- Loading: the first load (`loading` with no `applications`); the heading stays, the filter, Delete and preferences are disabled, and `CardList` shows its placeholder cards (`loading`, `aria-busy`) in the shape of the cards: a title bar, one label and value pair per shown field (`:loading-fields="shownFields.length"`) and the select-all row kept, so the grid does not reflow when the cards arrive.
- Error: the applications could not load (`error` is set); the heading and the disabled controls stay and a danger `Alert` with Try again takes the cards' place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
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
- `Loading` — Use while the first request runs: pass `loading` with no rows. A refresh keeps the rows on screen.
- `Error` — Use when the applications could not load: pass the message in `error`, and answer `retry`.
- `Empty` — Use when the account has no applications: pass `[]`. The empty state holds the one Create.
- `NoMatch` — Use to check a filter that hides every item, in rows and in cards: Clear filters brings them back.

Each variant is the same screen in another state: `get_block("view/view-card", { variant })`, or the file under `blocks/view/view-card/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add view/view-card`, or read every file on [view-card/code.md](view-card/code.md).

- `blocks/view/view-card/view-card.vue` (`Default`)
- `blocks/view/view-card/sample.ts`
- `blocks/view/view-card/card-copy.ts`
- `blocks/view/view-card/use-view-card.ts`
- `blocks/view/view-card/frameworks.ts`
- `blocks/view/view-card/parts/delete-applications-dialog.vue`
- `blocks/view/view-card/parts/application-actions.vue`
- `blocks/view/view-card/parts/application-fields.vue`
- `blocks/view/view-card/parts/application-name.vue`
- `blocks/view/view-card/parts/application-table.vue`
- `blocks/view/view-card/parts/application-cards.vue`
- `blocks/view/view-card/parts/applications-no-match.vue`
