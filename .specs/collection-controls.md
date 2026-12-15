---
name: collection-controls
category: data
structure: monolithic
status: implemented
stability: preview
spec_version: 5
template: 2
checksum: 4910eabfbc2567e1d202e1fedcf441369d24eb47f351ff1783a3a22c28a74948
created: 2026-12-10
last_updated: 2026-12-15
---

# CollectionControls — Component Spec

## Purpose

The controls row above a collection: a `PropertyFilter` that takes the free width, then Refresh, Download CSV and the `CollectionPreferences` cog, in that order. It binds the two `useCollection` bindings (`propertyFilterProps`, `preferencesProps`) and reports Refresh and Download as events, so the host decides what a refresh fetches and how the CSV is written (`DataTable`'s `exportCsv`, `exportItems`).

It works in both modes of `useCollection`. In client mode every control acts on the whole list. In server mode the host says what the server cannot do, and the row shows the reduced control instead of dropping it: `downloadScope="page"` labels Download "Download this page as CSV" (no `exportAll`, so only the loaded page is written), `downloadScope="none"` keeps the button disabled and focusable with the reason, and `filterableKeys` takes the properties the server cannot filter out of the suggestions and names them in a note under the row. The row never edits the query: `useCollection` does, when it gets the same keys as `propertyFiltering.filterableKeys`, by removing a token on such a property (from the URL or a default query) and announcing it, so nothing the person set disappears without a word.

A list may lead the row with its own control (a saved-view `Select`) in the `leading` slot, and a list with no export at all sets `showDownload` to `false`; a list whose server cannot export keeps the button with `downloadScope="none"`. It replaces the controls part four blocks copied (`view/view-table`, `view/view-connectors`, `view/view-custom-pages`, `edit/edit-variables`); `TableToolbar`, `TableRefreshButton` and `TableExportButton` stay the controls that sit inside a `DataTable` toolbar and read its context.

## When to use

- The filter, refresh, download and preferences row above a table or card list driven by `useCollection`.
- A list read from a paged API (server mode) that cannot export every match or filter every property, and must say so.
- A console list page that needs the standard collection controls without wiring four components.

## When NOT to use

- Controls inside a `DataTable` toolbar slot that read the table's context: use `table-toolbar` with `table-refresh-button` and `table-export-button`.
- A list with one free-text search and no properties: use `table-search` or `search-input`.
- A list with no saved preferences (no `useCollection`): compose `property-filter` and the buttons directly.

## Related

- `use-collection`: supplies `propertyFilterProps`, `preferencesProps`, `refresh` and `exportItems`; server mode is `fetch` (and `exportAll` for a full export); `propertyFiltering.filterableKeys` removes and announces the tokens the server cannot filter.
- `property-filter`: the filter field this row places first.
- `collection-preferences`: the cog this row places last.
- `table-export-button`: the export control for inside a `DataTable` toolbar.
- `data-table`: the table this row usually sits above; its `exportCsv` writes the CSV on `download`.

## Best practices

- Name the filter after the list (`label="Filter connectors"`): it is the placeholder and the accessible name.
- In server mode, pass `downloadScope="page"` when the API has no `exportAll`, and `filterableKeys` with the properties the API filters (the same list as `useCollection`'s `propertyFiltering.filterableKeys`); never let a control promise what the server does not do.
- Set `showClear` to `false` only when the page draws its own no-match state with Clear filters, so the page offers one Clear filters, not two.
- Set `disabled` while the first load runs or after it fails; Refresh stays enabled so the person can try again.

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

## Props

| Prop                  | Type                             | Default      | Required | JSDoc                                                                                                                                                                                 |
| --------------------- | -------------------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `propertyFilterProps` | `CollectionPropertyFilterProps`  | —            | true     | The `propertyFilterProps` of `useCollection`, bound to the filter; its `totalCount` of zero disables Download.                                                                        |
| `preferencesProps`    | `CollectionPreferencesProps`     | —            | true     | The `preferencesProps` of `useCollection`, bound to the preferences dialog.                                                                                                           |
| `label`               | `string`                         | `''`         | false    | Placeholder and accessible name of the filter. Empty uses the filter's own locale text.                                                                                               |
| `loading`             | `boolean`                        | `false`      | false    | A request is in flight: Refresh spins and cannot fire again.                                                                                                                          |
| `disabled`            | `boolean`                        | `false`      | false    | The list cannot be filtered yet (first load, failed load): disables the filter, Download and the preferences; Refresh stays enabled.                                                  |
| `downloadScope`       | `'filtered' \| 'page' \| 'none'` | `'filtered'` | false    | What Download writes: every item that matches the filters, only the loaded page (server mode without `exportAll`), or nothing (the server cannot export).                             |
| `filterableKeys`      | `string[]`                       | undefined    | false    | Property keys the data source can filter (server mode). The other properties leave the suggestions and are named in a note; the query is never edited. Unset, every property filters. |
| `showClear`           | `boolean`                        | `true`       | false    | Keeps Clear filters and the match count beside the tokens when nothing matches; false when the page draws its own no-match state with Clear filters.                                  |
| `showDownload`        | `boolean`                        | `true`       | false    | Shows Download. False for a list that has no export at all; a list whose server cannot export keeps it with `downloadScope` `none`.                                                     |
| `showRefresh` | `boolean` | `true` | false | Shows Refresh. False for a list the page never reloads on demand. |
| `preferencesType` | `'dialog' \| 'menus'` | `'dialog'` | false | How the preferences show: `dialog` (one Preferences dialog with a page size and a column order) or `menus` (a Columns menu and a View settings popover that apply each change at once). |
| `showView` | `boolean` | `false` | false | With `menus`, shows the View section (List or Cards) in View settings; Appearance and Columns then show only in the list view. |
| `columnGroups` | `CollectionControlsColumnGroup[]` | `[]` | false | With `menus`, the headings the Columns menu lists its columns under, in order; a column no group names goes to the last group. Empty, or one group with columns, lists them under Toggle columns. |

The root is a `div` that carries `data-slot="collection-controls"`, the `data-testid` fallback `collection-controls` (inner parts `__filter`, `__refresh`, `__download`, `__preferences`, `__columns`, `__view-settings`, `__note`), every attribute the consumer passes and the consumer `class` merged with `cn`; `CollectionControlsProps`, `CollectionControlsDownloadScope`, `CollectionControlsPreferencesType` and `CollectionControlsColumnGroup` are exported.

Types: `CollectionControlsDownloadScope = 'filtered' | 'page' | 'none'`; `CollectionControlsPreferencesType = 'dialog' | 'menus'`; `CollectionControlsColumnGroup = { id: string; label: string; columns?: string[] }` (a stable key, the heading the menu shows, and the column ids the group owns); `CollectionPropertyFilterProps` and `CollectionPreferencesProps` come from `@aziontech/ui/use-collection`.

## Events

| Event      | Payload               | Notes                                                                                       |
| ---------- | --------------------- | ------------------------------------------------------------------------------------------- |
| `refresh`  | `(event: MouseEvent)` | Refresh was activated; the host calls `refresh()` (server mode) or reloads its items.       |
| `download` | `(event: MouseEvent)` | Download was activated while enabled; the host writes the CSV (`exportCsv`, `exportItems`). |

## Slots

| Slot      | Props | Notes                                                                                                                                   |
| --------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `leading` | —     | A control that leads the row, before the filter (a saved-view `Select`); it sizes itself and takes its own line when the row is narrow. |
| `trailing` | —     | Controls after Refresh and Download and before the preferences, such as a bulk action on the selected items. |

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

## Motion & Animations

_none_ (the Refresh spinner is owned by `icon-button`, the dialog motion by `collection-preferences`).

## Tokens

| Region               | Token (TOKENS.md)         |
| -------------------- | ------------------------- |
| gap leading → filter | `var(--spacing-xs)`       |
| gap filter → buttons | `var(--layout-group-gap)` |
| gap between buttons  | `var(--spacing-xs)`       |
| gap row → note       | `var(--spacing-2xs)`      |
| note text            | `.text-body-sm`           |
| note colour          | `var(--text-muted)`       |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: owned by `property-filter`, `icon-button` and `collection-preferences` (`focus-ring`).
- Keyboard map: `Tab` moves through the leading control, the filter, Refresh, Download, the trailing controls and the preferences (or Columns, then View settings), in that order; `Enter`/`Space` activates a button; `/` focuses the filter (the filter's shortcut, obeys the keyboard-shortcuts switch); `Esc` closes the filter suggestions, the preferences dialog, the Columns menu or the View settings popover (owned by them); the Columns menu moves with the arrow keys and toggles with `Enter`/`Space` (owned by `dropdown-menu`).
- ARIA: the filter is named by `label`; Refresh, Download and View settings are icon buttons named by their locale text (the Columns trigger too below 40rem), the View settings popover is labelled by its trigger, Download's name changes with `downloadScope`; a disabled Download keeps focus with `aria-disabled` and its reason in `title`; Refresh sets `aria-busy` while `loading` (from `icon-button`); the note is plain text after the row, read in order, with no live region, and the filter field names it in `aria-describedby` (an id from `useId`), so a screen reader reads it when the field takes focus.
- Contrast ≥4.5:1: the note is `--text-muted` on the page surface, a documented pair.
- Touch target ≥44×44 px on a coarse pointer: owned by `icon-button` and the filter field.

## Internationalization

| Key                                      | English source                                            | Override prop |
| ---------------------------------------- | --------------------------------------------------------- | ------------- |
| `tableRefreshButton.label` (reused)      | Refresh                                                   | —             |
| `collectionControls.download`            | Download CSV                                              | —             |
| `collectionControls.downloadPage`        | Download this page as CSV                                 | —             |
| `collectionControls.downloadUnavailable` | This list cannot be downloaded.                           | —             |
| `collectionControls.downloadEmpty`       | Nothing to download.                                      | —             |
| `collectionControls.downloadDisabled`    | Available once the list loads.                            | —             |
| `collectionControls.filterUnavailable`   | Filtering by {properties} is not available for this list. | —             |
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

## Right-to-left

- Layout: logical flex order only; the filter sits at the start, the buttons at the end, and both flip under `dir="rtl"`; the note is `text-start`.
- Icons: `az-refresh`, `az-download`, `az-columns-3`, `az-sliders-vertical` and the cog are not directional and are not mirrored.
- Keyboard: no arrow-key navigation of its own.
- User data: property labels in the note are plain text from the host; the filter isolates its tokens itself.

## Responsive

- Container queries: none: the row is a flex line where the filter takes the free width (`min-w-0 grow`) and the buttons keep their size.
- Narrow (≤ 640 px or a narrow container): the filter shrinks first and its tokens wrap under the field (owned by `property-filter`); the three buttons stay on the row; the note wraps. A `leading` control takes its own line once the filter and buttons would get less than `--container-3xs`.
- Touch: the buttons are 32 px with a 44 px hit area on `pointer: coarse` (`icon-button`); the tooltips repeat the accessible name and nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: 44 KB gzip for `./collection-controls`, `entryOnly`, in `.size-limit.json`; measured 42.9 KB. The entry holds the filter, Refresh and Download; the preferences dialog (`collection-preferences`, with its dialog and drawer) and the two menus each load in their own lazy chunk, only for the `preferencesType` in use, behind a still trigger of the same size and name, so the row never shifts (decision F13-RF-INT-6).
- Runtime budget: none: the row renders four controls; the filtered property list is one `computed`.
- Heavy parts: the preferences dialog, the Columns menu and View settings load lazily (`defineClientLazy`): the server and the first client render draw the still trigger, and the real one replaces it once its chunk arrives; the tooltip loads lazily.

## Examples

- Default: bound to `useCollection` in client mode over a short list.
- Server: `useCollection` in server mode with `downloadScope="page"` and `filterableKeys`; justified because the reduced states are what server mode changes, and the docs must show them.
- Loading: `loading` makes Refresh spin.
- Disabled: `disabled` while the first load has not finished.
- With leading: a saved-view `Select` in the `leading` slot and `showDownload` false; justified because the slot and the hidden Download change the row's layout, and the docs must show them.
- Menus: `preferencesType="menus"` with `columnGroups`, no Refresh and a bulk Delete in the `trailing` slot; justified because the Columns menu (grouped) and View settings replace the dialog, and the docs must show them.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Variants + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Variants/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
