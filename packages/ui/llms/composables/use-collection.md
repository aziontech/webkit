# useCollection

> Filters, sorts, pages, selects and exports a list or table, in memory or against a server.

Composable `@aziontech/ui/use-collection`. The signatures and option tables below are read from its typed source.

```ts
import { useCollection, matchesQuery, matchesText, parseFilterText, tokenText, historyAdapter, routerAdapter } from '@aziontech/ui/use-collection'
import type { UseCollectionOptions, UseCollectionReturn, CollectionColumnPreference, CollectionDensity, CollectionPreferencesValue, CollectionView, PreferencesStorage, FilteringProperty, PropertyFilterOperation, PropertyFilterOperator, PropertyFilterOption, PropertyFilterQuery, PropertyFilterToken, PropertyFilterTokenGroup, CollectionCardListProps, CollectionColumn, CollectionExportParams, CollectionExportScope, CollectionFetchParams, CollectionFetchResult, CollectionPaginationProps, CollectionPreferenceColumn, CollectionPreferencesProps, CollectionPropertyFilterProps, CollectionSelectionMode, CollectionSort, CollectionStatus, CollectionTableProps, CollectionTextFilterProps, CollectionUrlAdapter, RouterLike } from '@aziontech/ui/use-collection'
```

## `useCollection`

```ts
function useCollection<T extends object, C extends CollectionColumn = CollectionColumn>(options: UseCollectionOptions<T, C>): UseCollectionReturn<T, C>
```

## `UseCollectionOptions<T extends object, C extends CollectionColumn = CollectionColumn>`

| Field | Type | Description |
| --- | --- | --- |
| `items` | `MaybeRefOrGetter<readonly T[]>` | Client mode: every item, filtered, sorted and paged in memory. |
| `fetch` | `(params: CollectionFetchParams) => Promise<CollectionFetchResult<T>>` | Server mode: loads one page for the current filter, sort and page. |
| `exportAll` | `(params: CollectionExportParams) => Promise<T[]>` | Server mode: loads every item an export writes (`TableExportButton`, `exportCsv()`, `exportItems`); without it the loaded page is exported. |
| `itemKey` | `keyof T & string` | Field that identifies an item (selection, row keys). |
| `columns` | `MaybeRefOrGetter<readonly C[]>` | Columns bound to a Table; their order and visibility follow the preferences. |
| `filtering` | `{ fields?: string[]; defaultText?: string; debounce?: number }` | Free-text filtering: fields searched (all scalar fields by default), initial text, server debounce in ms. |
| `propertyFiltering` | `{ properties: MaybeRefOrGetter<readonly FilteringProperty[]> defaultQuery?: PropertyFilterQuery /** Offers Match all / Match any; false keeps every token combined with AND (a server that has no OR). Default true. */ showOperations?: boolean /** Accepts typed text with no property as a free-text token; false when the server cannot search. Default true. */ freeText?: boolean /** Property keys the data source can filter (server mode). A token on another property is removed from the query and the removal is announced. Unset, every property filters. */ filterableKeys?: MaybeRefOrGetter<readonly string[]> }` | Property filtering: the properties offered and the initial query. |
| `sorting` | `{ defaultState?: CollectionSort[] multiple?: boolean comparators?: Record<string, (a: T, b: T) => number> }` | Sorting: initial state, several columns at once, custom comparators by column id. |
| `pagination` | `{ pageSize?: number; pageSizeOptions?: number[] }` | Pagination: page size and the sizes offered. Without it every match shows on one page. |
| `selection` | `{ mode?: CollectionSelectionMode defaultSelectedKeys?: string[] keepSelection?: boolean }` | Selection: single or multi, initial keys, keep selected items hidden by a filter. |
| `url` | `boolean \| CollectionUrlAdapter \| { adapter?: CollectionUrlAdapter; prefix?: string }` | Keep filter, sort and page in the query string: `true` (history), an adapter, or an adapter with a key prefix. |
| `preferences` | `{ storageKey?: string defaults?: CollectionPreferencesValue storage?: PreferencesStorage \| null }` | Saved preferences: storage key, defaults, storage (`localStorage` by default). |

## `UseCollectionReturn<T, C>`

| Field | Type | Description |
| --- | --- | --- |
| `items` | `ComputedRef<T[]>` | **Required.**  |
| `matchingItems` | `ComputedRef<T[]>` | **Required.**  |
| `totalCount` | `ComputedRef<number>` | **Required.**  |
| `pageCount` | `ComputedRef<number>` | **Required.**  |
| `loading` | `Readonly<Ref<boolean>>` | **Required.**  |
| `error` | `Readonly<Ref<unknown>>` | **Required.**  |
| `status` | `ComputedRef<CollectionStatus>` | **Required.**  |
| `filtersActive` | `ComputedRef<boolean>` | **Required.**  |
| `filteringText` | `Readonly<Ref<string>>` | **Required.**  |
| `query` | `Readonly<Ref<PropertyFilterQuery>>` | **Required.**  |
| `sorting` | `Readonly<Ref<CollectionSort[]>>` | **Required.**  |
| `page` | `Readonly<Ref<number>>` | **Required.**  |
| `pageSize` | `ComputedRef<number>` | **Required.**  |
| `preferences` | `ComputedRef<Required<CollectionPreferencesValue>>` | **Required.**  |
| `selectedKeys` | `ComputedRef<string[]>` | **Required.**  |
| `selectedItems` | `ComputedRef<T[]>` | **Required.**  |
| `selectedCount` | `ComputedRef<number>` | **Required.**  |
| `allMatchingSelected` | `Readonly<Ref<boolean>>` | **Required.**  |
| `pageSelected` | `ComputedRef<boolean>` | **Required.**  |
| `setFilteringText` | `(text: string) => void` | **Required.**  |
| `setQuery` | `(query: PropertyFilterQuery) => void` | **Required.**  |
| `setSorting` | `(sorting: CollectionSort[]) => void` | **Required.**  |
| `setPage` | `(page: number) => void` | **Required.**  |
| `setPageSize` | `(size: number) => void` | **Required.**  |
| `setPreferences` | `(value: CollectionPreferencesValue) => void` | **Required.**  |
| `clearFilters` | `() => void` | **Required.**  |
| `refresh` | `() => Promise<void>` | **Required.**  |
| `exportItems` | `(scope?: CollectionExportScope) => Promise<T[]>` | **Required.**  |
| `isSelected` | `(key: string) => boolean` | **Required.**  |
| `toggleSelection` | `(key: string, selected?: boolean) => void` | **Required.**  |
| `selectPage` | `(selected?: boolean) => void` | **Required.**  |
| `selectAllMatching` | `() => void` | **Required.**  |
| `clearSelection` | `() => void` | **Required.**  |
| `tableProps` | `ComputedRef<CollectionTableProps<T, C>>` | **Required.**  |
| `paginationProps` | `ComputedRef<CollectionPaginationProps>` | **Required.**  |
| `filterProps` | `ComputedRef<CollectionTextFilterProps>` | **Required.**  |
| `propertyFilterProps` | `ComputedRef<CollectionPropertyFilterProps>` | **Required.**  |
| `preferencesProps` | `ComputedRef<CollectionPreferencesProps>` | **Required.**  |
| `cardListProps` | `ComputedRef<CollectionCardListProps<T>>` | **Required.**  |

## `matchesQuery`

```ts
function matchesQuery(item: unknown, query: PropertyFilterQuery, properties: FilteringProperty[], fields?: string[]): boolean
```

## `matchesText`

```ts
function matchesText(item: unknown, text: string, fields?: string[]): boolean
```

## `parseFilterText`

```ts
function parseFilterText(text: string, properties: FilteringProperty[]): ParsedFilterText
```

## `tokenText`

```ts
function tokenText(token: PropertyFilterToken, properties: FilteringProperty[]): string
```

## `historyAdapter`

```ts
function historyAdapter(): CollectionUrlAdapter
```

## `routerAdapter`

```ts
function routerAdapter(router: RouterLike): CollectionUrlAdapter
```

## `CollectionColumnPreference`

One column in the preferences: its id, in display order, and whether it shows.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.**  |
| `visible` | `boolean` | **Required.**  |

## `CollectionDensity`

Row density of a collection.

```ts
type CollectionDensity = 'comfortable' | 'compact'
```

## `CollectionPreferencesValue`

What a person can change about a collection, saved per collection.

| Field | Type | Description |
| --- | --- | --- |
| `pageSize` | `number` |  |
| `columns` | `CollectionColumnPreference[]` |  |
| `wrapLines` | `boolean` |  |
| `striped` | `boolean` |  |
| `columnLines` | `boolean` |  |
| `density` | `CollectionDensity` |  |
| `columnWidths` | `Record<string, number>` |  |
| `resizableColumns` | `boolean` |  |
| `movableColumns` | `boolean` |  |
| `view` | `CollectionView` |  |

## `CollectionView`

Layout a collection renders its items in.

```ts
type CollectionView = 'list' | 'cards'
```

## `PreferencesStorage`

The storage the preferences use; `localStorage` by default.

| Field | Type | Description |
| --- | --- | --- |
| `getItem` | `(key: string) => string \| null` | **Required.**  |
| `setItem` | `(key: string, value: string) => void` | **Required.**  |

## `FilteringProperty`

One property the filter offers.

| Field | Type | Description |
| --- | --- | --- |
| `key` | `string` | **Required.** Field read from each item. |
| `label` | `string` | **Required.** Name shown in suggestions and tokens. |
| `operators` | `PropertyFilterOperator[]` | Operators offered; defaults to `=`, `!=`, `:`, `!:` (plus `>`, `<`, `>=`, `<=` for `number` and `date`). |
| `options` | `PropertyFilterOption[]` | Values suggested after the operator. |
| `type` | `'text' \| 'number' \| 'date'` | How values compare. |
| `customValue` | `boolean` | PropertyFilter hands the value to its value slot instead of suggesting values. |

## `PropertyFilterOperation`

How the tokens of a query combine.

```ts
type PropertyFilterOperation = 'and' | 'or'
```

## `PropertyFilterOperator`

Comparison operators of a property filter token. `:` contains, `^` starts with.

```ts
type PropertyFilterOperator = '=' | '!=' | ':' | '!:' | '^' | '!^' | '>' | '<' | '>=' | '<='
```

## `PropertyFilterOption`

A value suggested for a property.

| Field | Type | Description |
| --- | --- | --- |
| `value` | `string` | **Required.**  |
| `label` | `string` |  |
| `count` | `number` | Items that hold this value, shown at the end of the suggestion. |

## `PropertyFilterQuery`

The whole property filter: its tokens and how they combine. Each of `groups` counts as one condition next to the tokens.

| Field | Type | Description |
| --- | --- | --- |
| `tokens` | `PropertyFilterToken[]` | **Required.**  |
| `operation` | `PropertyFilterOperation` | **Required.**  |
| `groups` | `PropertyFilterTokenGroup[]` |  |

## `PropertyFilterToken`

One condition: `property operator value`. A token without `propertyKey` is free text.

| Field | Type | Description |
| --- | --- | --- |
| `propertyKey` | `string` |  |
| `operator` | `PropertyFilterOperator` | **Required.**  |
| `value` | `string` | **Required.**  |

## `PropertyFilterTokenGroup`

Tokens combined by their own operation, inside a query.

| Field | Type | Description |
| --- | --- | --- |
| `tokens` | `PropertyFilterToken[]` | **Required.**  |
| `operation` | `PropertyFilterOperation` | **Required.**  |

## `CollectionCardListProps<T>`

| Field | Type | Description |
| --- | --- | --- |
| `items` | `T[]` | **Required.**  |
| `itemKey` | `string` | **Required.**  |
| `loading` | `boolean` | **Required.**  |
| `selectionMode` | `'none' \| CollectionSelectionMode` | **Required.**  |
| `selectedKeys` | `string[]` | **Required.**  |
| `onUpdate:selectedKeys` | `(keys: string[]) => void` | **Required.**  |

## `CollectionColumn`

The column fields `useCollection` reads; a Table column satisfies it.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` |  |
| `accessorKey` | `string` |  |
| `header` | `string` |  |
| `label` | `string` |  |
| `hideable` | `boolean` |  |
| `type` | `'default' \| 'action'` |  |
| `width` | `number` |  |
| `minWidth` | `number` |  |
| `resizable` | `boolean` |  |
| `movable` | `boolean` |  |
| `divided` | `boolean` |  |

## `CollectionExportParams`

What a server-mode `exportAll` receives: the current filters and sort, without paging.

| Field | Type | Description |
| --- | --- | --- |
| `filteringText` | `string` | **Required.**  |
| `filter` | `PropertyFilterQuery` | **Required.**  |
| `sort` | `CollectionSort[]` | **Required.**  |
| `scope` | `CollectionExportScope` | **Required.**  |

## `CollectionExportScope`

Which matches an export writes: every item that matches the filters, or every item.

```ts
type CollectionExportScope = 'filtered' | 'all'
```

## `CollectionFetchParams`

What a server-mode `fetch` receives.

| Field | Type | Description |
| --- | --- | --- |
| `filteringText` | `string` | **Required.**  |
| `filter` | `PropertyFilterQuery` | **Required.**  |
| `sort` | `CollectionSort[]` | **Required.**  |
| `page` | `number` | **Required.**  |
| `pageSize` | `number` | **Required.**  |
| `signal` | `AbortSignal` | **Required.**  |

## `CollectionFetchResult<T>`

What a server-mode `fetch` resolves to: one page and the total that matches.

| Field | Type | Description |
| --- | --- | --- |
| `items` | `T[]` | **Required.**  |
| `total` | `number` | **Required.**  |

## `CollectionPaginationProps`

| Field | Type | Description |
| --- | --- | --- |
| `page` | `number` | **Required.**  |
| `total` | `number` | **Required.**  |
| `pageSize` | `number` | **Required.**  |
| `pageSizeOptions` | `number[]` | **Required.**  |
| `onUpdate:page` | `(page: number) => void` | **Required.**  |
| `onUpdate:pageSize` | `(size: number) => void` | **Required.**  |

## `CollectionPreferenceColumn`

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.**  |
| `label` | `string` | **Required.**  |
| `locked` | `boolean` | **Required.**  |

## `CollectionPreferencesProps`

| Field | Type | Description |
| --- | --- | --- |
| `preferences` | `Required<CollectionPreferencesValue>` | **Required.**  |
| `columns` | `CollectionPreferenceColumn[]` | **Required.**  |
| `pageSizeOptions` | `number[]` | **Required.**  |
| `onUpdate:preferences` | `(value: CollectionPreferencesValue) => void` | **Required.**  |

## `CollectionPropertyFilterProps`

| Field | Type | Description |
| --- | --- | --- |
| `query` | `PropertyFilterQuery` | **Required.**  |
| `properties` | `FilteringProperty[]` | **Required.**  |
| `totalCount` | `number` | **Required.**  |
| `showOperations` | `boolean` | **Required.**  |
| `freeText` | `boolean` | **Required.**  |
| `onUpdate:query` | `(query: PropertyFilterQuery) => void` | **Required.**  |

## `CollectionSelectionMode`

Single or multiple selection.

```ts
type CollectionSelectionMode = 'single' | 'multiple'
```

## `CollectionSort`

One sorted column; the same shape as the Table `sorting` model.

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.**  |
| `desc` | `boolean` | **Required.**  |

## `CollectionStatus`

Where the collection is: loading, failed, no items at all, no item matches the filters, or ready.

```ts
type CollectionStatus = 'loading' | 'error' | 'empty' | 'no-match' | 'ready'
```

## `CollectionTableProps<T, C>`

| Field | Type | Description |
| --- | --- | --- |
| `data` | `T[]` | **Required.**  |
| `columns` | `C[]` | **Required.**  |
| `rowKey` | `string` | **Required.**  |
| `loading` | `boolean` | **Required.**  |
| `sorting` | `CollectionSort[]` | **Required.**  |
| `manualSorting` | `true` | **Required.**  |
| `manualFiltering` | `true` | **Required.**  |
| `selectable` | `boolean` | **Required.**  |
| `selectedKeys` | `string[]` | **Required.**  |
| `columnVisibility` | `Record<string, boolean>` | **Required.**  |
| `wrapLines` | `boolean` | **Required.**  |
| `striped` | `boolean` | **Required.**  |
| `density` | `CollectionDensity` | **Required.**  |
| `onUpdate:sorting` | `(value: CollectionSort[] \| undefined) => void` | **Required.**  |
| `onUpdate:selectedKeys` | `(value: string[] \| undefined) => void` | **Required.**  |
| `onUpdate:columnVisibility` | `(value: Record<string, boolean> \| undefined) => void` | **Required.**  |
| `onColumnResize` | `(event: Event, column: { id: string; width: number }) => void` | **Required.**  |
| `onColumnMove` | `( event: Event, column: { id: string; from: number; to: number; order: string[] } ) => void` | **Required.**  |

## `CollectionTextFilterProps`

| Field | Type | Description |
| --- | --- | --- |
| `modelValue` | `string` | **Required.**  |
| `onUpdate:modelValue` | `(value: string) => void` | **Required.**  |

## `CollectionUrlAdapter`

Reads and writes the query string. `useCollection` keeps its state in it when `url` is set.

| Field | Type | Description |
| --- | --- | --- |
| `read` | `() => URLSearchParams` | **Required.**  |
| `write` | `(params: URLSearchParams) => void` | **Required.**  |
| `subscribe` | `(listener: () => void) => () => void` |  |

## `RouterLike`

The part of a Vue Router instance the adapter uses.

| Field | Type | Description |
| --- | --- | --- |
| `currentRoute` | `{ value: { query: Record<string, RouteQueryValue> } }` | **Required.**  |
| `replace` | `(to: { query: Record<string, string \| string[]> }) => unknown` | **Required.**  |
| `afterEach` | `(hook: () => void) => () => void` |  |
