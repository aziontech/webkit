---
surfaces: [app, site, docs]
---

# Rule: page layout — one container type per band, two rhythm steps

A page never picks its own `max-w-*`. Each band of the page carries one of the container types
that `@aziontech/theme` ships, chosen by what the band holds. This is what keeps every Azion screen
on the same column.

## Container types

| Class | Holds | Measure token |
| --- | --- | --- |
| `.layout-column` | Data: lists, home, overviews, detail dashboards (the default) | `--layout-measure` |
| `.layout-column-focused` | One task laid out in a few columns | `--layout-measure-focused` |
| `.layout-column-form` | Settings and in-page edit forms | `--layout-measure-form` |
| `.layout-form-create` | Dedicated create pages | `--layout-measure-form-create` |
| `.layout-column-form-single` | A single-column create form (one stack of fields) | `--layout-measure-form-single` |
| `.layout-column-content` | Prose: documentation, blog | `--layout-measure-content` |
| `.layout-column-site` | The marketing site frame (hero, sections, footer) | `--layout-measure-site` |

## Devices: window or box

Two scales, documented in `@aziontech/theme` ("Breakpoints and container sizes"):

- **Viewport breakpoints** (`sm:` 640, `md:` 768, `lg:` 1024, `xl:` 1280, `2xl:` 1536 px) are for
  what belongs to the window: the app shell (sidebar on desktop, navigation `Drawer` on a phone),
  overlays turning into sheets, the page boundary.
- **Container sizes** (`@container`, `@sm:` 408, `@md:` 472, `@lg:` 552, `@xl:` 644 px …, the
  `--container-*` scale) are for everything that can live in a panel: a band inside a drawer, a
  split view or a card lays out for its box, not the window. The variants compile from the theme
  scale, not Tailwind's defaults (`@2xl:` is 752 px, not 672), so write the variant and never a raw
  `@min-[47rem]:` for a size the scale has. A step that must happen inside a page column uses at
  most `@5xl:` on the site (the column caps at 1388 px) and `@6xl:` in the console (1620 px).

These components are box-aware and need nothing from the page: `Table` (scrolls sideways
inside its viewport, opt-in `stackable` rows, toolbar), `PageHeader`, `Subheader`, `SettingsRow`, `SettingsGroup`,
`SaveBar`, `Card` (its content is `@container/card`), `Alert`, `EmptyState`, `Pagination`,
`Wizard`, `HelpPanel`, `ChartCard`, `StatTile`, and the dialog and drawer body (`PanelBody`,
`@container/panel`). `KeyValueList` (two facts per row from 288 px of its own width) and `Item` reflow by themselves; `Field orientation="responsive"`
follows the nearest container.

- Write `@md:` (container) for a layout inside a band; write `md:` (viewport) only for the shell.
- Put `@container` only on a box whose width comes from its parent (a block, a grid track, a
  `flex-1` item), never on a shrink-to-fit box (`inline-flex`, `w-fit`, a popover).
- Every page reflows at 320 px with no horizontal page scroll; only code, logs, wide tables in
  scroll mode and marquees scroll sideways, inside their own box.
- Ultra-wide screens add margin, not line length: the container classes above already cap every
  band, so never widen a page past its measure.
- Touch targets (the hit area, not the drawn size) are at least 24 × 24 px, and 44 × 44 px on a
  coarse pointer (`pointer-coarse:`);
  nothing is revealed only on hover.

## Do

- Show the facts of a resource (label and value) with `KeyValueList` and leave `columns` at its
  default: two short facts share a row on a phone and in a drawer, a long one takes the whole row.
  Ask for 3 or 4 columns only when the list spans the page.
- Let a long name (service, resource, domain, bucket) wrap in full: `TableCellLink` inside the
  item does it. A long text takes `expandable`.
- Keep a value people copy (a URL, an ID, a key, a hostname, a command) on one line with its copy
  button in the middle: `CopyText`, which scrolls sideways when the value does not fit. Give it
  `:bordered="false"` for a fact, `class="w-full"` when several boxes stack; a fact that opens
  something is `TableCellLink copyable`. Never place text and a `CopyButton` by hand, and never
  break or shorten the value.
- Put one container class on each band. A tab with a table is `.layout-column` even when the tab
  next to it is a form.
- Use the same class on everything in a band that must line up: the scrolling body **and** its
  sticky action bar.
- Add `.layout-boundary` (all insets) or `.layout-boundary-inline` (sides only, for a sticky bar) on
  the same block for the page inset. The boundary widens the cap by exactly the inset.
- Start every visible box of a page on one line, the page inset: the tab row, the filter bar, the
  cards, the tables and the headings. A picked tab is a visible box, so a tab row is never pulled
  out to line up its text. `PageTabs` brings its own inset: place it at the full page width, or
  in a `<div class="-mx-(--layout-boundary-inline)">` inside a padded page.
- Space sections with `gap-(--layout-section-gap)` and the parts inside one section with
  `gap-(--layout-group-gap)`. Where the parent cannot carry a `gap`, use `.layout-section-start` /
  `.layout-group-start`.
- Build the repeated bands from their components, which already carry the right container and
  rhythm: `PageHeader` for the page heading, `Subheader` or `SettingsGroup` for a band title,
  `SettingsRow` for a settings row, `PageTabs` for a detail page's tab strip, `SaveBar` for the
  sticky action bar (`variant="plain"` is the form-column footer), and `SelectionBar` for the bulk
  actions of a multiple selection, docked at the bottom of the list's region.
- Give every action in a `PageHeader` the same `size="medium"`, so the row keeps one height. The
  create action stands out by colour, `variant="primary"`; Documentation and every other action are
  `variant="outline"`. `azion-ui/consistent-header-action-size` flags any other size.
- Let a tab panel start one group step (`--layout-group-gap`) below its tab strip. `Tabs.Content`
  already carries that top padding (and so does a Markdown `<Tabs>` in `DocMarkdown`), so put no `mt-*`, `pt-*` or `gap` of
  your own between `Tabs.List` and the panels; any other strip that switches what shows below it
  follows the same step.
- Put a filter above everything it changes, and change nothing above it. A page-wide filter (a
  year, a time range, an environment) opens the band it filters, over the metrics, the charts and the
  lists it narrows; a filter inside a card (a category toggle in a chart's header) changes only that
  card and what sits below it. When the content above must stay unfiltered, say so in its label.
- Size cards, dialogs and side columns with the container scale: `max-w-(--container-sm)` …
  `max-w-(--container-7xl)`.
- Start a screen from its block (`npx @aziontech/ui search <words>`, then `npx @aziontech/ui add
  <block-id>`, or `search_blocks` then `get_block` in the Azion UI MCP): the block already carries
  the right container and rhythm.

## Don't

- Never cut the value of a fact: no `truncate` or `line-clamp-*` inside a `KeyValueList.Item` or a
  `<dd>`. The end of a name is often what tells two apart, and touch has no hover.
- Never hand-roll a page cap: no `mx-auto max-w-[1200px]` or `max-w-7xl` on a page root.
- Never use `w-full` to mean full-bleed. Full-bleed is the absence of a container class.
- Never leave a `Card`, `StatTile` or `ChartCard` without a width as a direct child of a flex row:
  they have no intrinsic width and collapse to their content. Give it `class="w-full"` or wrap it in
  an element with `flex-1` (`azion-ui/require-container-width`).
- Never size a page body with `calc(100vh - …)`: inside `ConsoleLayout`, put `data-layout-fill` on its
  root (`azion-ui/no-viewport-height-calc`).
- Never add a third rhythm step (`gap-12`, `mt-16`) between sections or groups.
- Never stack two regions of a page closer than the group step (`--layout-group-gap`): a banner
  (`Alert`), a card or a framed table never sits flush against the next card or section heading.
  The stack that holds them carries the gap: the parent section `gap-(--layout-section-gap)`, even
  when its first child is a banner rather than a section.
- Never place a filter beside or below content it changes: a year picker next to a chart that also
  changes the metrics above it, a filter at the bottom of a card that narrows the list over it. The
  eye reads a filter as acting on what follows it; content above it that changes anyway looks
  unrelated, or unexplained.
- Never start a visible box a few pixels off that line: no negative start margin on a tab row or a
  card, and no second page inset inside a padded page.
- Never write a literal length (`px`, `rem`) for a layout width; every measure is a token.
- Never make the create action taller than the actions beside it (`size="large"` in a
  `PageHeader`): emphasis comes from `variant="primary"`, not from height.
- Never use a viewport breakpoint (`md:`, `lg:`) for a layout that lives inside a band; it breaks
  the moment the band moves into a drawer or a split view.
- Never render a `<main>`, `AppLayout`, `Sidebar` or `AppHeader` in a page: the app layout,
  composed once in `App.vue` (or in the one parent route around the routes that share it), owns
  them, and the page is the body of its default slot.

## Example

### Do

A page body inside the app layout (`ConsoleLayout`, `SiteLayout`, `DocLayout` own the `<main>`):

```html create-page.vue
<div class="layout-column-form layout-boundary flex flex-col gap-(--layout-section-gap)">
  <section class="flex flex-col gap-(--layout-group-gap)">…</section>
  <section class="flex flex-col gap-(--layout-group-gap)">…</section>
</div>
```

### Don't

```html create-page.vue
<main class="mx-auto max-w-[1100px] px-6 space-y-12">…</main>
```
