# Cell recipes

Render each column with `#cell-<accessorKey>` (`#cell-actions` for the action column). The recurring
cells are **presets** (`TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTags`,
`TableCellTime`, `ResourceActions`), each imported from its own entry
(`@aziontech/ui/table-cell-<name>`, not attached to the `Table` compound): use them instead of re-typing the markup, so a cell type looks
identical across every table. `examples/table/cell-presets.vue` shows all of them in one table.

## Principal column: name the whole

**Name the whole, not one of its parts.** The principal column carries the unit a reader owns,
recognises and can open: the workload, the project, the account. It does **not** name an artifact
that unit happens to contain, with a second column beside it chipping that artifact's kind: that
spends two columns and two chips to say what the reader was not looking for. The contained thing
belongs on the record's own page, and its kind stays available as a **filter field**.

## Principal / name cell — icon + truncate + hover-underline

```vue list-page.vue
<template #cell-name="{ value, row }">
  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
    <i
      :class="presetIcon(row.preset)"
      class="shrink-0 text-[1.15em]"
      aria-hidden="true"
    />
    <span class="truncate cursor-pointer hover:underline">{{ value }}</span>
  </div>
</template>
```

`min-w-0` on the wrapper + `truncate` on the label so a long name ellipsizes instead of overflowing; the
leading glyph is `shrink-0`.

## Truncated text: the full value on hover

**Text a cell cuts off shows its whole value in a tooltip.** An ellipsis hides part of the value, so
the reader must be able to read the rest without opening the record. `Table` and `DataTable` do it
for you: hovering any `truncate` (or `line-clamp-2`) element inside a cell, header cells included,
opens a tooltip with its full text after the usual 200 ms delay, and only when the text is really
cut off: a value that fits shows nothing.

- **Put `truncate` on the element that holds the text** (`<span class="min-w-0 truncate">`), not on
  the cell or a wrapper with other content, so the tooltip reads exactly the value.
- **Never add a `title` or your own `Tooltip` for the same text.** The table already shows it, and a
  second hint stacks on the first. A preset with its own tooltip (`TableCellLink`'s "Open …", which
  names the full label) keeps it, and the table stays out of its way.
- **Touch has no hover**: the person reads the full value on the record's page, or turns on wrapped
  lines (`wrap-lines`) in the preferences.

## Leading glyphs

**A leading glyph that is the same on every row names the COLUMN; one that varies names the VALUE.**
Both are legitimate and they do different jobs: a per-row product mark tells rows apart, a constant
mark tells the reader what the column holds. What is never legitimate is a constant glyph you cannot
explain: if it varies with nothing and identifies nothing, it is decoration in the row's most
valuable space. A decorative glyph is `aria-hidden`; when it is the only thing carrying a fact (the
row's kind, say), that fact also needs a visually-hidden label, or it exists for sighted readers
only.

## Status, category or plain text

The **state** of a resource is a `StatusIndicator` (in a cell, `TableCellStatus`, below); a
**category** or a **result** is a `Tag`. Both map the value to a semantic `severity`: **never a raw
color**.

**One coloured mark per row.** A row where three columns are coloured has no emphasis left to spend
on the one fact a reader scans the list for. The state is the dot and word of `TableCellStatus`;
render every other enumerable value as a glyph plus plain text, with two exceptions the console
uses: one **category** chip (the environment, below) and one **marker** tag on the version that is
live (`Current`). If two chips both survive that test, check whether they are restating one fact.

The one highlighted value of a set (the `Owner` role among Admin / Member) is
`variant="highlight"`, the orange tint; an `Inactive` state is `neutral`, never `danger`: nothing
failed.

## Category cells

**A CATEGORY chip is one tag in one severity.** A category says _which kind_, not _how it
is going_: an environment, a type, a tier. Branching its colour (`Production` blue, everything else
grey) makes the tag carry a second meaning the reader has to learn, and it competes with the status
colour that earned the row's attention. The tag's **name** is what distinguishes the values, so the
severity is a constant. Draw it with **`TableCellCategory`** (`@aziontech/ui/table-cell-category`):
it is that constant, neutral and quiet, so two lists can never drift into two palettes. Give it the
`label` and, when the column has one, an `icon` shared by the column.

Reserve the branching severity for genuine status (`success` / `danger` / `warning`), where the
colour _is_ the information.

```vue list-page.vue
<template #cell-environment="{ value }">
  <TableCellCategory
    :label="value"
    icon="az az-layers"
  />
</template>
```

A status cell is `TableCellStatus` (below). The lint rule `azion-ui/prefer-table-cell-category`
reports a `Tag` with no `severity`, or a constant one, inside a `#cell-*` slot of `DataTable`, so
a category chip cannot slip back in as a bare `Tag`.

**A short type code is plain text, not a tag.** A value every row has and that is already a short
code (a DNS record type: `A`, `AAAA`, `CNAME`, `MX`, `TXT`) reads as text in a `truncate` span, the
way Cloudflare, Route 53, Vercel and Google Cloud DNS show it; a chip around it, `TableCellCategory`
included, adds weight to every row and says nothing the letters do not. The DNS zone records table
renders its Type column this way.

## Boolean columns and codes

**A boolean column is not a Yes / No chip.** A flag the API returns as `true` / `false` (`active`,
`is_default`, `secret`, `debug`) becomes one of three things:

- **The row's status**, when the flag is what the reader scans for: `active` renders as the Status
  column, `Active` / `Inactive` through `TableCellStatus`, never as a second chip.
- **A marker on the rows where it is true**, when it is true on few rows: a `Default` or `Current`
  tag beside the name, and nothing on the others.
- **Nothing in the table**, when it is false (or true) on almost every row: it stays in the detail
  page, and in the filter as a property when someone searches by it.

Never a column of `Yes` and `No`, a `true` / `false` text, or a chip per value.

**A code is not a label.** A cell never prints an API code (`azion_js`, `read_only`): one typed map
per code set gives the label, and the same map feeds the filter options and the form (rule
`azion-ui-api-data`).

## Status — `TableCellStatus`

```vue list-page.vue
<template #cell-status="{ value }">
  <TableCellStatus
    :label="value"
    :severity="statusSeverity(value)"
    :loading="value === 'Deploying'"
  />
</template>
```

`TableCellStatus` draws a `StatusIndicator`: a dot in the severity colour beside the word. A state
that ends on its own (`Deploying`, `Building`) passes `loading`, which turns the dot into a spinner;
a list never pulses (`live` belongs to the one status in a detail header). `statusSeverity` is one
shared helper per status set (see the chip rules above). An empty value renders a muted dash.

**State or result.** A state is what the resource is now and can change: `Active`, `Inactive`,
`Failed`, `Deploying`, `Paid`, `Open`, `Expired`. It is `TableCellStatus`. A result or a category
is a word about what happened or what kind of thing it is: `Allowed`, `Blocked`, `Clean`,
`Suspicious`, `Production`, `Owner`, `Organization`. It is a `Tag` with `size="medium"`, never
`TableCellStatus`, so the dot stays the one sign of a state across every list.

## Last modified — `TableCellTime`

A "Last modified" / "Updated" / "Deployed" column shows **a relative time** ("2 hours ago"), never a
raw absolute date. Two shapes, both from the console:

- **Who and when are separate facts** (a deployments list, a resource index whose reference shows a
  `Last Editor` column): a `Last Editor` column with an `Avatar` and the person's name in its cell slot,
  then the time column with `TableCellTime` and no `author`.
- **One column** where the screen has room for only one: `TableCellTime` with `author`, which puts the
  author's avatar before the time.

With `author`, the name is on the avatar's tooltip (an email reads as a name: `jane.doe@example.com` → `Jane Doe`); the absolute
time is on the time's tooltip and in visually hidden text, so a screen reader hears both. Every
mounted cell shares one minute clock, so "just now" turns into "1 minute ago" without a reload.
Where the text must not depend on when it renders (an example, a test, a server render the browser
hydrates), set `now` on the app's `ConfigProvider` and count the sample dates back from that constant
(`const NOW = Date.UTC(2026, 10, 10, 12)`, `new Date(NOW - 2 * HOUR)`); every cell then reads it
instead of the clock. Never build sample dates from `Date.now()` / `new Date()` in setup: the server
and the browser read different clocks, so hydration mismatches across a minute boundary.

```vue list-page.vue
<template #cell-updatedAt="{ row }">
  <TableCellTime
    :value="row.updatedAt"
    :author="row.updatedBy"
  />
</template>
```

## Tags — `TableCellTags`

A list of tags shows as many as fit the cell and moves the rest behind `+N`; it measures itself, so
the same column reads well at every width. Tags are neutral (a category, not a status).

```vue list-page.vue
<template #cell-tags="{ value }">
  <TableCellTags :items="value" />
</template>
```

## Identifier — `TableCellId`

An ID, token or other copyable value uses the **text-then-copy** shape with the copy button pinned to
the end edge, named after what it copies (`resource="workload"` → `Copy workload ID`):

```vue list-page.vue
<template #cell-id="{ value }">
  <TableCellId
    :value="value"
    resource="workload"
  />
</template>
```

## Actions — `ResourceActions`

The trailing `type: 'action'` column renders `ResourceActions` (`@aziontech/ui/resource-actions`): an
outlined ellipsis trigger named `Actions for <row name>` (so a screen reader's button list tells the
rows apart) opening the menu of `items`. An item with `severity: 'danger'` moves to its own last group.
A row whose requests appear in Real-Time Events passes `logs-href`, and one Real-Time Metrics can
filter by passes `metrics-href`: View logs and View metrics end the everyday actions. Give the column a visually hidden header (`#header-actions` →
`<span class="sr-only">Actions</span>`).

```vue list-page.vue
<template #cell-actions="{ row }">
  <ResourceActions
    :name="row.name"
    :items="[
      { value: 'edit', label: 'Edit' },
      { value: 'clone', label: 'Clone' },
      { value: 'delete', label: 'Delete', severity: 'danger' }
    ]"
    @select="(event, value) => onRowAction(event, value, row)"
  />
</template>
```

For a menu the item data cannot carry, such as a checkable item, compose `DropdownMenu`.

`@select` follows the Azion UI event contract `(event, value)`. Any interactive control in a
**non-action** cell of a row-clickable table needs `@click.stop`; the presets already stop theirs.
