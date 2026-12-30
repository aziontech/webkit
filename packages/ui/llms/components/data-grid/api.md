# Data Grid API

> The sections of [Data Grid](../data-grid.md) this page holds in full: how it works, props, events and slots.

## Overview

**Why a component of its own.** DataGrid is not an `editable` mode of `data-table` and is not composed from `table`'s parts, for three reasons. Table's parts render the **table** pattern (`role="table"`, `cell`, every link and button its own tab stop), while a grid needs `gridcell`s inside one roving tab stop with a cell cursor; switching the roles and the focus model inside the same parts would make every read-only table pay for it. In-cell editors must be borderless and fill the cell, so they are a bare `input` and `select` styled with the tokens, not the package's `Input` and `Select`, whose frames and overlays fight a 40 px cell. And DataGrid needs no sorting, filtering or paging engine: it loads no `@tanstack/vue-table` and no virtualization library, so an editing screen stays at about 9 KB. **The rows are the edited value.** Where `data-table` takes `data` and only emits `update:data` when rows are reordered, DataGrid's rows are what the person edits, so they are its `v-model`: every committed edit writes a new array with a copy of the edited row, and `change` reports the cell, the new value and the previous one. A paste is the same edit over many cells: one new array for the whole paste, one `change` per changed cell. Adding and deleting rows are hooks: the grid emits `row-add` and `row-remove` and the app changes the rows. Thousands of rows scroll natively inside `maxHeight`, each row is laid out lazily with CSS `content-visibility: auto`, and each row re-renders only when its cells, its cursor or its range change.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | `DataGridColumn[]` | `[]` | Columns in order: `{ id, header, type?, options?, editable?, width?, minWidth?, align? }`; `type` picks the editor (default text). |
| `rowKey` | `string` | `'id'` | Field used as the stable row id (cursor, selection and edits follow it). |
| `selectable` | `boolean` | `false` | Adds a leading checkbox column with Select all. |
| `frozenFirstColumn` | `boolean` | `false` | Pins the first data column to the inline start edge while the grid scrolls sideways. |
| `readonly` | `boolean` | `false` | No cell can be edited; the cursor, range selection and copy still work. |
| `maxHeight` | `string` | `''` | Max height (CSS length) of the scrolling viewport; the header stays on top. |
| `ariaLabel` | `string` | `''` | Accessible name of the grid when no visible heading names it. |

Two-way values (`v-model`, `v-model:selectedKeys`) are in [v-model](../data-grid.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `change` | `(event: Event, edit: DataGridCellEdit)` | A cell edit was committed (Enter, Tab, blur, a toggle), or once per changed cell of a paste (`event` is the `ClipboardEvent`); `edit` is `{ row, columnId, value, previous }`. |
| `row-add` | `(event: Event)` | The `add` function of the toolbar slot ran; the app appends a row to the `v-model`. |
| `row-remove` | `(event: Event, rows: TRow[])` | The `remove` function of the toolbar slot ran with rows selected; the app removes them from the `v-model`. |
| `copy` | `(event: ClipboardEvent, text: string)` | Ctrl+C or Cmd+C copied the selected cell range as tab-separated text (rows by line), written to the clipboard through the `copy` event's `clipboardData`. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `toolbar` | { selectedRows: TRow[]; selectedCount: number; add: (event: Event) => void; remove: (event: Event) => void } | Action band above the grid (add and delete buttons); `add` and `remove` emit the row hooks. |
| `empty` | — | Shown in place of the rows when there are none. Replaces `ListState`'s empty state. |
