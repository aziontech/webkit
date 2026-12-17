# Article Index Section

> Every article or resource of a blog or a resource hub as one ruled list, with the controls to narrow it on one row. `filters` picks the filter bar: `category-search` draws a category picker and a search field (the blog), `facets` draws one dropdown per facet (content type, category, industry) that wraps when it runs out of room (a resource hub). Each entry is a row: its cover on the left, and on the right its overline, headline, a deck and, when it has them, its writers with the byline; the row is one link named by its headline, and from `lg` up a read cue rises into its end on hover or keyboard focus. The filters combine; a facet dropdown with more than seven options gains an option search; a load-more button reveals the next page, and when nothing matches an empty state offers to clear every filter. It is a page section: the site places it from a `{ _id: 'article-index-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `toggle-group`, `select`, `input`, `avatar`, `empty-state` and `button`; the selected category, the search term, the facet selections, each dropdown's option search and the page count are local state. A row without a cover draws its client's mark in one flat ink that follows the theme.

- Import: `import ArticleIndexSection from '@aziontech/ui/article-index-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [article-index-section.json](article-index-section.json)

## When to use

- Use ArticleIndexSection for the full filterable list of articles or resources; choose the filter bar with `filters`: `category-search` for the blog (category picker and search field), `facets` for a resource hub (one dropdown per facet).

## Do

- With `filters="category-search"`, list the articles newest first and file every article under at least one of `categories`; keep the category list short enough to scroll on one row.
- With `filters="facets"`, give every item a `facets` entry per facet `id` it can be filtered by (an item without one never matches a selection on that facet), and keep each facet's `options` to values some item carries.
- Set `emptyTitle` (and `emptyActionLabel`) so a reader who filters everything away gets a way back; without it the list just disappears.
- Set `leading` to the number of entries a highlight band above already shows, so they are not listed twice until the reader filters.
- Leave `rowVariant` unset to get the layout that fits the filter bar: `byline` for `category-search`, `center` for `facets`.

## Don’t

- For a card grid of customer stories with search and facets: use `story-index-section`.
- For a filterable list of non-article rows (jobs): use `listing-index-section`.
- For a closing row of related articles: use `article-cards-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [article-highlight-section](article-highlight-section.md): the band that opens the blog above this list.
- [story-index-section](story-index-section.md): the card-grid library with search and facets.
- [listing-index-section](listing-index-section.md): the filterable list of job rows.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `title` | `string` | `''` | false | Headline beside the controls, rendered as the band's `h2`; it also names the band. |
| `filters` | `ArticleIndexSectionFilters` | `'category-search'` | false | Filter bar: `category-search` draws the category picker and the search field, `facets` draws one dropdown per facet. |
| `items` | `ArticleIndexSectionItem[]` | `[]` | false | The entries, in order; each is `{ id, href, image?, mark?, meta, title, description?, authors?, byline?, categories?, facets?, target? }`. |
| `categories` | `string[]` | `[]` | false | Segments of the category picker after the show-all segment (`category-search`); the picker is omitted when empty. |
| `allLabel` | `string` | `''` | false | Label of the first category segment, which shows every category (`category-search`). |
| `categoryAriaLabel` | `string` | `''` | false | Accessible name of the category picker (`category-search`). |
| `searchPlaceholder` | `string` | `''` | false | Placeholder of the search field (`category-search`); the field is omitted when this and `searchAriaLabel` are both empty. |
| `searchAriaLabel` | `string` | `''` | false | Accessible name of the search field (`category-search`). |
| `facets` | `ArticleIndexSectionFacet[]` | `[]` | false | The facet dropdowns, in order (`facets`); each is `{ id, label, allLabel, options }`. |
| `rowLabel` | `string` | `''` | false | Read cue revealed at the end of a row under hover or focus. |
| `moreLabel` | `string` | `''` | false | Label of the load-more button under the list; without it every match is listed and no button renders. |
| `pageSize` | `number` | `12` | false | Rows listed per page when `moreLabel` is set; the load-more button reveals the next page. |
| `leading` | `number` | `0` | false | Leading entries left out until a filter applies, because a band above already shows them. |
| `emptyTitle` | `string` | `''` | false | Headline of the state when nothing matches; the state renders only with it. |
| `emptyDescription` | `string` | `''` | false | Sentence under the empty-state headline. |
| `emptyActionLabel` | `string` | `''` | false | Label of the empty-state button that clears every filter; no button renders without it. |
| `rowVariant` | `ArticleIndexSectionRowVariant` | `undefined` | false | Row layout: `byline` pins the writers to the foot of the copy, `center` centres the copy; unset, `byline` for `category-search` and `center` for `facets`. |
| `categoryParam` | `string` | `''` | false | Name of a URL query parameter that preselects a category on load and scrolls the band into view (`category-search`); off when empty. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list. |

## States

- Visual states: `default`, `hover` (a row lights and its read cue rises in), `focus-visible` (inset ring on the row, the read cue rises in)
- `data-filters` on the list mirrors `filters`; `category-search` clamps the deck to two lines in `text-body-sm`, `facets` sets it in full in `text-body-lg`
- Filtered (`category-search`): the selected category keeps the entries whose `categories` hold it, the show-all segment keeps every one; the search matches the title and the description; both combine
- Filtered (`facets`): each facet keeps the entries whose `facets[id]` holds the selected value; its `allLabel` option keeps every one; the facets combine
- Option search (`facets`): a dropdown whose `options` number more than seven renders a search field above its options; shorter lists render none
- Paged: with `moreLabel` set, the first `pageSize` matches render and the load-more button, shown while more remain, adds the next `pageSize` and moves keyboard focus to the link of the first revealed item, so focus never drops to the page when the button leaves and a screen reader reads the new item; changing a filter returns to the first page
- Leading: until a filter applies, the first `leading` entries are skipped
- Empty: when no entry matches, the list and the load-more button are not rendered; with `emptyTitle` set, an `EmptyState` (search icon) renders `emptyTitle` and `emptyDescription`, and an `emptyActionLabel` button clears every filter
- `data-variant` on the list mirrors the row layout: `byline` spreads the copy so the byline sits at the foot, `center` centres it
- A row with no `image` draws its `mark` (the client's logo, flattened to one ink that inverts in the dark theme); an author with an `avatar` URL shows the photo, otherwise the initials
- Row height: the cover fills its cell (`object-cover`) and never sizes the row, so every row of the index takes the height of its copy whatever the image ratio.
- Broken cover: an `image` that fails to load is dropped, so the cover shows its `mark` when it has one and otherwise the plain `--bg-surface` panel, never the browser's broken-image glyph.
- A row whose `target` is `_blank` opens in a new tab (with `rel="noopener noreferrer"`)
- `categoryParam` (`category-search`): on mount (client only) a query value that matches one of `categories` selects it and scrolls the band into view

## Accessibility

- Visible focus: the headline link draws an inset ring over the whole row; the picker, field, dropdowns and button own theirs.
- Keyboard map: `Tab` moves through the filter controls, each row and the load-more button; the category picker owns its arrow-key map and each dropdown owns its keyboard map.
- ARIA: the band is a `<section>` named by `title` (`aria-label`) when one is set, with the title as its `h2`; the filter controls (category picker, field, dropdowns) are a `search` landmark, rendered only when there is a control, and the title `h2` sits outside it; the category picker is a radio group named by `categoryAriaLabel`, the field named by `searchAriaLabel`, each dropdown trigger named by its facet `label`; the list is named by `ariaLabel`; each row is an `article` whose headline (`h3`) link covers it; the cover is decorative (`alt=""`), a client mark is named by the client, and the read cue `aria-hidden`; a `_blank` row appends the visually hidden `(opens in a new tab)` to its link; the empty state is a `status`; an option search with no match announces itself as a `status`; after a filter or a search the match count is spoken through the page announcer (`useAnnouncer`), `No results` at zero.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text uses `--text-default` / `--text-muted`.
- `motion-reduce:transition-none` on every transition.
- Touch target ≥40×40 px: every row is a full-row link.

## Right-to-left

- Layout: logical utilities only (`border-e`, `ps-`/`pe-`); the cover cell sits at the inline start.
- Icons: the read cue's `az-arrow-up-right` and the search glyph do not mirror; client marks never mirror.
- Keyboard: the category picker and the dropdowns own their keyboard maps under `rtl`.
- User data: none.

## Internationalization

| Key                               | English source                                      | Override prop |
| --------------------------------- | --------------------------------------------------- | ------------- |
| `articleIndexSection.search`      | `Search`                                            | —             |
| `articleIndexSection.searchFacet` | `Search {facet}`                                    | —             |
| `articleIndexSection.noMatch`     | `No results found.`                                 | —             |
| `articleIndexSection.results`     | `No results` / `{count} result` / `{count} results` | —             |
| `common.newTab`                   | `(opens in a new tab)`                              | —             |

- Every other string (labels, placeholders, facet labels, the empty state's copy) arrives through props.
- Formatting: none; dates arrive pre-formatted in `meta`.

## Responsive

- Container queries: none; from `lg` the toolbar sits on one row and each row splits cover and copy 2:5.
- Narrow (≤ 640 px): the toolbar stacks; the category picker scrolls sideways at full label width and fades out over its last 64 px, clear before the end edge (mirrored in right-to-left), so a cut label and its frame read as more to scroll, the facet dropdowns stack at full width; each row stacks its cover above the copy; the read cue is hidden. From `md`, where cover and copy sit side by side, the cover fills the row's height instead of keeping its 40:21 shape.
- Touch: the category picker, the search field and the facet dropdowns all draw at the large size.
- Touch: every row is a full-row link; the read cue is a hover/focus extra, never the only affordance.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; only the category picker scrolls inside its own box, and from `sm` the facet dropdowns wrap.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band for a blog list, here at rest with the default `category-search` filter bar. Pick a category or type in the search field to narrow it; when nothing matches, the list and its button are left out. Azion UI ships no editorial media, so the covers here are the neutral `@aziontech/ui/assets/placeholder-image.svg`; pass your own image URLs.

File: `examples/article-index-section/default.vue`

### States

#### Empty

Set `emptyTitle` so a list whose filters match nothing renders the empty state: a search icon, its title and description, and an action that clears the category and the search. Type in the search field to see it; the action brings the list back.

File: `examples/article-index-section/empty.vue`

### Content

#### Facets

Use `filters="facets"` for a resource hub whose items have several facets: one dropdown per facet, rows in the centered layout. Pick a value in a dropdown to narrow it; the dropdowns combine, and when nothing matches the list and its button are left out.

File: `examples/article-index-section/facets.vue`
