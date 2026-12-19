---
title: "Collection Controls"
description: "The controls row above a collection: a `PropertyFilter` that takes the free width, then Refresh, Download CSV and the `CollectionPreferences` cog, in that order."
import: "@aziontech/ui/collection-controls"
structure: monolithic
stability: preview
url: https://design.azion.run/components/collection-controls
md_url: https://design.azion.run/components/collection-controls.md
json_url: https://design.azion.run/components/collection-controls.json
---

# Collection Controls

> The controls row above a collection: a `PropertyFilter` that takes the free width, then Refresh, Download CSV and the `CollectionPreferences` cog, in that order. It binds the two `useCollection` bindings (`propertyFilterProps`, `preferencesProps`) and reports Refresh and Download as events, so the host decides what a refresh fetches and how the CSV is written (`DataTable`'s `exportCsv`, `exportItems`).

- Import: `import CollectionControls from '@aziontech/ui/collection-controls'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [collection-controls.json](collection-controls.json)

It works in both modes of `useCollection`. In client mode every control acts on the whole list. In server mode the host says what the server cannot do, and the row shows the reduced control instead of dropping it: `downloadScope="page"` labels Download "Download this page as CSV" (no `exportAll`, so only the loaded page is written), `downloadScope="none"` keeps the button disabled and focusable with the reason, and `filterableKeys` takes the properties the server cannot filter out of the suggestions and names them in a note under the row. The row never edits the query: `useCollection` does, when it gets the same keys as `propertyFiltering.filterableKeys`, by removing a token on such a property (from the URL or a default query) and announcing it, so nothing the person set disappears without a word. A list may lead the row with its own control (a saved-view `Select`) in the `leading` slot, and a list with no export at all sets `showDownload` to `false`; a list whose server cannot export keeps the button with `downloadScope="none"`. It replaces the controls part four blocks copied (`view/view-table`, `view/view-connectors`, `view/view-custom-pages`, `edit/edit-variables`); `TableToolbar`, `TableRefreshButton` and `TableExportButton` stay the controls that sit inside a `DataTable` toolbar and read its context.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import CollectionControls from '@aziontech/ui/collection-controls'
  import DataTable from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'
  import { ref } from 'vue'

  const columns = [
    { accessorKey: 'name', header: 'Name', hideable: false },
    { accessorKey: 'status', header: 'Status' }
  ]
  const items = [
    { name: 'production', status: 'Live' },
    { name: 'staging', status: 'Inactive' }
  ]
  const { propertyFilterProps, preferencesProps, tableProps } = useCollection({
    items,
    columns,
    propertyFiltering: { properties: [{ key: 'status', label: 'Status' }] },
    pagination: { pageSize: 10, pageSizeOptions: [10, 25, 50] }
  })
  const tableEl = ref(null)
</script>

<template>
  <CollectionControls
    :property-filter-props="propertyFilterProps"
    :preferences-props="preferencesProps"
    label="Filter applications"
    @download="tableEl?.exportCsv({ filename: 'applications.csv' })"
  />
  <DataTable
    ref="tableEl"
    v-bind="tableProps"
  />
</template>
```

## When to use

- The filter, refresh, download and preferences row above a table or card list driven by `useCollection`.
- A list read from a paged API (server mode) that cannot export every match or filter every property, and must say so.
- A console list page that needs the standard collection controls without wiring four components.

## When not to use

- Controls inside a `DataTable` toolbar slot that read the table's context: use `table-toolbar` with `table-refresh-button` and `table-export-button`.
- A list with one free-text search and no properties: use `table-search` or `search-input`.
- A list with no saved preferences (no `useCollection`): compose `property-filter` and the buttons directly.

## Do

- Name the filter after the list (`label="Filter connectors"`): it is the placeholder and the accessible name.
- In server mode, pass `downloadScope="page"` when the API has no `exportAll`, and `filterableKeys` with the properties the API filters (the same list as `useCollection`'s `propertyFiltering.filterableKeys`); never let a control promise what the server does not do.
- Set `showClear` to `false` only when the page draws its own no-match state with Clear filters, so the page offers one Clear filters, not two.
- Set `disabled` while the first load runs or after it fails; Refresh stays enabled so the person can try again.

## Related

- `use-collection`: supplies `propertyFilterProps`, `preferencesProps`, `refresh` and `exportItems`; server mode is `fetch` (and `exportAll` for a full export); `propertyFiltering.filterableKeys` removes and announces the tokens the server cannot filter.
- [property-filter](property-filter.md): the filter field this row places first.
- [collection-preferences](collection-preferences.md): the cog this row places last.
- `table-export-button`: the export control for inside a `DataTable` toolbar.
- [data-table](data-table.md): the table this row usually sits above; its `exportCsv` writes the CSV on `download`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `propertyFilterProps` | `CollectionPropertyFilterProps` |  | **Required.** The `propertyFilterProps` of `useCollection`, bound to the filter; its `totalCount` of zero disables Download. |
| `preferencesProps` | `CollectionPreferencesProps` |  | **Required.** The `preferencesProps` of `useCollection`, bound to the preferences dialog. |
| `label` | `string` | `''` | Placeholder and accessible name of the filter. Empty uses the filter's own locale text. |
| `loading` | `boolean` | `false` | A request is in flight: Refresh spins and cannot fire again. |
| `disabled` | `boolean` | `false` | The list cannot be filtered yet (first load, failed load): disables the filter, Download and the preferences; Refresh stays enabled. |
| `downloadScope` | `'filtered' \| 'page' \| 'none'` | `'filtered'` | What Download writes: every item that matches the filters, only the loaded page (server mode without `exportAll`), or nothing (the server cannot export). |
| `filterableKeys` | `string[]` | `undefined` | Property keys the data source can filter (server mode). The other properties leave the suggestions and are named in a note; the query is never edited. Unset, every property filters. |
| `showClear` | `boolean` | `true` | Keeps Clear filters and the match count beside the tokens when nothing matches; false when the page draws its own no-match state with Clear filters. |
| `showDownload` | `boolean` | `true` | Shows Download. False for a list that has no export at all; a list whose server cannot export keeps it with `downloadScope` `none`. |
| `showRefresh` | `boolean` | `true` | Shows Refresh. False for a list the page never reloads on demand. |
| `preferencesType` | `'dialog' \| 'menus'` | `'dialog'` | How the preferences show: `dialog` (one Preferences dialog with a page size and a column order) or `menus` (a Columns menu and a View settings popover that apply each change at once). |
| `showView` | `boolean` | `false` | With `menus`, shows the View section (List or Cards) in View settings; Appearance and Columns then show only in the list view. |
| `columnGroups` | `CollectionControlsColumnGroup[]` | `[]` | With `menus`, the headings the Columns menu lists its columns under, in order; a column no group names goes to the last group. Empty, or one group with columns, lists them under Toggle columns. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `refresh` | `(event: MouseEvent)` | Refresh was activated; the host calls `refresh()` (server mode) or reloads its items. |
| `download` | `(event: MouseEvent)` | Download was activated while enabled; the host writes the CSV (`exportCsv`, `exportItems`). |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `leading` |  | A control that leads the row, before the filter (a saved-view `Select`); it sizes itself and takes its own line when the row is narrow. |
| `trailing` |  | Controls after Refresh and Download and before the preferences, such as a bulk action on the selected items. |

## States

- Visual states: `default`, `loading` (Refresh spins), `disabled` (filter, Download and preferences disabled), reduced download (`page`, `none`), reduced filter (the note under the row), no match (Clear filters and the `0` count stay beside the tokens unless `showClear` is false)
- `data-disabled` on the root mirrors `disabled`
- `data-loading` on the root mirrors `loading`
- `data-download-scope` on the root mirrors `downloadScope`
- Download is disabled with a reason when `disabled`, when `downloadScope` is `none`, or when `propertyFilterProps.totalCount` is `0`; it stays focusable (`aria-disabled`), carries the reason in `title`, and its tooltip reads the reason instead of the label, so hover and keyboard focus both say why
- Clear filters shows whenever the query holds a token: at zero matches too, unless `showClear` is false; while `loading` it always shows
- `showDownload` false renders no Download and no reason; `showRefresh` false renders no Refresh
- `preferencesType` `menus` replaces the preferences dialog with the Columns menu (checkbox items, one per hideable column; a column with `hideable: false` shows checked and disabled, Always shown) and the View settings popover (View with `showView`, then Appearance: density, column lines, row stripes, wrap lines; Columns: resizable, movable; Reset columns); each change writes `preferencesProps` at once, and Reset columns clears the saved column order, visibility and widths
- With `columnGroups`, the Columns menu shows one labelled group per heading that holds a column, in the order given, each listing its columns in the table's order; a column no group names joins the last group, and a group with no column is left out. With no groups, or a single group that holds every column, the one group reads Toggle columns
- Below 40rem the Columns menu trigger is an icon button with the same name; above it, a labelled outline button
- Download stays enabled while `loading` (a refresh with rows on screen): it writes the rows the person sees
- A property outside `filterableKeys` is not offered and the note names it; a token already on it stays in the field and is never removed by the row

## Accessibility

- Keyboard map: `Tab` moves through the leading control, the filter, Refresh, Download, the trailing controls and the preferences (or Columns, then View settings), in that order; `Enter`/`Space` activates a button; `/` focuses the filter (the filter's shortcut, obeys the keyboard-shortcuts switch); `Esc` closes the filter suggestions, the preferences dialog, the Columns menu or the View settings popover (owned by them); the Columns menu moves with the arrow keys and toggles with `Enter`/`Space` (owned by `dropdown-menu`).
- ARIA: the filter is named by `label`; Refresh, Download and View settings are icon buttons named by their locale text (the Columns trigger too below 40rem), the View settings popover is labelled by its trigger, Download's name changes with `downloadScope`; a disabled Download keeps focus with `aria-disabled` and its reason in `title`; Refresh sets `aria-busy` while `loading` (from `icon-button`); the note is plain text after the row, read in order, with no live region, and the filter field names it in `aria-describedby` (an id from `useId`), so a screen reader reads it when the field takes focus.

## Right-to-left

- Layout: logical flex order only; the filter sits at the start, the buttons at the end, and both flip under `dir="rtl"`; the note is `text-start`.
- Icons: `az-refresh`, `az-download`, `az-columns-3`, `az-sliders-vertical` and the cog are not directional and are not mirrored.
- User data: property labels in the note are plain text from the host; the filter isolates its tokens itself.

## Responsive

- Container queries: none: the row is a flex line where the filter takes the free width (`min-w-0 grow`) and the buttons keep their size.
- Narrow (≤ 640 px or a narrow container): the filter shrinks first and its tokens wrap under the field (owned by `property-filter`); the three buttons stay on the row; the note wraps. A `leading` control takes its own line once the filter and buttons would get less than `--container-3xs`.
- Touch: the buttons are 32 px with a 44 px hit area on `pointer: coarse` (`icon-button`); the tooltips repeat the accessible name and nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `tableRefreshButton.label` (reused) | Refresh | — |
| `collectionControls.download` | Download CSV | — |
| `collectionControls.downloadPage` | Download this page as CSV | — |
| `collectionControls.downloadUnavailable` | This list cannot be downloaded. | — |
| `collectionControls.downloadEmpty` | Nothing to download. | — |
| `collectionControls.downloadDisabled` | Available once the list loads. | — |
| `collectionControls.filterUnavailable` | Filtering by {properties} is not available for this list. | — |
| `collectionControls.columns` | Columns | — |
| `collectionControls.toggleColumns` | Toggle columns | — |
| `collectionControls.alwaysShown` | Always shown | — |
| `collectionControls.viewSettings` | View settings | — |
| `collectionControls.view` | View | — |
| `collectionControls.viewList` | List | — |
| `collectionControls.viewCards` | Cards | — |
| `collectionControls.appearance` | Appearance | — |
| `collectionControls.density` | Density | — |
| `collectionControls.densityComfortable` | Comfortable | — |
| `collectionControls.densityCompact` | Compact | — |
| `collectionControls.columnLines` | Column lines | — |
| `collectionControls.rowStripes` | Row stripes | — |
| `collectionControls.wrapLines` | Wrap lines | — |
| `collectionControls.resizableColumns` | Resizable columns | — |
| `collectionControls.movableColumns` | Movable columns | — |
| `collectionControls.resetColumns` | Reset columns | — |

- Wording: Download CSV is the one name of the action in every locale (en `Download CSV`, pt-BR `Baixar CSV`, es `Descargar CSV`); `TableExportButton` reads the same words.

- Formatting: the names in `filterUnavailable` join with `Intl.ListFormat` (conjunction, the locale from `useTranslate`) in the active locale; the filter's own strings come from `propertyFilter`, the cog's from `collectionPreferences`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Types

#### Default

The controls row for a list filtered in the browser, the default `preferences-type="dialog"`. Bound to `useCollection` in client mode: the property filter, Refresh, Download CSV (writes every match through the table's `exportCsv`) and the preferences cog.

File: `examples/collection-controls/default.vue`

#### Menus

`preferences-type="menus"` when each change should apply at once: the Columns menu and the View settings popover replace the preferences dialog; `column-groups` lists the columns under General and Settings. Refresh is off (`show-refresh` false) and a bulk Delete sits in the `trailing` slot, after Download.

File: `examples/collection-controls/menus.vue`

### States

#### Loading

`loading` while a request runs: Refresh spins and cannot fire again; Download stays enabled.

File: `examples/collection-controls/loading.vue`

#### Disabled

`disabled` while the first load runs: the filter, Download and the preferences are off, and Download says why; Refresh stays enabled.

File: `examples/collection-controls/disabled.vue`

### Content

#### With leading

A saved-view `Select` in the `leading` slot, for a list with saved views. `show-download` is false here, for a list that has no export; the select leads the row and takes its own line when the row is narrow.

File: `examples/collection-controls/with-leading.vue`

### Behavior

#### Server

When the server filters and pages the list: `useCollection` in server mode. `download-scope="page"` labels Download "Download this page as CSV", and the same `filterableKeys` go to `useCollection`, which removes and announces an Owner token, and to the row, which keeps Owner out of the suggestions and names it in a note.

File: `examples/collection-controls/server.vue`
