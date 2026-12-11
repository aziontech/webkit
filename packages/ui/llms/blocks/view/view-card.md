# ViewCard (`view/view-card`)

> A first-level list page that shows its resources as a list or as cards, the person's choice: a medium page heading with the resource name and its one-line description and the outlined medium Documentation action beside a primary medium Create application at the same height, then the controls row: a `PropertyFilter` (Name, Status, Region, Requests in 24h, or free text) that grows to fill the row, a Delete button that counts the selection and opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert`, the selected names and its typed confirmation phrase, delete), then the Columns menu (a `DropdownMenu` of checkbox items: which fields the rows and cards show, Name always shown) and the View settings `Popover`, the same pair as view-table: View (a `ToggleGroup`, List or Cards) leads it, then, in the list only, Appearance (density, column lines, row stripes, wrap lines) and Columns (resizable, movable), and Reset Columns; every change applies at once. The list is a selectable, sortable `DataTable` in a flush `Card` with its pagination; the cards are a `CardList` and a `Pagination`, four a row in a wide container down to one in a narrow one. Every row and card names the application with its framework logo in a tile (the colour mark of Next.js, Vue, Astro and the other presets) or, when it has no framework, the application glyph, then its name as plain text; the status is a `StatusIndicator`, the domain is isolated in `bdi` and the request count uses compact notation. All of it runs on one `useCollection` in client mode: the filter and the page live in the URL, and the view, the appearance and the visible fields are saved per account in localStorage; the list is the default view. An account with no applications keeps the heading and the controls and shows a flush `Card` holding a medium `EmptyState` with a Create action; a load failure shows a danger `Alert` with Retry; a filter that matches nothing shows a No matching applications state with Clear filters, in both views. Laid out with the theme’s `layout-boundary`, `layout-column` and `layout-section-start` utilities. Its page-level parts are `PageHeader`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-card/view-card.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-card")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CardList](../../components/card-list.md), [ConfirmDialog](../../components/confirm-dialog.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [IconButton](../../components/icon-button.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), [Popover](../../components/popover.md), [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [StatusIndicator](../../components/status-indicator.md), [Switch](../../components/switch.md), `TableCellStatus`, [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-collection`, `use-locale`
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
- An account that has never created the resource: use `state/state-first-use`.

## Building blocks

### A. Page heading — `PageHeader`, `Button` (required)

`PageHeader` at its medium size carries the module name as the title and one sentence of purpose as the description. Its actions slot holds the outlined medium Documentation button, which opens the docs in a new tab, and the primary `Create <Object>` button at the same `size="medium"`, set apart by its colour, as `skills/azion-ui-lists` asks; everything on the controls row stays medium. On a phone the actions stack below the copy at full width. At first level this heading is the only place the module name appears.

### B. Property filter — `PropertyFilter` (required)

One `PropertyFilter` bound with `v-bind="propertyFilterProps"` grows to fill the controls row. Status and Region are properties with `options`, in the domain's order (Active, Degraded, Inactive); Requests is `type: 'number'`, which adds `>`, `<`, `>=` and `<=`; Name is a plain property. Text typed without a property is a free-text token over the name, domain and owner. Two tokens or more offer Match all or Match any; the row ends on Clear filters and the match count. Every change rewinds to the first page. While nothing matches, it takes `:show-clear="loading || propertyFilterProps.totalCount > 0"`, so its own Clear filters and "0 matches" give way to the no-match state, and the page offers one way back.

### C. Bulk action — `Button` (required)

An outlined medium Delete `Button` with the trash icon beside the filter acts on the selected cards. Its label counts the selection, `Delete (3)`, from `selectedCount`, and it is disabled at zero. It is the trigger of the confirmation dialog below. A list with more bulk actions keeps the most common one as a button and moves the rest into one Actions menu beside it.

### D. Delete confirmation — `ConfirmDialog`, `Alert` (required)

The `edit/edit-delete-dialog` pattern adapted to a selection: a medium `ConfirmDialog` whose trigger is the Delete (n) button, titled with the count (`Delete 3 applications`, `Delete application` for one). The body stacks the warning `Alert` (`Once confirmed, this action can't be reversed.`), one sentence of consequence that lists the selected names, and the typed confirmation from `ConfirmDialog` `confirmation-phrase`: one application asks for its name, several ask for `delete` (a list of names cannot be retyped, so the confirmation is the verb), matched exactly and case-sensitive. The actions are Cancel and a danger `Delete applications` that enables only once the text matches; confirming removes the selected items and clears the selection. The typed word resets each time the dialog opens.

### E. Columns and View settings — `DropdownMenu`, `Popover`, `ToggleGroup`, `Select`, `Switch` (required)

The last controls of the row, the same pair as `view/view-table`, both applying at once with no Confirm. The Columns menu (`parts/columns-menu.vue`) is a `DropdownMenu` of checkbox items, one per field, that shows or hides it in the rows and the cards alike; Name is locked (Always shown). The View settings `Popover` (`parts/view-settings.vue`, the sliders icon) leads with View, a `ToggleGroup` of List and Cards (`preferences.view`, `list` by default); in the list it goes on with Appearance (density, column lines, row stripes, wrap lines) and Columns (resizable, movable), which the cards do not have and hide while Cards is on; Reset Columns ends it in both views. `preferences.storageKey` saves every choice per list; `defaults.columns` hides Owner until someone shows it. The page size is the pagination's.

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

When `error` is set, a danger `Alert` with that message and Retry (which emits `retry`) takes the cards' place. When `status` is `empty`, the cards and the pagination give way to a flush `Card :padded="false"` holding a medium `EmptyState`, as view-table does, with the module glyph, one sentence, and the primary medium `Create <Object>` with the heading's label. The heading and the controls row stay; the heading hides its own Create while the list is empty, so the empty state owns the only call to action.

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
- Don't show the state-first-use empty state when filters hide every card, or Clear filters when the account has none.

## Copy

- **Title:** the module name as the sidebar shows it, e.g. "Applications". Description: one sentence with a period.
- **Create action:** `Create <Object>` with the entity's capitalization, e.g. "Create application"; never "New" or a bare noun. The empty state uses the same label and is the only Create while the list is empty.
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
- Loading: the first load (`loading` with no `applications`); the heading stays, the filter, Delete and preferences are disabled, and `CardList` shows its placeholder cards (`loading`, `aria-busy`).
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

- `Default` — primary (the code below)
- `Loading` — The first load: the heading stays, the filter, Delete and preferences are disabled, and `CardList` shows its placeholder cards with `aria-busy`.
- `Error` — The applications could not load: the heading and the disabled controls stay, and a danger Alert with Retry takes the cards' place.
- `Empty` — An account with no applications: the heading and the controls stay, and the cards give way to a medium EmptyState whose primary Create application is the page's only Create (the heading hides its own while the list is empty).
- `NoMatch` — A search that matches no application: the filter keeps the token, the controls stay, and the cards give way to No matching applications with Clear filters.

Each variant is the same screen in another state: `get_block("view/view-card", { variant })`, or the file under `blocks/view/view-card/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import PageHeader from '@aziontech/ui/page-header'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { computed, ref } from 'vue'

  import ApplicationCards from './parts/application-cards.vue'
  import ApplicationTable from './parts/application-table.vue'
  import ApplicationsNoMatch from './parts/applications-no-match.vue'
  import ColumnsMenu from './parts/columns-menu.vue'
  import DeleteApplicationsDialog from './parts/delete-applications-dialog.vue'
  import ViewSettings from './parts/view-settings.vue'
  import { useViewCard } from './use-view-card'

  /** How an application is serving. */
  export type CardViewApplicationStatus = 'Active' | 'Degraded' | 'Inactive'

  /** One card of the list. */
  export interface CardViewApplication {
    /** Stable key, used in the link and the selection. */
    id: string
    /** Display name; a link to the application page when `applicationHref` is set. */
    name: string
    /** How the application is serving, shown as a tag. */
    status: CardViewApplicationStatus
    /** The domain it answers on. */
    domain: string
    /** The region it runs in. */
    region: string
    /** Requests in the last 24 hours, shown in compact notation. */
    requests: number
    /** Who owns it. */
    owner: string
    /** The framework preset it builds with (`next`, `vue`, `astro`); empty draws the application glyph. */
    framework?: string
  }

  export interface CardViewProps {
    /** The applications to list; filtered and paged in the browser. Left out, the sample renders. */
    applications?: CardViewApplication[]
    /** A request is in flight: with no cards it is the first load, with cards a refresh. */
    loading?: boolean
    /** Why the applications could not load; a danger alert with Retry replaces the cards. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Builds the address of an application's page from its record (`/applications/${id}`); left out, the name is plain text. */
    applicationHref?: (application: CardViewApplication) => string
  }

  const props = withDefaults(defineProps<CardViewProps>(), {
    applications: undefined,
    loading: false,
    error: '',
    defaultText: '',
    applicationHref: undefined
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    retry: [event: MouseEvent]
    delete: [event: Event, applications: CardViewApplication[]]
  }>()

  const { collection, blocked, shownFields, view, removeSelected } = useViewCard(() => props)
  const {
    cardListProps,
    tableProps,
    paginationProps,
    propertyFilterProps,
    preferencesProps,
    status,
    selectedItems,
    clearFilters,
    setPreferences
  } = collection

  const deleteOpen = ref(false)
  const empty = computed<boolean>(
    () => !props.loading && (status.value === 'empty' || status.value === 'no-match')
  )

  const confirmDelete = (event: MouseEvent) => {
    const deleted = removeSelected()
    deleteOpen.value = false
    emit('delete', event, deleted)
  }
</script>

<template>
  <div class="layout-boundary flex flex-1 flex-col">
    <div class="layout-column flex min-h-full flex-1 flex-col">
      <PageHeader
        title="Applications"
        description="View and manage your applications."
      >
        <template #actions>
          <Button
            label="Documentation"
            aria-label="Documentation (opens in a new tab)"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/applications"
            target="_blank"
          />
          <Button
            v-if="error || loading || status !== 'empty'"
            label="Create application"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-1 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-1 flex-col gap-(--layout-group-gap)">
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :show-clear="loading || propertyFilterProps.totalCount > 0"
                placeholder="Filter applications"
                aria-label="Filter applications"
                :disabled="blocked"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <DeleteApplicationsDialog
                v-model:open="deleteOpen"
                :selected-items="selectedItems"
                :disabled="blocked"
                @confirm="confirmDelete"
              />
              <ColumnsMenu
                :columns="preferencesProps.columns"
                :model-value="preferencesProps.preferences.columns"
                :disabled="blocked"
                @update:model-value="(columns) => setPreferences({ columns })"
              />
              <ViewSettings
                :preferences="preferencesProps.preferences"
                :disabled="blocked"
                @update:preferences="setPreferences"
                @reset="setPreferences({ columns: undefined, columnWidths: undefined })"
              />
            </div>
          </header>

          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            action-label="Retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <Card
            v-else-if="status === 'empty' && !loading"
            :padded="false"
            class="flex-1"
          >
            <template #default>
              <EmptyState
                size="medium"
                class="flex-1"
                icon="az az-layout-grid"
                title="No applications yet"
                description="Create an application to start serving traffic."
              >
                <template #actions>
                  <Button
                    label="Create application"
                    icon="az az-plus"
                    variant="primary"
                    size="medium"
                    @click="(event: MouseEvent) => emit('create', event)"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <ApplicationCards
            v-else-if="view === 'cards'"
            :card-list-props="cardListProps"
            :pagination-props="paginationProps"
            :fields="shownFields"
            :loading="loading"
            :application-href="applicationHref"
          >
            <template #empty>
              <ApplicationsNoMatch @clear="clearFilters" />
            </template>
          </ApplicationCards>
          <ApplicationTable
            v-else
            :data-empty="empty || undefined"
            class="data-[empty]:flex-1"
            :table-props="tableProps"
            :pagination-props="paginationProps"
            :loading="loading"
            :application-href="applicationHref"
          >
            <template #empty>
              <ApplicationsNoMatch @clear="clearFilters" />
            </template>
          </ApplicationTable>
        </section>
      </section>
    </div>
  </div>
</template>
```

## `sample.ts`

```ts
import type { CardViewApplication, CardViewApplicationStatus } from './view-card.vue'

const app = (
  n: number,
  name: string,
  status: CardViewApplicationStatus,
  domain: string,
  region: string,
  requests: number,
  owner: string,
  framework = ''
): CardViewApplication => ({
  id: `app-${String(n).padStart(2, '0')}`,
  name,
  status,
  domain,
  region,
  requests,
  owner,
  framework
})

export const sampleApplications: CardViewApplication[] = [
  app(1, 'storefront', 'Active', 'shop.example.com', 'sa-east', 1240000, 'Ethan Brooks', 'next'),
  app(2, 'checkout', 'Active', 'pay.example.com', 'us-east', 310000, 'Jordan Kim', 'react'),
  app(3, 'blog', 'Inactive', 'blog.example.com', 'eu-west', 0, 'Riley Carter', 'astro'),
  app(4, 'docs', 'Active', 'docs.example.com', 'sa-east', 88000, 'Priya Patel', 'docusaurus'),
  app(5, 'status-page', 'Active', 'status.example.com', 'us-east', 42000, 'Chris Taylor'),
  app(6, 'image-resizer', 'Active', 'img.example.com', 'eu-west', 2900000, 'John Smith'),
  app(7, 'auth-gateway', 'Degraded', 'auth.example.com', 'sa-east', 520000, 'Sam Lee'),
  app(8, 'landing', 'Inactive', 'www.example.com', 'us-east', 0, 'Taylor Reed', 'html'),
  app(9, 'api', 'Active', 'api.example.com', 'eu-west', 4100000, 'Ethan Brooks'),
  app(10, 'search', 'Active', 'search.example.com', 'sa-east', 760000, 'Jordan Kim', 'vue'),
  app(11, 'webhooks', 'Degraded', 'hooks.example.com', 'us-east', 12000, 'Riley Carter'),
  app(12, 'reports', 'Active', 'reports.example.com', 'eu-west', 9000, 'Priya Patel', 'svelte'),
  app(13, 'media', 'Active', 'media.example.com', 'sa-east', 1800000, 'Chris Taylor', 'nuxt'),
  app(14, 'admin', 'Inactive', 'admin.example.com', 'us-east', 300, 'John Smith', 'angular')
]
```

## `use-view-card.ts`

```ts
import {
  type CollectionView,
  type FilteringProperty,
  useCollection,
  type UseCollectionReturn
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, ref, watch } from 'vue'

import { sampleApplications } from './sample'
import type { CardViewApplication, CardViewProps } from './view-card.vue'

/** A field a card can show, as label and value. */
export interface CardViewField {
  /** The application key the field reads. */
  id: Exclude<keyof CardViewApplication, 'id' | 'name' | 'framework'>
  /** The field label. */
  header: string
}

/** A column of the list, and the card field of the same key. */
export interface CardViewColumn {
  /** The application key the column reads. */
  id: 'name' | CardViewField['id']
  /** The key the table reads the cell from. */
  accessorKey: string
  /** The column header and the card field label. */
  header: string
  /** Sorts the list on header click. */
  sortable: boolean
  /** Whether the preferences can hide it; the name always shows. */
  hideable: boolean
}

const FIELD_HEADERS: Record<CardViewField['id'], string> = {
  status: 'Status',
  domain: 'Domain',
  region: 'Region',
  requests: 'Requests in 24h',
  owner: 'Owner'
}
const fields = (Object.keys(FIELD_HEADERS) as CardViewField['id'][]).map((id): CardViewField => ({
  id,
  header: FIELD_HEADERS[id]
}))
const columns: CardViewColumn[] = [
  { id: 'name', accessorKey: 'name', header: 'Name', sortable: true, hideable: false },
  ...fields.map((field) => ({
    ...field,
    accessorKey: field.id,
    sortable: field.id !== 'domain',
    hideable: true
  }))
]

const properties: FilteringProperty[] = [
  { key: 'name', label: 'Name' },
  {
    key: 'status',
    label: 'Status',
    options: [{ value: 'Active' }, { value: 'Degraded' }, { value: 'Inactive' }]
  },
  {
    key: 'region',
    label: 'Region',
    options: [{ value: 'sa-east' }, { value: 'us-east' }, { value: 'eu-west' }]
  },
  { key: 'requests', label: 'Requests in 24h', type: 'number' }
]

export interface UseViewCardReturn {
  /** The filter, page, preferences and selection over the applications. */
  collection: UseCollectionReturn<CardViewApplication, CardViewColumn>
  /** The first load or a failure: the controls are disabled. */
  blocked: ComputedRef<boolean>
  /** The fields every card shows, in order. */
  shownFields: ComputedRef<CardViewField[]>
  /** The saved layout: a list, or cards. */
  view: ComputedRef<CollectionView>
  /** Drops the selected applications from the list and returns them. */
  removeSelected: () => CardViewApplication[]
}

export function useViewCard(source: () => CardViewProps): UseViewCardReturn {
  const applications = computed<CardViewApplication[]>(
    () => source().applications ?? (source().loading || source().error ? [] : sampleApplications)
  )
  const items = ref<CardViewApplication[]>([])
  watch(
    applications,
    (next) => {
      items.value = [...next]
    },
    { immediate: true }
  )

  const blocked = computed(
    () => (!!source().loading && items.value.length === 0) || !!source().error
  )

  const defaultText = source().defaultText
  const collection = useCollection({
    items,
    columns,
    filtering: { fields: ['name', 'domain', 'owner'] },
    propertyFiltering: {
      properties,
      defaultQuery: {
        tokens: defaultText ? [{ operator: ':', value: defaultText }] : [],
        operation: 'and'
      }
    },
    pagination: { pageSize: 12, pageSizeOptions: [12, 24, 48] },
    selection: { mode: 'multiple' },
    preferences: {
      storageKey: 'applications',
      defaults: { columns: [{ id: 'owner', visible: false }] }
    },
    url: true
  })

  const shownFields = computed(() =>
    collection.preferences.value.columns
      .filter((column) => column.visible)
      .map((column) => fields.find((field) => field.id === column.id))
      .filter((field): field is CardViewField => field !== undefined)
  )

  const removeSelected = () => {
    const deleted = [...collection.selectedItems.value]
    const doomed = new Set(deleted.map((item) => item.id))
    items.value = items.value.filter((item) => !doomed.has(item.id))
    collection.clearSelection()
    return deleted
  }

  const view = computed<CollectionView>(() => collection.preferences.value.view)

  return { collection, blocked, shownFields, view, removeSelected }
}
```

## `frameworks.ts`

```ts
/** How the card or row draws an application: its framework logo, or the application glyph. */
export interface ApplicationGlyph {
  /** The icon class. */
  icon: string
  /** The framework name, empty when the application has none. */
  label: string
}

const FRAMEWORKS: Record<string, ApplicationGlyph> = {
  angular: { icon: 'az-color az-angular', label: 'Angular' },
  astro: { icon: 'az-color az-astro', label: 'Astro' },
  docusaurus: { icon: 'az-color az-docusaurus', label: 'Docusaurus' },
  eleventy: { icon: 'az-color az-eleventy', label: 'Eleventy' },
  gatsby: { icon: 'az-color az-gatsby', label: 'Gatsby' },
  hexo: { icon: 'az-color az-hexo', label: 'Hexo' },
  html: { icon: 'az-color az-html', label: 'HTML' },
  hugo: { icon: 'az-color az-hugo', label: 'Hugo' },
  javascript: { icon: 'az-color az-javascript', label: 'JavaScript' },
  jekyll: { icon: 'az-color az-jekyll', label: 'Jekyll' },
  next: { icon: 'az-color az-nextjs', label: 'Next.js' },
  nuxt: { icon: 'az-color az-nuxt', label: 'Nuxt' },
  preact: { icon: 'az-color az-preact', label: 'Preact' },
  qwik: { icon: 'az-color az-qwik', label: 'Qwik' },
  react: { icon: 'az-color az-react', label: 'React' },
  remix: { icon: 'az-color az-remix', label: 'Remix' },
  stencil: { icon: 'az-color az-stencil', label: 'Stencil' },
  svelte: { icon: 'az-color az-svelte', label: 'Svelte' },
  typescript: { icon: 'az-color az-typescript', label: 'TypeScript' },
  vitepress: { icon: 'az-color az-vitepress', label: 'VitePress' },
  vue: { icon: 'az-color az-vue', label: 'Vue' },
  vuepress: { icon: 'az-color az-vuepress', label: 'VuePress' }
}

const APPLICATION: ApplicationGlyph = { icon: 'az az-applications', label: '' }

export const glyphOf = (framework: string | undefined): ApplicationGlyph =>
  (framework && FRAMEWORKS[framework]) || APPLICATION
```

## `composables/use-wide-viewport.ts`

```ts
import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

export function useWideViewport(query = '(min-width: 40rem)'): Readonly<Ref<boolean>> {
  const wide = ref(false)
  let media: MediaQueryList | null = null
  const sync = (event: MediaQueryListEvent): void => {
    wide.value = event.matches
  }
  onMounted(() => {
    media = window.matchMedia(query)
    wide.value = media.matches
    media.addEventListener('change', sync)
  })
  onScopeDispose(() => media?.removeEventListener('change', sync))
  return readonly(wide)
}
```

## `parts/delete-applications-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import type { CardViewApplication } from '../view-card.vue'

  export interface DeleteApplicationsDialogProps {
    /** The applications the dialog deletes. */
    selectedItems: CardViewApplication[]
    /** Disables the Delete trigger. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<DeleteApplicationsDialogProps>(), {
    disabled: false
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const selectedCount = computed(() => props.selectedItems.length)
  const deleteNoun = computed(() =>
    selectedCount.value === 1 ? 'application' : `${selectedCount.value} applications`
  )
  const deleteConsequence = computed(() =>
    selectedCount.value === 1
      ? 'The selected application will be deleted, along with its domains and settings:'
      : 'The selected applications will be deleted, along with their domains and settings:'
  )
  const deletePhrase = computed(() =>
    selectedCount.value === 1 ? (props.selectedItems[0]?.name ?? '') : 'delete'
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="`Delete ${deleteNoun}`"
    :confirm-label="selectedCount === 1 ? 'Delete application' : 'Delete applications'"
    :confirmation-phrase="deletePhrase"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template #trigger>
      <Button
        :label="selectedCount ? `Delete (${selectedCount})` : 'Delete'"
        icon="az az-trash"
        variant="outline"
        size="medium"
        :disabled="disabled || !selectedCount"
      />
    </template>
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        label="Once confirmed, this action can't be reversed."
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ deleteConsequence }}
        <bdi class="text-(--text-default)">{{
          selectedItems.map((item) => item.name).join(', ')
        }}</bdi
        >.
      </p>
    </div>
  </ConfirmDialog>
</template>
```

## `parts/application-fields.vue`

```ts
<script setup lang="ts">
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'

  import type { CardViewField } from '../use-view-card'
  import type { CardViewApplication, CardViewApplicationStatus } from '../view-card.vue'

  export interface ApplicationFieldsProps {
    /** The application the card shows. */
    item: CardViewApplication
    /** The fields to show, in order. */
    fields: CardViewField[]
  }

  defineProps<ApplicationFieldsProps>()

  const { formatNumber } = useLocale()

  const requestsFormat = (value: number) => formatNumber(value, { notation: 'compact' })
  const severityOf = (value: CardViewApplicationStatus): TagSeverity =>
    value === 'Active' ? 'success' : value === 'Degraded' ? 'warning' : 'neutral'
</script>

<template>
  <dl
    class="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-(--spacing-sm) gap-y-(--spacing-xs)"
  >
    <template
      v-for="field in fields"
      :key="field.id"
    >
      <dt class="truncate text-label-sm text-(--text-muted)">{{ field.header }}</dt>
      <dd class="min-w-0 truncate">
        <StatusIndicator
          v-if="field.id === 'status'"
          :label="item.status"
          :severity="severityOf(item.status)"
        />
        <bdi v-else-if="field.id === 'domain'">{{ item.domain }}</bdi>
        <span
          v-else-if="field.id === 'requests'"
          class="tabular-nums"
          >{{ requestsFormat(item.requests) }}</span
        >
        <template v-else>{{ item[field.id] }}</template>
      </dd>
    </template>
  </dl>
</template>
```

## `parts/application-name.vue`

```ts
<script setup lang="ts">
  import Link from '@aziontech/ui/link'
  import { computed } from 'vue'

  import { glyphOf } from '../frameworks'

  export interface ApplicationNameProps {
    /** The application name. */
    name: string
    /** The framework preset the application builds with; empty draws the application glyph. */
    framework?: string
    /** The address of the application's page; set, the name is a link to it. */
    href?: string
    /** Draws the glyph in a 32px tile, as the card header does; the list draws the glyph alone. */
    framed?: boolean
  }

  const props = withDefaults(defineProps<ApplicationNameProps>(), {
    framework: '',
    href: '',
    framed: false
  })

  const glyph = computed(() => glyphOf(props.framework))
</script>

<template>
  <span
    :data-framed="framed || null"
    class="flex min-w-0 items-center gap-(--spacing-xs) text-(--text-default) data-[framed]:gap-(--spacing-sm)"
  >
    <span
      v-if="framed"
      :data-framework="framework || null"
      :title="glyph.label || undefined"
      aria-hidden="true"
      class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border-(length:--border-width-default) border-(--border-muted) bg-(--bg-surface-raised) text-(--text-muted)"
    >
      <i
        :class="glyph.icon"
        class="text-body-md leading-none"
        aria-hidden="true"
      />
    </span>
    <i
      v-else
      :data-framework="framework || null"
      :class="glyph.icon"
      :title="glyph.label || undefined"
      class="shrink-0 text-body-lg leading-none text-(--text-muted)"
      aria-hidden="true"
    />
    <Link
      v-if="href"
      :label="name"
      :href="href"
      class="min-w-0"
    />
    <span
      v-else
      dir="auto"
      class="min-w-0 break-words underline-offset-2 group-hover/card-list-item:underline"
      >{{ name }}</span
    >
  </span>
</template>
```

## `parts/application-table.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import type {
    CollectionPaginationProps,
    CollectionTableProps
  } from '@aziontech/ui/use-collection'
  import { useLocale } from '@aziontech/ui/use-locale'

  import type { CardViewColumn } from '../use-view-card'
  import type { CardViewApplication, CardViewApplicationStatus } from '../view-card.vue'
  import ApplicationName from './application-name.vue'

  export interface ApplicationTableProps {
    /** The collection's table binding. */
    tableProps: CollectionTableProps<CardViewApplication, CardViewColumn>
    /** The collection's pagination binding. */
    paginationProps: CollectionPaginationProps
    /** A request is in flight. */
    loading?: boolean
    /** Builds the address of an application's page; left out, the name is plain text. */
    applicationHref?: (application: CardViewApplication) => string
  }

  withDefaults(defineProps<ApplicationTableProps>(), {
    loading: false,
    applicationHref: undefined
  })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()

  const { formatNumber } = useLocale()

  const severityOf = (value: CardViewApplicationStatus): TagSeverity =>
    value === 'Active' ? 'success' : value === 'Degraded' ? 'warning' : 'neutral'
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        v-bind="tableProps"
        :loading="loading"
        :bordered="false"
        aria-label="Applications"
      >
        <template #cell-name="{ row }">
          <ApplicationName
            :name="row.name"
            :framework="row.framework"
            :href="applicationHref?.(row)"
          />
        </template>
        <template #cell-status="{ row }">
          <TableCellStatus
            :label="row.status"
            :severity="severityOf(row.status)"
          />
        </template>
        <template #cell-domain="{ row }">
          <bdi class="truncate">{{ row.domain }}</bdi>
        </template>
        <template #cell-requests="{ row }">
          <span class="tabular-nums">{{
            formatNumber(row.requests, { notation: 'compact' })
          }}</span>
        </template>
        <template #empty>
          <slot name="empty" />
        </template>
        <template #pagination>
          <DataTablePagination
            v-bind="paginationProps"
            manual
          />
        </template>
      </DataTable>
    </template>
  </Card>
</template>
```

## `parts/application-cards.vue`

```ts
<script setup lang="ts">
  import CardList from '@aziontech/ui/card-list'
  import Pagination from '@aziontech/ui/pagination-root'
  import type {
    CollectionCardListProps,
    CollectionPaginationProps
  } from '@aziontech/ui/use-collection'

  import type { CardViewField } from '../use-view-card'
  import type { CardViewApplication } from '../view-card.vue'
  import ApplicationFields from './application-fields.vue'
  import ApplicationName from './application-name.vue'

  export interface ApplicationCardsProps {
    /** The collection's card list binding. */
    cardListProps: CollectionCardListProps<CardViewApplication>
    /** The collection's pagination binding. */
    paginationProps: CollectionPaginationProps
    /** The fields every card shows, in order. */
    fields: CardViewField[]
    /** A request is in flight. */
    loading?: boolean
    /** Builds the address of an application's page; left out, the name is plain text. */
    applicationHref?: (application: CardViewApplication) => string
  }

  withDefaults(defineProps<ApplicationCardsProps>(), {
    loading: false,
    applicationHref: undefined
  })

  defineSlots<{
    /** Shown when a filter matches no application. */
    empty(): unknown
  }>()
</script>

<template>
  <CardList
    v-bind="cardListProps"
    :loading="loading"
    aria-label="Applications"
  >
    <template #header="{ item }">
      <ApplicationName
        :name="item.name"
        :framework="item.framework"
        :href="applicationHref?.(item)"
        framed
      />
    </template>
    <template #default="{ item }">
      <ApplicationFields
        :item="item"
        :fields="fields"
      />
    </template>
    <template #empty>
      <slot name="empty" />
    </template>
  </CardList>
  <Pagination
    v-if="paginationProps.total > 0"
    v-bind="paginationProps"
  />
</template>
```

## `parts/applications-no-match.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  const emit = defineEmits<{
    clear: [event: MouseEvent]
  }>()
</script>

<template>
  <EmptyState
    size="medium"
    icon="az az-filter-off"
    title="No matching applications"
    description="No application matches these filters."
  >
    <template #actions>
      <Button
        label="Clear filters"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </EmptyState>
</template>
```

## `parts/columns-menu.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import IconButton from '@aziontech/ui/icon-button'
  import type {
    CollectionColumnPreference,
    CollectionPreferenceColumn
  } from '@aziontech/ui/use-collection'
  import { computed } from 'vue'

  import { useWideViewport } from '../composables/use-wide-viewport'

  export interface ColumnsMenuProps {
    /** The columns the menu lists: id, label and whether the column always shows. */
    columns: CollectionPreferenceColumn[]
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  withDefaults(defineProps<ColumnsMenuProps>(), { disabled: false })

  /** Every column in display order with whether it shows; the saved `columns` of the collection preferences. */
  const model = defineModel<CollectionColumnPreference[]>({ default: () => [] })

  const wide = useWideViewport()
  const shown = computed(
    () => new Set(model.value.filter((column) => column.visible).map((column) => column.id))
  )

  const onSelect = (_event: Event, value: string | number) => {
    const id = String(value)
    model.value = model.value.map((column) =>
      column.id === id ? { id, visible: !column.visible } : column
    )
  }
</script>

<template>
  <DropdownMenu
    side="bottom"
    align="end"
    :disabled="disabled"
    @select="onSelect"
  >
    <DropdownMenu.Trigger>
      <Button
        v-if="wide"
        label="Columns"
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        :disabled="disabled"
      />
      <IconButton
        v-else
        icon="az az-columns-3"
        variant="outline"
        size="medium"
        aria-label="Columns"
        :disabled="disabled"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group label="Toggle columns">
      <DropdownMenu.Item
        v-for="column in columns"
        :key="column.id"
        type="checkbox"
        :value="column.id"
        :label="column.label"
        :selected="column.locked || shown.has(column.id)"
        :disabled="column.locked"
        :disabled-reason="column.locked ? 'Always shown' : ''"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
```

## `parts/view-settings.vue`

```ts
<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import IconButton from '@aziontech/ui/icon-button'
  import Popover from '@aziontech/ui/popover'
  import Select from '@aziontech/ui/select'
  import Switch from '@aziontech/ui/switch'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import type { CollectionPreferencesValue } from '@aziontech/ui/use-collection'
  import { computed, ref, useId, watch } from 'vue'

  export interface ViewSettingsProps {
    /** The saved preferences of the collection: every setting of the panel is read from it. */
    preferences: Required<CollectionPreferencesValue>
    /** The list is not ready: the trigger is disabled. */
    disabled?: boolean
  }

  const props = withDefaults(defineProps<ViewSettingsProps>(), { disabled: false })

  const emit = defineEmits<{
    'update:preferences': [value: CollectionPreferencesValue]
    reset: [event: MouseEvent]
  }>()

  const uid = useId()
  const open = ref(false)
  const tipOpen = ref(false)
  watch(open, (isOpen) => {
    if (isOpen) tipOpen.value = false
  })

  const VIEWS = [
    { value: 'list', label: 'List', icon: 'az az-list' },
    { value: 'cards', label: 'Cards', icon: 'az az-layout-grid' }
  ]
  const DENSITIES = [
    { value: 'comfortable', label: 'Comfortable' },
    { value: 'compact', label: 'Compact' }
  ]

  const listView = computed(() => props.preferences.view === 'list')

  const appearance = computed(() => [
    { key: 'columnLines' as const, label: 'Column lines', value: props.preferences.columnLines },
    { key: 'striped' as const, label: 'Row stripes', value: props.preferences.striped },
    { key: 'wrapLines' as const, label: 'Wrap lines', value: props.preferences.wrapLines }
  ])

  const columnSettings = computed(() => [
    {
      key: 'resizableColumns' as const,
      label: 'Resizable columns',
      value: props.preferences.resizableColumns
    },
    {
      key: 'movableColumns' as const,
      label: 'Movable columns',
      value: props.preferences.movableColumns
    }
  ])

  const setView = (value: string | undefined) => {
    if (value === 'list' || value === 'cards') emit('update:preferences', { view: value })
  }

  const setDensity = (value: string | undefined) => {
    emit('update:preferences', { density: value === 'compact' ? 'compact' : 'comfortable' })
  }

  const ROW_CLASS =
    'flex min-h-8 cursor-pointer items-center justify-between gap-(--spacing-md) text-label-sm text-(--text-default) pointer-coarse:min-h-11'
  const HEADING_CLASS = 'flex min-h-8 items-center text-label-sm text-(--text-muted)'
</script>

<template>
  <Popover
    v-model:open="open"
    side="bottom"
    align="end"
    :disabled="disabled"
  >
    <Popover.Trigger>
      <Tooltip
        v-model:open="tipOpen"
        content="View settings"
        :disabled="open"
        class="shrink-0"
      >
        <IconButton
          icon="az az-sliders-vertical"
          variant="outline"
          size="medium"
          aria-label="View settings"
          :disabled="disabled"
        />
      </Tooltip>
    </Popover.Trigger>
    <Popover.Content>
      <div
        class="flex w-(--container-2xs) max-w-full flex-col gap-(--spacing-sm) px-(--spacing-md) pt-(--spacing-xs) pb-(--spacing-md)"
      >
        <section
          class="flex flex-col gap-(--spacing-2xs)"
          :aria-labelledby="`${uid}-view`"
        >
          <p
            :id="`${uid}-view`"
            :class="HEADING_CLASS"
          >
            View
          </p>
          <ToggleGroup
            :model-value="preferences.view"
            :options="VIEWS"
            :aria-labelledby="`${uid}-view`"
            size="small"
            fluid
            @update:model-value="setView"
          />
        </section>
        <template v-if="listView">
          <div
            role="presentation"
            class="border-t border-(--border-default)"
          />
          <section
            class="flex flex-col"
            :aria-labelledby="`${uid}-appearance`"
          >
            <p
              :id="`${uid}-appearance`"
              :class="HEADING_CLASS"
            >
              Appearance
            </p>
            <div :class="ROW_CLASS">
              <span>Density</span>
              <div class="w-36 shrink-0">
                <Select
                  :model-value="preferences.density"
                  :options="DENSITIES"
                  size="small"
                  aria-label="Density"
                  @update:model-value="setDensity"
                >
                  <Select.Trigger />
                  <Select.Content />
                </Select>
              </div>
            </div>
            <label
              v-for="item in appearance"
              :key="item.key"
              :for="`${uid}-${item.key}`"
              :class="ROW_CLASS"
            >
              <span>{{ item.label }}</span>
              <Switch
                :id="`${uid}-${item.key}`"
                :model-value="item.value"
                @update:model-value="
                  (value: boolean) => emit('update:preferences', { [item.key]: value })
                "
              />
            </label>
          </section>
          <div
            role="presentation"
            class="border-t border-(--border-default)"
          />
          <section
            class="flex flex-col"
            :aria-labelledby="`${uid}-columns`"
          >
            <p
              :id="`${uid}-columns`"
              :class="HEADING_CLASS"
            >
              Columns
            </p>
            <label
              v-for="item in columnSettings"
              :key="item.key"
              :for="`${uid}-${item.key}`"
              :class="ROW_CLASS"
            >
              <span>{{ item.label }}</span>
              <Switch
                :id="`${uid}-${item.key}`"
                :model-value="item.value"
                @update:model-value="
                  (value: boolean) => emit('update:preferences', { [item.key]: value })
                "
              />
            </label>
          </section>
        </template>
        <Button
          label="Reset Columns"
          icon="az az-refresh"
          variant="outline"
          size="medium"
          @click="(event: MouseEvent) => emit('reset', event)"
        />
      </div>
    </Popover.Content>
  </Popover>
</template>
```
