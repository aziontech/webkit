# Links, domains and overflow

A name in a table, a list or a detail panel that opens something: which component draws it, what its
mark and tooltip say, and where the extra values go.

## Cross-resource link — `TableCellLink`

A name that opens **something other than this row** (the workload a deployment belongs to, the
function an instance runs, the site a domain serves) is `TableCellLink`, in a table cell and in a
detail panel alike. It carries three rules, and each is a real bug when a hand-made copy skips one:

1. **Every external mark says where it goes.** The glyph announces the name leaves; the **tooltip
   names what it leaves for**, so the reader decides before the click. In-app (`to` plus
   `destination`) reads `Open <name> in <Module>`; off-app (`href`) reads `Open <name> in a new tab`
   and adds a visually hidden `(opens in a new tab)`.
2. **The mark is a fixed 12px `az-external-link`**, never sized from the text around it.
3. **No destination, no mark, no tooltip.** Without `href` or `to` it renders plain truncating text.

```vue list-page.vue
<template #cell-workload="{ row }">
  <TableCellLink
    :label="row.workload.name"
    :to="`/workloads/${row.workload.id}`"
    destination="Workloads"
  />
</template>
```

- `to` renders the app's registered `RouterLink`; with no router it falls back to a plain `href`.
- It is `--text-default` with no underline at rest and underlines on hover only, and it stops the
  click so the row's `@row-click` does not fire.

## Outside a table

A reference to an internal resource in a
`KeyValueList.Item` or a summary fact (the deploy summary, a details card) stays
`--text-default`, no underline at rest, underlined on hover, never the link colour. Never add an
underline at rest with a class or a wrapper. It carries the muted glyph of
its resource type in `icon`, the same glyph the resource carries in the topology and the menu:
`az az-server` for a service, `az az-box` for a resource, `az az-inbox` for a storage bucket,
`az az-globe` for a domain, `az az-github` for a repository. A domain there keeps its external
mark and takes `copyable` instead of a hand-placed `CopyButton`. A name too long for the row wraps
in full there (a fact is never cut); with `copyable` it keeps one line and scrolls sideways, and in a
table cell it stays on one line.

## Versions, glyphs and names that open in place

- **A version of a resource is a tag that opens it**: the version a deployment uploaded to
  (a storage version, a function version) sits after the resource name as a neutral `Tag` with
  `az az-tag` and `href` set to the resource at that version (the Tag renders as the link), an
  `aria-label` naming both (`Version <version> of <name>`) and a tooltip `Open <name> at version
  <version>`. Never muted mono text after a `·`, which reads as metadata and opens nothing, and
  never a hand-made anchor around a Tag.
- A provider or resource-type glyph before the name (the GitHub mark of a repository, the workload
  glyph of a workload) is `icon="az az-github"` / `icon="az az-workloads"`: muted, outside the
  link, hidden from screen readers. Never a hand-written `<i>` beside the preset.
- A name that opens something on this screen instead of an address (a setting, a rule, an account,
  a folder that lists its files) is `TableCellLink` with `clickable`: a button that reads like
  every other name (default text, the muted glyph, underline on hover) and emits `click`; `active`
  marks the open one with `aria-current`. Never `Button variant="link"` for a name in a table or a
  list: the link colour is for an action inside running text, and it makes one column read as two
  kinds of thing.

## An empty value whose fix is an action

A cell with no value whose fix is an action (`Connect Git repository` in an empty Repository
column) is `Button variant="link"` that emits an event (`connect-repository`): it is not a name,
so the link colour is what tells it apart from the names above and below it, and the app decides
where the event goes. `TableCellLink` would give it a name's tooltip
(`Open Connect Git repository`), and a `Link` with a placeholder `href="#…"` goes nowhere. The
same rule holds for an empty fact in a summary card or a `KeyValueList` (Source with no
repository yet): the action fills it. A value that exists and opens something (a deployment, an
organization, a website, a domain) is `TableCellLink` there as well, never a blue `Link`: outside
a table it sizes to its content, so it sits in a `KeyValueList.Item` or a `SummaryFact` with no
wrapper. A standalone call to action under the facts (Add custom domain, View customer profile)
stays a `Link`.

## One preset, no copies

Do not re-type its markup per call site. The hand-made copies drift on every axis at once (glyph,
icon size, underline at rest, tooltip or none), and a `Tooltip` trigger in a flex cell needs
`shrink!` to let the name truncate, which the preset already sets.

## Domain cell — `TableCellLink` with `more` and `copyable`

The copy button never sits flush against the domain (its x-position would then vary per row with
the domain's length). `copyable` pins it to the cell's end edge, the link truncates and the cell
fills its column, so every copy button lines up. `more` puts the other domains behind a `+N`
`OverflowCount`:

```vue list-page.vue
<template #cell-domains="{ row }">
  <TableCellLink
    :label="row.domains[0]"
    :href="`https://${row.domains[0]}`"
    :more="row.domains.slice(1).map((label: string) => ({ label, href: `https://${label}` }))"
    :noun="{ one: 'domain', other: 'domains' }"
    copyable
  />
</template>
```

The value keeps its order under `dir="rtl"` (`dir="auto"` on the name). Use this on **every** list
that shows a domain; four lists each with their own copy is how one ends up without the copy button.

## "+N" overflow — `OverflowCount`, not a wrapped list

When a cell holds a primary value plus more of the same kind, show the primary and an
`OverflowCount` (`@aziontech/ui/overflow-count`) with the hidden ones. It is the overflow rule of
`/azion-ui-ux-heuristics` built once: a chip named `Show all <n> <noun>`, a popover with the summary
(`12 domains`, `10 of 34 domains`), a search box past 7 items, Load more in batches of 10, a no-match
line quoting the query, a polite status region, and a reset when it closes. Pass only the hidden items
and a `noun`; an item with `href` opens in a new tab, and the `item` slot takes a router link.
`TableCellLink` (`more`) and `TableCellTags` already use it.
