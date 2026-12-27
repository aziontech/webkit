# Data Grid API

> The sections of [Data Grid](../data-grid.md) this page holds in full: props, events and slots.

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
