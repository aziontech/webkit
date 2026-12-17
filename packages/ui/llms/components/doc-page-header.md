# Doc Page Header

> The masthead of a documentation page: where the reader is (the breadcrumb), what the page is (the title), what they can do with it (a Copy Page control that hands the page to an AI tool: or, through the `actions` slot, the consumer's own menu; the trail is likewise slottable, for an application whose crumbs route rather than navigate), the deck that says what they will have by the end, and when the content last changed. It closes on a rule spanning the column, which is what gives every `h2` below it something to be subordinate to.

- Import: `import DocPageHeader from '@aziontech/ui/doc-page-header'`
- Category: docs · Surface: docs · Structure: monolithic
- API as JSON: [doc-page-header.json](doc-page-header.json)

## When to use

- Use DocPageHeader only on documentation pages; console pages use PageHeader.
- At the top of any documentation or changelog page, above `DocProse`.

## Do

- Give every `metaActions` entry a `tip`: two or three words name a control, and only a sentence says what it does.
- Give an entry an `href` when it has a destination, so it is a real link: then prevent the default in `action-click` if the app routes in-page.
- Let `lastUpdated` come from the page's own frontmatter. It is the author's claim that the content changed, not the file's mtime.
- Put the current page last in `breadcrumbs`; it is marked `active` for you.
- Use `title` and `details` for a page ABOUT something (a tool, a product): its mark and maker are a title, and its facts belong between the deck and the meta line.
- Fill the `description` slot only when the deck needs markup: a command the reader copies (`npx @aziontech/ui add <id>`) sits in `code`, a reference is a link. A plain sentence stays the `description` prop.

## Don’t

- For an application screen's title: that is `PageHeader`, which carries console actions rather than a Copy Page control.
- For a section heading inside a page: the content's own `h2` does that, and the masthead's `h1` is chrome.
- The documentation home: use `DocHero` (display title, `Get started` and `CopyPromptButton`), then `DocAgentCard`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocProse`: the body below it. The masthead's `h1` is chrome, so authored content starts at `h2`.
- `DocTableOfContents`: the rail beside the body, which lists those `h2`s.
- `Button` / `Tooltip` / `Separator`: the meta line's entries: a quiet `text` button (an anchor when the entry has an `href`), the sentence its label has no room for, and the rule between two of them.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `''` | false | The page title. |
| `description` | `string` | `''` | false | The deck under the title; plain-text fallback for the description slot. |
| `breadcrumbs` | `BreadcrumbItemData[]` | `[]` | false | Ancestor trail, current page last. |
| `lastUpdated` | `string` | `''` | false | When the page's content last changed. ISO date, or a ready-made string. |
| `metaActions` | `DocPageHeaderAction[]` | `[]` | false | The controls on the meta line, in reading order. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `action-click` | `(event: MouseEvent, item: DocPageHeaderAction)` | Fired when a meta-line control is activated; `item` is the entry that was picked. Event first, per `event-payloads.md`. A link's default navigation is the consumer's to keep or to prevent. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `breadcrumbs` | — | The trail; replaces the built-in `Breadcrumb` fed by the `breadcrumbs` prop. |
| `title` | — | The page's name; replaces the built-in `h1`, for a title that is more than a string. |
| `description` | — | Rich deck content (a link, an inline command in `code`); the `description` prop is its plain-text fallback. |
| `actions` | — | A control on the title's line. Empty by default; the meta line carries the page's actions. |
| `details` | — | Rows between the deck and the meta line — a page's own facts, tags or references. |

## States

- Visual states: `default`. The masthead holds no interactive state of its own; each meta-line entry owns its own hover, focus and tooltip.
- Each region renders only when it has content: no breadcrumb, deck, or meta line appears empty. An unfilled slot with a `v-if`-ed fallback renders no element, so a masthead with no trail pays no gap for the region; an empty `metaActions` with no date renders no meta line at all.
- `data-undated` on the meta line when there is no date: the line then starts with a `text` button, whose label sits one spacing step inside its own box, so the row is pulled left by exactly that padding to keep the ink on the column.
- The rules between entries render from `md` up only. Below that the line wraps per entry, and a rule at the end of a wrapped line has nothing after it.
- Below `sm` a passed `actions` control leaves the title's line and stacks under it at its natural width; from `sm` up the two share one row.
- Below `md` the last-updated line takes its own row and the meta actions wrap under it, each row pulled `-ms-(--spacing-xs)` so every action's glyph starts on the date's edge. A meta action with `target="_blank"` ends with the `az-arrow-up-right` glyph (mirrored in right-to-left; hidden from assistive technology; the new-tab text is in its accessible name).

## Accessibility

- Visible focus: inherited from `Breadcrumb`, `Button` and `Tooltip`; the masthead adds no focusable element of its own.
- Keyboard map: `Tab` reaches the breadcrumb links and then each meta-line entry in reading order; a `tip` opens on focus, not on hover alone, so a definition is never pointer-only. The separators are `aria-hidden`: three announced separators on the way to three controls is noise.
- ARIA: the root is a `header`. The title is the page's single `h1`, so authored content must start at `h2`. The "last updated" glyph is decorative (`aria-hidden`) because the words "Last updated" sit beside it, and an ISO date is wrapped in `<time datetime>` after the words "Last updated" so the machine-readable value survives formatting; a ready-made string ("Updated this morning") renders alone, with neither the prefix nor a `time` element.
- The ISO date is parsed and rendered in **UTC** on purpose: read as local time, a bare `2026-06-30` becomes the 29th for every reader west of Greenwich.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: each meta-line entry is a standard `small` button (28px) with its own hover surface; nothing else is interactive.
- An action with `target: '_blank'` gets an `aria-label` of its label plus ` (opens in a new tab)` (`common.newTab`), so it announces that it opens a new tab.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the full masthead at the top of a docs page: trail, title, deck and the meta line. The ISO date is formatted for reading and rendered in UTC, so a bare `2026-06-30` does not become the 29th west of Greenwich.

File: `examples/doc-page-header/default.vue`

### Content

#### Written date

Pass `lastUpdated` a ready-made string when the author would rather write the date themselves: it prints alone, with no prefix and no `time` element. Every region is independently optional, and an absent one closes up instead of leaving an empty row; here there is no deck.

File: `examples/doc-page-header/written-date.vue`

### Layout

#### Without date

Leave `lastUpdated` out on a page that has no meaningful date. The meta entries then start the line, and the line is pulled toward the start by one step so the first label lands on the column the title and deck start on.

File: `examples/doc-page-header/without-date.vue`

#### Without meta

Leave out both the date and the entries on a page that offers no page actions: the meta line renders no element at all, and the masthead closes up under the deck. The trail is optional too.

File: `examples/doc-page-header/without-meta.vue`

### Behavior

#### Actions

Use `metaActions` for the controls on the meta line. They are data, not anatomy: one array of same-shaped entries, so a site adds, drops or reorders them without touching a component. An entry with an `href` renders as a real anchor (middle-click, copy link and open in a tab all work), and one without renders as a button; both report back through `action-click`, so an app that routes in-page calls `preventDefault()` on the click it already has. Each entry carries a `tip` because the label cannot: two or three words name the control, and the sentence saying what it does appears on hover and on focus. The rules between entries are drawn only from `md` up; below that the line wraps, and a rule at the end of a wrapped line has nothing after it.

File: `examples/doc-page-header/actions.vue`

### Compositions

#### Custom regions

Use the slots for a page about something with an identity, such as an agent or an integration. Five regions are slots over their built-ins. `breadcrumbs` replaces the `breadcrumbs` prop: the built-in renders the same component, but an application's trail must push a route instead of loading the document. `title` replaces the `title` prop: a prose page's name is a string, while a page about something is an identity, a mark beside the name and the maker above it. That is a title, so it goes where the `h1` goes rather than into a band of its own. `details` holds the rows a page carries between its deck and its meta line: the subject's facts as tags, or the references a reader might want instead of the body. `description` replaces the `description` prop: a deck that carries a command the reader copies puts it in `code`. `actions` holds a control on the title's line, empty by default, because a masthead's built-in action region is the meta line below. Everything the slots do not replace stays shared: the order, the rhythm, the type scale, and the one column every row starts on.

File: `examples/doc-page-header/slots.vue`
