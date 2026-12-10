# ViewCard (`view/view-card`)

> The card form of a first-level list page, for resources people recognise by a few fields rather than compare column by column: a medium page heading with the resource name and its one-line description and the outlined medium Documentation action beside a primary medium Create application at the same height, then the controls row: a `PropertyFilter` (Name, Status, Region, Requests in 24h, or free text) that grows to fill the row, a Delete button that counts the selected cards and opens a `ConfirmDialog` (the edit-delete-dialog pattern: a warning `Alert`, the selected names and its typed confirmation phrase, delete), and `CollectionPreferences` for the page size and which fields every card shows; then `CardList` and a `Pagination`. Each card is named by a `Link` to the resource and lists its fields as label and value pairs (the status as a `Tag`, the domain isolated in `bdi`, the request count in compact notation). Four cards a row in a wide container, down to one in a narrow one (container queries). A visible Select all items sits above the cards and the selection survives paging. All of it runs on `useCollection` in client mode: the filter and the page live in the URL, and the page size and the visible fields are saved per account in localStorage. An account with no applications keeps the heading and the controls and shows a flush `Card` holding a medium `EmptyState` with a Create action; a load failure shows a danger `Alert` with Retry; a filter that matches nothing shows a No matching applications state with Clear filters. Laid out with the theme’s `layout-boundary`, `layout-column` and `layout-section-start` utilities. Its page-level parts are `PageHeader`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/view/view-card/view-card.vue` in `@aziontech/ui`
- MCP: `get_block("view/view-card")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Card](../../components/card.md), [CardList](../../components/card-list.md), [CollectionPreferences](../../components/collection-preferences.md), [ConfirmDialog](../../components/confirm-dialog.md), [EmptyState](../../components/empty-state.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [Pagination](../../components/pagination.md), [PropertyFilter](../../components/property-filter.md), [Tag](../../components/tag.md), `use-collection`, `use-locale`
- Skills: `azion-ui-lists`, `azion-ui-states`

## Asked as

card view; cards view; card list; cards list; resource cards; grid of cards; card grid page; gallery of resources; applications as cards; selectable cards; cards with filters; cards with pagination; visualização em cards; lista em cards; cartões de recursos; grade de cards

The first-level index of one resource type, in cards. The user lands here from the sidebar to find a resource they recognise by its name and a few fields (its status, domain, region, traffic), narrow the list by those fields, open one, or select several and act on them together. One `useCollection` call holds the filter, the sort, the page, the selection across pages and the saved preferences, so the page is one heading over one band: the controls row, the cards and the pagination.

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

### E. Card preferences — `CollectionPreferences` (required)

The last control of the row. `CollectionPreferences` bound with `v-bind="preferencesProps"` and `:sections="['page-size', 'columns']"` opens a dialog that edits a draft and applies it on Confirm: the page size (12, 24, 48, multiples of the four-card row) and which fields every card shows, in what order. `preferences.storageKey` saves the choice per list; `defaults.columns` hides Owner until someone shows it. The card's name is never a field, so it cannot be hidden.

### F. CardList — `CardList`, `Link`, `Tag` (required)

`CardList` bound with `v-bind="cardListProps"` (one page of items, the selection mode and the selected keys) and an `aria-label` naming the collection. The `header` slot names each card with a `Link` to the resource, so its focus ring, hover and routing match every other link; the default slot lists the visible fields as a `dl` of label and value pairs, in the order the preferences set. Status is a small `Tag` with the same severity on every card (success, warning, neutral); the domain is isolated in `bdi`; the request count uses compact notation with tabular numerals. Each card has a checkbox labelled by its name, and a visible Select all items sits above the grid; the selection is a set of keys, so it survives paging and sorting. Four cards a row in a wide container, down to one in a narrow one, through container queries.

### G. Pagination — `Pagination` (required)

`Pagination` bound with `v-bind="paginationProps"` sits below the cards and carries the page, the total and the page size from the preferences. It hides when nothing matches.

### H. No matching applications — `EmptyState`, `Button` (required)

When `status` is `no-match`, the `CardList` `#empty` slot holds a medium `EmptyState` with the filter-slash glyph, "No matching applications", one sentence, and an outlined small Clear filters `Button` bound to `clearFilters`. The heading and the filter tokens stay, so the user can see and undo what hid the cards.

### I. Empty listing and load failure — `Card`, `EmptyState`, `Alert`, `Button` (required)

When `error` is set, a danger `Alert` with that message and Retry (which emits `retry`) takes the cards' place. When `status` is `empty`, the cards and the pagination give way to a flush `Card :padded="false"` holding a medium `EmptyState`, as view-table does, with the module glyph, one sentence, and the primary medium `Create <Object>` with the heading's label. The heading and the controls row stay; the heading hides its own Create while the list is empty, so the empty state owns the only call to action.

## Data

The block takes its records through props and emits every action; it fetches nothing. `CardViewApplication` and `CardViewProps` are exported from `view-card.vue`, and `sample.ts` holds the sample cards the block renders when `applications` is left out (and never while `loading` or `error` is set).

| Prop           | Type                    | What it does                                                                                                                                 |
| -------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `applications` | `CardViewApplication[]` | The cards; the filter, the selection and the pages run on them in the browser. Pass `[]` for an account with none.                           |
| `loading`      | `boolean`               | A request is in flight. With no cards it is the first load (the controls disable, `CardList` shows placeholder cards); with cards a refresh. |
| `error`        | `string`                | Why the load failed, shown in the danger `Alert` with Retry that replaces the cards.                                                         |
| `defaultText`  | `string`                | Search text the filter starts with, shown as a free-text token.                                                                              |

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
- Name every card with a link to the resource in the `header` slot, and keep its fields to the few that tell one item from another.
- Render the fields from `preferences.columns`, so the order and visibility set in the dialog reach every card.
- Count the selection in the bulk action's label and disable it at zero.
- Put every Delete behind the confirmation dialog, with the count in its title and the names in its body.
- Set `url: true` so the tokens and the page live in the query string, and give the list a `storageKey` of its own.
- Choose page sizes that fill whole rows of four.
- Branch on `status`: `empty` replaces the cards with the create state, `no-match` fills the `#empty` slot with Clear filters.

## Don't

- Don't add a search `Input`, a filter popover or a row of `Select`s beside the `PropertyFilter`.
- Don't make the whole card a link or a click target when it is also selectable; the name link opens it and the checkbox selects it.
- Don't put row-style action menus on every card for actions the bulk action already covers.
- Don't vary a card's height or field order from one card to the next; every card shows the same fields in the same order, with a dash for a missing value.
- Don't truncate the name in the header to fit a badge; the status lives in the fields.
- Don't hide Delete when nothing is selected; disable it so its place in the row stays put.
- Don't show the state-first-use empty state when filters hide every card, or Clear filters when the account has none.

## Copy

- **Translate or reword through `labels`:** every string lives in `card-copy.ts`; pass `labels` with any key (`{ createApplication: 'Criar aplicação' }`) to replace it.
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
- Field labels and values are a `dl`, so each value is read with its label; status is a `Tag` with text, never color alone.
- The `PropertyFilter` has an `aria-label` that matches its placeholder, and the match count is announced after each change.
- Focus order follows reading order: heading actions, filter, Delete, Preferences, Select all items, each card's checkbox and link, pagination.
- The delete dialog traps focus, names itself by its title, labels its input by the prompt and returns focus to Delete (n) when it closes.
- The preferences dialog traps focus, is named by its title and returns focus to its trigger when it closes.
- `/` focuses the property filter from anywhere on the page, except while typing in a field.
- Cards are reached with Tab (each card's checkbox and link); Space toggles the focused checkbox. Delete deletes nothing on its own: select the cards, then Delete (n) asks before it deletes.

## States

- Default: applications exist; the cards show them with the property filter, multi-select with Delete (n) behind its confirmation dialog, preferences and pagination wired, and filtering to nothing shows No matching applications with Clear filters.
- Loading: the first load (`loading` with no `applications`); the heading stays, the filter, Delete and preferences are disabled, and `CardList` shows its placeholder cards (`loading`, `aria-busy`).
- Error: the applications could not load (`error` is set); the heading and the disabled controls stay and a danger `Alert` with Retry takes the cards' place. Every view block's error state follows one rule: the filter or search stays in place, disabled; Download CSV and the preferences are disabled; Refresh stays live.
- Empty: the account has no applications (`applications` is `[]`); `useCollection` reports `empty`, the heading and controls stay, and a flush card holding a medium empty state with Create application replaces the cards.
- NoMatch: `defaultText="kubernetes"`, a search that matches no application; the heading and controls stay and the cards give way to No matching applications with Clear filters.

## Related

- `view/view-table` — the same collection, rendered as a sortable table.
- `edit/edit-delete-dialog` — the dialog behind Delete (n).
- `create/create-page` — where the Create action leads for a short form.
- `detail/detail-resource` — where a card's name leads.
- `state/state-first-use` — the module before its first resource.
- `useCollection`, `CardList` and `Pagination` — see `skills/azion-ui-lists`.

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
  import CardList from '@aziontech/ui/card-list'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import Pagination from '@aziontech/ui/pagination-root'
  import PropertyFilter from '@aziontech/ui/property-filter'
  import { computed, ref } from 'vue'

  import { CARD_COPY, type CardCopy } from './card-copy'
  import ApplicationFields from './parts/application-fields.vue'
  import DeleteApplicationsDialog from './parts/delete-applications-dialog.vue'
  import { useViewCard } from './use-view-card'

  /** How an application is serving. */
  export type CardViewApplicationStatus = 'Active' | 'Degraded' | 'Inactive'

  /** One card of the list. */
  export interface CardViewApplication {
    /** Stable key, used in the link and the selection. */
    id: string
    /** Display name, linked to the application page. */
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
  }

  /** The page's copy; any key replaces the English default. */
  export type CardViewLabels = Partial<CardCopy>

  export interface CardViewProps {
    /** The applications to list; filtered and paged in the browser. Left out, the sample renders. */
    applications?: CardViewApplication[]
    /** A request is in flight: with no cards it is the first load, with cards a refresh. */
    loading?: boolean
    /** Why the applications could not load; a danger alert with Retry replaces the cards. */
    error?: string
    /** Search text the filter starts with, shown as a free-text token. */
    defaultText?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: CardViewLabels
  }

  const props = withDefaults(defineProps<CardViewProps>(), {
    applications: undefined,
    loading: false,
    error: '',
    defaultText: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    create: [event: MouseEvent]
    retry: [event: MouseEvent]
    delete: [event: Event, applications: CardViewApplication[]]
  }>()

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const { collection, blocked, shownFields, removeSelected } = useViewCard(
    () => props,
    () => copy.value
  )
  const {
    cardListProps,
    paginationProps,
    propertyFilterProps,
    preferencesProps,
    status,
    totalCount,
    selectedItems,
    clearFilters
  } = collection

  const deleteOpen = ref(false)

  const confirmDelete = (event: MouseEvent) => {
    const deleted = removeSelected()
    deleteOpen.value = false
    emit('delete', event, deleted)
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex min-h-full flex-col">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            size="medium"
            href="https://example.com/docs/applications"
            target="_blank"
          />
          <Button
            v-if="error || loading || status !== 'empty'"
            :label="copy.createApplication"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="(event: MouseEvent) => emit('create', event)"
          />
        </template>
      </PageHeader>
      <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
        <section class="flex min-w-0 flex-col gap-(--layout-group-gap)">
          <header class="flex items-start gap-(--layout-group-gap)">
            <div class="flex min-w-0 grow">
              <PropertyFilter
                v-bind="propertyFilterProps"
                :show-clear="loading || propertyFilterProps.totalCount > 0"
                :placeholder="copy.filterPlaceholder"
                :aria-label="copy.filterAriaLabel"
                :disabled="blocked"
              />
            </div>
            <div class="flex shrink-0 items-center gap-(--spacing-xs)">
              <DeleteApplicationsDialog
                v-model:open="deleteOpen"
                :selected-items="selectedItems"
                :labels="labels"
                :disabled="blocked"
                @confirm="confirmDelete"
              />
              <CollectionPreferences
                v-bind="preferencesProps"
                :title="copy.preferencesTitle"
                :sections="['page-size', 'columns']"
                :disabled="blocked"
              />
            </div>
          </header>

          <Alert
            v-if="error"
            severity="danger"
            :label="error"
            :action-label="copy.retry"
            @action="(event: MouseEvent) => emit('retry', event)"
          />
          <Card
            v-else-if="status === 'empty' && !loading"
            :padded="false"
          >
            <template #default>
              <EmptyState
                size="medium"
                icon="az az-layout-grid"
                :title="copy.emptyTitle"
                :description="copy.emptyDescription"
              >
                <template #actions>
                  <Button
                    :label="copy.createApplication"
                    icon="az az-plus"
                    variant="primary"
                    size="medium"
                    @click="(event: MouseEvent) => emit('create', event)"
                  />
                </template>
              </EmptyState>
            </template>
          </Card>

          <template v-else>
            <CardList
              v-bind="cardListProps"
              :loading="loading"
              :aria-label="copy.listAriaLabel"
            >
              <template #header="{ item }">
                <Link
                  :label="item.name"
                  :href="`/applications/${item.id}`"
                  class="min-w-0"
                />
              </template>
              <template #default="{ item }">
                <ApplicationFields
                  :item="item"
                  :fields="shownFields"
                />
              </template>
              <template #empty>
                <EmptyState
                  size="medium"
                  icon="az az-filter-off"
                  :title="copy.noMatchTitle"
                  :description="copy.noMatchDescription"
                >
                  <template #actions>
                    <Button
                      :label="copy.clearFilters"
                      variant="outline"
                      size="small"
                      @click="clearFilters"
                    />
                  </template>
                </EmptyState>
              </template>
            </CardList>
            <Pagination
              v-if="totalCount > 0"
              v-bind="paginationProps"
            />
          </template>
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
  owner: string
): CardViewApplication => ({
  id: `app-${String(n).padStart(2, '0')}`,
  name,
  status,
  domain,
  region,
  requests,
  owner
})

export const sampleApplications: CardViewApplication[] = [
  app(1, 'storefront', 'Active', 'shop.example.com', 'sa-east', 1240000, 'Ethan Brooks'),
  app(2, 'checkout', 'Active', 'pay.example.com', 'us-east', 310000, 'Jordan Kim'),
  app(3, 'blog', 'Inactive', 'blog.example.com', 'eu-west', 0, 'Riley Carter'),
  app(4, 'docs', 'Active', 'docs.example.com', 'sa-east', 88000, 'Priya Patel'),
  app(5, 'status-page', 'Active', 'status.example.com', 'us-east', 42000, 'Chris Taylor'),
  app(6, 'image-resizer', 'Active', 'img.example.com', 'eu-west', 2900000, 'John Smith'),
  app(7, 'auth-gateway', 'Degraded', 'auth.example.com', 'sa-east', 520000, 'Sam Lee'),
  app(8, 'landing', 'Inactive', 'www.example.com', 'us-east', 0, 'Taylor Reed'),
  app(9, 'api', 'Active', 'api.example.com', 'eu-west', 4100000, 'Ethan Brooks'),
  app(10, 'search', 'Active', 'search.example.com', 'sa-east', 760000, 'Jordan Kim'),
  app(11, 'webhooks', 'Degraded', 'hooks.example.com', 'us-east', 12000, 'Riley Carter'),
  app(12, 'reports', 'Active', 'reports.example.com', 'eu-west', 9000, 'Priya Patel'),
  app(13, 'media', 'Active', 'media.example.com', 'sa-east', 1800000, 'Chris Taylor'),
  app(14, 'admin', 'Inactive', 'admin.example.com', 'us-east', 300, 'John Smith')
]
```

## `card-copy.ts`

```ts
export const CARD_COPY = {
  title: 'Applications',
  description: 'View and manage your applications.',
  documentation: 'Documentation',
  documentationAriaLabel: 'Documentation (opens in a new tab)',
  createApplication: 'Create application',

  filterPlaceholder: 'Filter applications',
  filterAriaLabel: 'Filter applications',
  preferencesTitle: 'Card preferences',
  listAriaLabel: 'Applications',
  retry: 'Retry',

  fieldName: 'Name',
  fieldStatus: 'Status',
  fieldDomain: 'Domain',
  fieldRegion: 'Region',
  fieldRequests: 'Requests in 24h',
  fieldOwner: 'Owner',

  emptyTitle: 'No applications yet',
  emptyDescription: 'Create an application to start serving traffic.',
  noMatchTitle: 'No matching applications',
  noMatchDescription: 'No application matches these filters.',
  clearFilters: 'Clear filters',

  delete: 'Delete',
  deleteCount: (count: number) => `Delete (${count})`,
  deleteTitle: (count: number) =>
    count === 1 ? 'Delete application' : `Delete ${count} applications`,
  deleteConfirm: (count: number) => (count === 1 ? 'Delete application' : 'Delete applications'),
  deletePhrase: 'delete',
  deleteWarning: "Once confirmed, this action can't be reversed.",
  deleteConsequence: (count: number) =>
    count === 1
      ? 'The selected application will be deleted, along with its domains and settings:'
      : 'The selected applications will be deleted, along with their domains and settings:'
}

export type CardCopy = typeof CARD_COPY
```

## `use-view-card.ts`

```ts
import {
  type FilteringProperty,
  useCollection,
  type UseCollectionReturn
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, ref, watch } from 'vue'

import type { CardCopy } from './card-copy'
import { sampleApplications } from './sample'
import type { CardViewApplication, CardViewProps } from './view-card.vue'

/** A field a card can show, as label and value. */
export interface CardViewField {
  /** The application key the field reads. */
  id: Exclude<keyof CardViewApplication, 'id' | 'name'>
  /** The field label. */
  header: string
}

const FIELD_KEYS = {
  status: 'fieldStatus',
  domain: 'fieldDomain',
  region: 'fieldRegion',
  requests: 'fieldRequests',
  owner: 'fieldOwner'
} as const satisfies Record<CardViewField['id'], keyof CardCopy>

const fieldsOf = (copy: CardCopy) =>
  (Object.keys(FIELD_KEYS) as CardViewField['id'][]).map((id): CardViewField => ({
    id,
    header: copy[FIELD_KEYS[id]]
  }))

const propertiesOf = (copy: CardCopy): FilteringProperty[] => [
  { key: 'name', label: copy.fieldName },
  {
    key: 'status',
    label: copy.fieldStatus,
    options: [{ value: 'Active' }, { value: 'Degraded' }, { value: 'Inactive' }]
  },
  {
    key: 'region',
    label: copy.fieldRegion,
    options: [{ value: 'sa-east' }, { value: 'us-east' }, { value: 'eu-west' }]
  },
  { key: 'requests', label: copy.fieldRequests, type: 'number' }
]

export interface UseViewCardReturn {
  /** The filter, page, preferences and selection over the applications. */
  collection: UseCollectionReturn<CardViewApplication, CardViewField>
  /** The first load or a failure: the controls are disabled. */
  blocked: ComputedRef<boolean>
  /** The fields every card shows, in order. */
  shownFields: ComputedRef<CardViewField[]>
  /** Drops the selected applications from the list and returns them. */
  removeSelected: () => CardViewApplication[]
}

export function useViewCard(source: () => CardViewProps, copy: () => CardCopy): UseViewCardReturn {
  const fields = computed(() => fieldsOf(copy()))
  const properties = computed(() => propertiesOf(copy()))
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
    columns: fields,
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
      storageKey: 'applications-cards',
      defaults: { columns: [{ id: 'owner', visible: false }] }
    },
    url: true
  })

  const shownFields = computed(() =>
    collection.preferences.value.columns
      .filter((column) => column.visible)
      .map((column) => fields.value.find((field) => field.id === column.id))
      .filter((field): field is CardViewField => field !== undefined)
  )

  const removeSelected = () => {
    const deleted = [...collection.selectedItems.value]
    const doomed = new Set(deleted.map((item) => item.id))
    items.value = items.value.filter((item) => !doomed.has(item.id))
    collection.clearSelection()
    return deleted
  }

  return { collection, blocked, shownFields, removeSelected }
}
```

## `parts/delete-applications-dialog.vue`

```ts
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import { CARD_COPY, type CardCopy } from '../card-copy'
  import type { CardViewApplication } from '../view-card.vue'

  export interface DeleteApplicationsDialogProps {
    /** The applications the dialog deletes. */
    selectedItems: CardViewApplication[]
    /** Disables the Delete trigger. */
    disabled?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CardCopy>
  }

  const props = withDefaults(defineProps<DeleteApplicationsDialogProps>(), {
    disabled: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<CardCopy>(() => ({ ...CARD_COPY, ...props.labels }))

  const selectedCount = computed(() => props.selectedItems.length)
  const deletePhrase = computed(() =>
    selectedCount.value === 1 ? (props.selectedItems[0]?.name ?? '') : copy.value.deletePhrase
  )
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.deleteTitle(selectedCount)"
    size="medium"
    :confirm-label="copy.deleteConfirm(selectedCount)"
    :confirmation-phrase="deletePhrase"
    @confirm="(event: MouseEvent) => emit('confirm', event)"
  >
    <template #trigger>
      <Button
        :label="selectedCount ? copy.deleteCount(selectedCount) : copy.delete"
        icon="az az-trash"
        variant="outline"
        size="medium"
        :disabled="disabled || !selectedCount"
      />
    </template>
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.deleteConsequence(selectedCount) }}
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
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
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
        <Tag
          v-if="field.id === 'status'"
          :label="item.status"
          :severity="severityOf(item.status)"
          size="small"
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
