# DetailDnsZone API (`detail/detail-dns-zone`)

> The sections of [DetailDnsZone](../detail-dns-zone.md) this page holds in full: Building blocks.

## Building blocks

### A. Tab bar — `PageTabs`, `Tabs` (required)

A full-bleed `PageTabs` with one `Tabs.Trigger` per tab, Main settings first and Records second, in a `sticky top-0` wrapper on the canvas fill: each tab panel scrolls in the layout's content region under the bar, and only the open tab is mounted. With `eventsHref` the bar ends with the zone's … menu, an outlined `IconButton` named by a `Tooltip` that opens a `DropdownMenu` with View in Events, on every tab. See `skills/azion-ui-navigation`.

### B. Settings sections — `SettingsGroup`, `Card`, `ItemList`, `SettingsRow`, `Input`, `FieldDescription`, `FieldError` (required)

Main settings is a form in the form column with four `SettingsGroup` bands: General, Configure your nameserver, DNSSEC and Status. Each band wraps a flush `Card :padded="false"` around an `ItemList` of `SettingsRow`s, each with a title and a one-sentence description. Name and Domain Name are large `Input`s; their required `FieldError` appears only after Save is pressed with them empty and clears as soon as the user types. See `skills/azion-ui-form`.

### C. Copyable values — `InputGroupRoot`, `Input`, `CopyButton` (required)

Values the user copies elsewhere (the three nameservers, and the key tag, algorithm, digest type and digest) are read-only large `monospace` `Input`s inside a large `InputGroupRoot` that ends with a ghost large `CopyButton`, a square as tall as the field. Their rows sit beside their title and set `stackable`, so on a phone a long digest moves under its copy at full width instead of sharing the row. A helper line under the nameservers says where to paste them.

### D. Toggles — `Switch` (required)

Enable DNSSEC and Active are compact `SettingsRow`s whose control is a `Switch`. The DNSSEC key rows appear only while DNSSEC is on.

### E. Save bar — `SaveBar`, `Button` (required)

A floating `SaveBar` slides up at the bottom of the page on the first edit, with the unsaved-changes label, an outlined Discard and a primary Save, both medium. While saving, the fieldset is disabled, Save shows its loading state and Discard is disabled. The bar leaves when Save lands or Discard restores the record.

### F. Records heading — `PageHeader`, `Button` (required)

The Records `PageHeader` is the tab's heading, an `h2` (`heading-level="2"`) under the page's only `h1`, the zone name, which is visually hidden before the tabs because the layout's breadcrumb shows it.

The Records tab opens with a small `PageHeader` titled Records with a one-sentence description, and two outlined medium actions: Documentation and Add record. Inside a resource no action is primary and the create verb is Add.

### G. Controls row — `CollectionControls` (required)

One `CollectionControls` above the table, bound with `:property-filter-props` and `:preferences-props`: its `PropertyFilter` ("Filter records") takes free text or a property token (Name, Type, Policy, Value), then Refresh, Download CSV (the table's `exportCsv`, `records.csv`) and the Preferences cog for page size and visible columns. It passes `:show-clear="false"`, since the table's no-match state carries Clear filters. `useCollection` owns the filter, sort, page and column state: the filter rewinds to the first page, ID is hidden by default and Name cannot be hidden. It is the same recipe as `view/view-table`.

### H. Records table — `Card`, `DataTable`, `TableCellId`, `TableCellLink`, `TableCellActions` (required)

`Card :padded="false"` around `DataTable :bordered="false"` bound to `useCollection`'s `tableProps` (row key, sorting, pages of 10 and the column visibility) and `:loading`. Name is `principal`. Type is plain text (A, AAAA, CNAME, MX, TXT), as DNS consoles show it, never a `TableCellCategory`. ID is `TableCellId` ("Copy record ID") and Value is `TableCellLink` with `copyable`, so their copy buttons stay pinned at the cell end while the text truncates; row actions are `TableCellActions` named after the record. Weight and Description stay blank when they do not apply; no dash, no "None".

### I. Empty and no-match — `EmptyState`, `ListState`, `Button` (required)

The table's `#empty` slot tells the two cases apart through `useCollection`'s `status`. A filter that matches nothing shows a medium `ListState` ("No matching records") with Clear filters in its `no-match-actions` slot; a zone with no records shows "No records yet" with Add record and Import zone file.

### J. Row actions — `TableCellActions`, `DropdownMenuGroup`, `DropdownMenuItem` (required)

`TableCellActions`, named after the record ("Actions for www"), opens a menu placed `bottom-end` with Edit in the first group and Delete alone in the last.

### K. Load states — `Skeleton`, `Alert` (optional)

While `loading` is set with no `zone`, Main settings shows a `Skeleton` per section; the tabs stay.

When `error` is set, a danger `Alert` with Try again takes the records table's place; the heading and the controls row stay, the controls disabled.

### L. Shortcut keycap — `Kbd` (optional)

A small `Kbd` (`aria-hidden`) inside the primary button shows its keyboard shortcut (⌘ S to save, ⌘ Enter to submit or run, Ctrl off Apple); the button carries the same keys in `aria-keyshortcuts`.
