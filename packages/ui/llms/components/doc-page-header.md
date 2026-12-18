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
- Put a page's status (a Preview `Tag`) in the `title-trailing` slot, never inside the `title` slot: inside the title it scrolls away with a long name on a phone, outside it stays in view.
- Put the title's line controls (a `DocPager`, one icon button) in the `actions` slot and keep them compact: they never shrink, so every pixel they take is a pixel the title scrolls under on a phone.
- Fill the `description` slot only when the deck needs markup: a command the reader copies (`npx @aziontech/ui add <id>`) sits in `code`, a reference is a link. A plain sentence stays the `description` prop.

## Don’t

- For an application screen's title: that is `PageHeader`, which carries console actions rather than a Copy Page control.
- For a section heading inside a page: the content's own `h2` does that, and the masthead's `h1` is chrome.
- The documentation home: use `DocHero` (display title, `Get started` and `CopyPromptButton`), then `DocAgentCard`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- `DocProse`: the body below it. The masthead's `h1` is chrome, so authored content starts at `h2`.
- `DocTableOfContents`: the rail beside the body, which lists those `h2`s.
- `DocPager`: the compact previous / next arrows a component page puts in the `actions` slot, on the title's line (decision OD-1217-9). Its pair at the foot of the page is `DocPreviousNext`.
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
| `title-trailing` | — | A short fact beside the name, such as a Preview `Tag`. It sits outside the title scroller, so it never scrolls away: right after the name while the name fits, pinned at the strip's end before the `actions` once the name scrolls. |
| `actions` | — | A control on the title's line (a `DocPager`); filled, the title keeps one line beside it at every width. Empty by default; the meta line carries the page's actions. |
| `details` | — | Rows between the deck and the meta line — a page's own facts, tags or references. |

## States

- Visual states: `default`. The masthead holds no interactive state of its own apart from the title scroller below; each meta-line entry owns its own hover, focus and tooltip.
- Each region renders only when it has content: no breadcrumb, deck, or meta line appears empty. An unfilled slot with a `v-if`-ed fallback renders no element, so a masthead with no trail pays no gap for the region; an empty `metaActions` with no date renders no meta line at all.
- `data-undated` on the meta line when there is no date: the line then starts with a `text` button, whose label sits one spacing step inside its own box, so the row is pulled left by exactly that padding to keep the ink on the column.
- The rules between entries render from `md` up only. Below that the line wraps per entry, and a rule at the end of a wrapped line has nothing after it.
- Without the `actions` slot the title region is as before: the `h1` (or the `title` slot) takes the line and wraps. With `title-trailing` filled and no `actions`, the region is a wrapping row (`data-trailing`): the name, then the trailing content `--spacing-sm` after it, moving under the name when the line is too narrow.
- `title-trailing` renders in its own wrapper (`${testId}__title-trailing`, `shrink-0`) outside the title scroller, so it is never scrolled, clipped or faded. With `actions` filled, the row holds the scroller, the trailing wrapper and the actions, in that order, `--spacing-sm` apart: the scroller sizes to its title (`flex-initial`) and only shrinks when the line is full, so on a wide screen the trailing content sits right after the name, and on a phone it stays pinned at the strip's end, before the actions, while the name scrolls under it. The actions sit at the line's end (`ms-auto`, plus `--spacing-2xs`), never shrink, and keep `--spacing-md` from the content before them.
- With the `actions` slot filled, the title region and the actions share ONE line at every width, phone included (decision OD-1217-9). The actions sit at the line's end at their natural width and never shrink (`shrink-0`); the title region sits in a scroller (`data-slot="doc-page-header-title"`, `min-w-0 flex-initial`, `overflow-x-auto`, `whitespace-nowrap`, no visible scrollbar, `py-(--spacing-2xs)` with an equal negative block margin so the descenders of a line-height-1 heading are not clipped while the row keeps its height) that keeps the built-in `h1` or the `title` slot on one line and scrolls it sideways when it does not fit, passing under the actions' edge.
- The scroller is a private part (`parts/`, not exported) that the root renders only while the `actions` slot is filled. Its first child is the title content, sized to its text (`w-max`), so a longer or shorter title resizes it.
- `data-overflow-end` on the scroller while text is hidden past its inline end edge; `data-overflow-start` while it is scrolled away from its inline start. Measured in script (`scrollWidth` against `clientWidth`, and the scroll position) through the shared `useScrollEdges` composable, called in the part's own setup: its `ResizeObserver` watches the scroller and the `w-max` title content, and is created when the part mounts and removed on scope dispose when it unmounts. A hidden run of 4 px or less counts as none, so a title that fits to the pixel never fades.
- If the `actions` slot is filled only after the header mounted, the part mounts then and starts measuring; if the slot empties, the part unmounts, its observer is disconnected and the title wraps again.
- A change of `title` (the next page of a single-page app, same header instance) resets the scroller to its inline start (`scrollLeft = 0`) and measures again, so the new title opens at its beginning with fresh attributes. A change of the `title` slot content that resizes it is caught by the `ResizeObserver` on the `w-max` content; one that keeps the same width keeps its scroll position.
- The fade is one CSS mask on the scroller: a single `linear-gradient` from transparent to opaque over `var(--doc-page-header-title-fade-start)` at the start and back to transparent over `var(--doc-page-header-title-fade-end)` at the end. The scroller declares both variables at `0%`; `data-[overflow-start]:` and `data-[overflow-end]:` each set only their own variable to `var(--spacing-lg)`, so the two edges compose in the one gradient instead of overriding each other's `mask-image`: the edge with hidden text runs from opaque to transparent over `--spacing-lg`, the last letters before the actions visibly fade while more of the title is hidden, and both edges fade at once while the title is scrolled to its middle. With neither attribute both widths are 0 and nothing fades. No class preset, no `:class` ternary.
- The faded letters are a deliberate overflow cue, not text that has to meet contrast: the full title is the `h1`'s text, read whole by assistive technology, and reached by scrolling.
- Below `md` the last-updated line takes its own row and the meta actions wrap under it, each row pulled `-ms-(--spacing-xs)` so every action's glyph starts on the date's edge. A meta action with `target="_blank"` ends with the `az-arrow-up-right` glyph (mirrored in right-to-left; hidden from assistive technology; the new-tab text is in its accessible name).

## Accessibility

- Visible focus: inherited from `Breadcrumb`, `Button` and `Tooltip`; the title scroller, while it is focusable, draws `focus-ring-inset` (it sits flush with the line, so an outer ring would be clipped) and draws its mask only while it is not focused (`not-focus-visible:`), because the mask would fade the ring over the faded edges; the ring then marks the scroller's edges, and the fade returns on blur.
- Keyboard map: `Tab` reaches the breadcrumb links, then the title scroller only while its title overflows (`tabindex="0"` then, no `tabindex` otherwise, so a title that fits is not a tab stop), then the `actions` controls, then each meta-line entry in reading order; on the focused scroller `ArrowLeft` / `ArrowRight` scroll the title natively, so a keyboard reader reaches the hidden end (WCAG 2.1.1, axe `scrollable-region-focusable`); there is no key handler, and `Home` / `End` are not part of the map (on a sideways-only scroller they scroll the page, not the title). The scroller has no role and no name of its own: it holds the `h1`, which names itself, and it is not a landmark. A `tip` opens on focus, not on hover alone, so a definition is never pointer-only. The separators are `aria-hidden`: three announced separators on the way to three controls is noise.
- ARIA: the root is a `header`. The title is the page's single `h1`, so authored content must start at `h2`. The "last updated" glyph is decorative (`aria-hidden`) because the words "Last updated" sit beside it, and an ISO date is wrapped in `<time datetime>` after the words "Last updated" so the machine-readable value survives formatting; a ready-made string ("Updated this morning") renders alone, with neither the prefix nor a `time` element.
- The ISO date is parsed and rendered in **UTC** on purpose: read as local time, a bare `2026-06-30` becomes the 29th for every reader west of Greenwich.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: each meta-line entry is a standard `small` button (28px) with its own hover surface; the title scroller pans with a finger (it is not a control and has no minimum size); the `actions` controls own their targets.
- The fade is a mask, never a colour: it reveals the canvas behind it, so it matches both themes, and under forced colours the text stays readable with no gradient painted over it.
- Extension points: `data-slot="doc-page-header"` and the `data-testid` fallback `doc-page-header` on the root, `data-slot="doc-page-header-title"` and `${testId}__title` on the scroller, the exported `DocPageHeaderProps`; a consumer `class` reaches the root through `$attrs`.
- An action with `target: '_blank'` gets an `aria-label` of its label plus ` (opens in a new tab)` (`common.newTab`), so it announces that it opens a new tab.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`); the actions sit at the line's inline end, so they move to the left in right-to-left and the title scrolls under them from the other side.
- Mask: a CSS gradient has no logical direction, so each fade carries its `rtl:` counterpart (`to right` in left-to-right, `to left` under `rtl:`); `data-overflow-end` always fades the edge the actions sit on, `data-overflow-start` the edge the title starts from. The measuring reads `Math.abs(scrollLeft)`, so the negative scroll positions of right-to-left give the same attributes.
- Icons: the meta line's `az-arrow-up-right` is mirrored as today; the `az-history` glyph is not directional.
- Keyboard: on the focused scroller the arrow keys scroll in the browser's own direction for `rtl` (native scrolling, no key handler).
- User data: none; the title is the page's own text.

## Responsive

- Container queries: none; the title's line holds one row at every width once `actions` is filled.
- Narrow (≤ 640 px): the title and the actions stay on one line; a title too long for it scrolls sideways and fades at its edges instead of wrapping. The `title-trailing` content stays on that line too, pinned before the actions, so a status such as Preview is always in view. Without `actions` the title wraps as before. The meta line wraps per entry below `md`, as before.
- Touch: the scroller pans with a finger; the hidden scrollbar is never the only way to reach the text, because the fade marks that more text is there. The `actions` controls keep their own 44 px coarse-pointer targets.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom (WCAG 1.4.10); the title's sideways scroll stays inside its own scroller. A one-line page title that scrolls sideways is the owner's decision OD-1217-9, not an exception WCAG grants; the reader still gets the whole title without scrolling it: the `h1` text is read whole by assistive technology, the page's document title carries it, and the breadcrumb's last crumb names the same page. Without the `actions` slot the title wraps, as before.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the full masthead at the top of a docs page: trail, title, deck and the meta line. The ISO date is formatted for reading and rendered in UTC, so a bare `2026-06-30` does not become the 29th west of Greenwich.

File: `examples/doc-page-header/default.vue`

### Content

#### Written date

Pass `lastUpdated` a ready-made string when the author would rather write the date themselves: it prints alone, with no prefix and no `time` element. Every region is independently optional, and an absent one closes up instead of leaving an empty row; here there is no deck.

File: `examples/doc-page-header/written-date.vue`

#### With title trailing

Use the `title-trailing` slot for a short fact about the page beside its name, such as a Preview `Tag`. It sits outside the title's scroller, so on a phone, where a long title scrolls under the arrows, the tag stays pinned before them and never scrolls away. On a wide screen it sits right after the name.

File: `examples/doc-page-header/with-title-trailing.vue`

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

#### With pager

Put a `DocPager` in the `actions` slot of a component page to step to the previous or next page from the title's line. With the slot filled, the title and the arrows share one line at every width, phone included. A title too long for the line keeps one line and scrolls sideways under the arrows, and its clipped end fades while more of it is hidden; once scrolled, its start fades too. The arrows never shrink.

File: `examples/doc-page-header/with-pager.vue`
