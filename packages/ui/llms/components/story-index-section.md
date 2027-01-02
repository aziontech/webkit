---
title: "Story Index Section"
description: "Every success story of a company as one filterable library."
import: "@aziontech/ui/story-index-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/story-index-section
md_url: https://design.azion.run/components/story-index-section.md
json_url: https://design.azion.run/components/story-index-section.json
---

# Story Index Section

> Every success story of a company as one filterable library. A left-aligned title sits over a toolbar, a search field and one select per facet (industry, solution, product) on one row, each starting with an option that clears it, then a grid of story cards and a load-more button that reveals the next page.

- Import: `import StoryIndexSection from '@aziontech/ui/story-index-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [story-index-section.json](story-index-section.json)

Below `lg` the toolbar folds to the search field (with its shorter placeholder) and a filter button that reveals the selects, with each applied facet listed under it as a removable chip. A select with more than seven options gains an option search. Each card is one link named by its company and the words it shows: the client mark in a single ink, the story's category as an overline, its description and a read cue whose arrow nudges on hover. The grid runs one column on phones, two from `sm` and three from `lg`. Search and facets combine; when nothing matches, an empty state offers to clear every filter. With no story published at all (`items` empty) the toolbar is not drawn, since a search or a filter could only return nothing. It is a page section: the site places it from a `{ _id: 'story-index-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `input`, `select`, `chip`, `button` and `empty-state`; the search, the facet selections, each select's own option search and the page count are local state, and facets can be seeded from the URL query.

## Usage

```vue
<script setup>
  import StoryIndexSection from '@aziontech/ui/story-index-section'
</script>

<template>
  <StoryIndexSection
    anchor="cases"
    title="Companies building with Azion"
    aria-label="Success stories"
    link-label="Read story"
    more-label="Load more"
    :items="[
      {
        id: 'case-gpa',
        href: '/success-cases/gpa',
        client: { name: 'GPA', logo: '/logos/gpa-extended-reversed.svg' },
        category: 'Retail',
        description: 'GPA solved a targeted DNS attack and reduced costs by 30%.',
        facets: { industry: ['Retail'] }
      }
    ]"
    :facets="[
      {
        id: 'industry',
        label: 'Industry',
        allLabel: 'All industries',
        options: [{ value: 'Retail', label: 'Retail' }]
      }
    ]"
    search-placeholder="Search by company or story"
    search-aria-label="Search success stories"
    empty-title="No stories match these filters."
    empty-action-label="View all success stories"
  />
</template>
```

## When to use

- Use StoryIndexSection for a card grid of customer stories with search and facets.

## When not to use

- For a closing row of three related stories: use `article-cards-section`.
- For the full filterable list of articles or resources: use `article-index-section`.
- For a filterable list of non-article rows (jobs): use `listing-index-section`.

## Do

- Derive each facet's `options` from the values the items carry, so every option matches at least one story.
- Give every item a `facets` entry per facet `id`; an item without one never matches a selection on that facet.
- Pass `client.logo` as any image URL or imported asset (`import gpaExtendedReversed from '@aziontech/ui/assets/gpa-extended-reversed.svg'`); the card fits a mark of any intrinsic size, so do not pre-scale or crop it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `search` was removed: split into searchPlaceholder, searchShortPlaceholder and searchAriaLabel.
- `empty` was removed: split into emptyTitle and emptyActionLabel (was action).

## Related

- [article-index-section](article-index-section.md): the filterable list of articles or resources.
- [empty-state](empty-state.md): the no-match state, at the site's own scale instead of `ListState`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `title` | `string` | `''` | Headline of the band, rendered left-aligned as its `h2`; the band renders no header when empty. |
| `items` | `StoryIndexSectionItem[]` | `[]` | The stories, in order; each is `{ id, href, client, category, description, facets?, target? }`; a story whose `target` is `_blank` opens in a new tab. |
| `facets` | `StoryIndexSectionFacet[]` | `[]` | The facet selects, in order; each is `{ id, label, allLabel, options }`. |
| `searchPlaceholder` | `string` | `''` | Placeholder of the search field; the field is omitted when this and `searchAriaLabel` are both empty. |
| `searchShortPlaceholder` | `string` | `''` | Shorter placeholder of the search field below `lg`; empty uses `searchPlaceholder`. |
| `searchAriaLabel` | `string` | `''` | Accessible name of the search field. |
| `defaultQuery` | `string` | `''` | Seeds the search field on first render; the visitor can edit or clear it like a typed search. |
| `emptyTitle` | `string` | `''` | Message of the no-match state; the state renders only with it. |
| `emptyActionLabel` | `string` | `''` | Label of the no-match state's button that clears every filter; no button renders without it. |
| `linkLabel` | `string` | `''` | Read cue at the foot of each card, also the end of its accessible name. |
| `moreLabel` | `string` | `''` | Label of the load-more button under the grid; without it every match is listed and no button renders. |
| `pageSize` | `number` | `12` | Stories listed per page when `moreLabel` is set; the load-more button reveals the next page. |
| `filterLabel` | `string` | `''` | Label of the filter button below `lg`; empty uses the locale catalog (`Filters`). |
| `seedFromQuery` | `boolean` | `false` | Seeds each facet on mount from the URL query parameter named by its `id` when the value is one of its options. |
| `ariaLabel` | `string` | `''` | Accessible name of the list of stories. |

## States

- Filtered: the search matches the client name and the description; each facet keeps the stories whose `facets[id]` holds the selected value; all filters combine
- Paged: with `moreLabel` set, the first `pageSize` matches render and the load-more button, shown while more remain, adds the next `pageSize` and moves keyboard focus to the link of the first revealed item, so focus never drops to the page when the button leaves and a screen reader reads the new item; changing the search or a facet returns to the first page
- Clearing one facet: every select starts with an option labelled by its `allLabel` that clears that facet
- Folded toolbar (below `lg`): a filter button (`aria-expanded`, `aria-controls`) beside the search field shows or hides the selects, stacked (the panel carries `data-state="open|closed"`); its label carries the number of applied facets; every facet set to a value renders a removable `chip` (`<facet label>: <option label>`) whose remove clears it and moves focus to the next chip, else the previous one, else the filter button; the field shows `searchShortPlaceholder` when set. From `lg` the selects sit on the toolbar row and the button and chips are hidden (CSS only for the layout; the placeholder switches after mount, so server and client markup match)
- Option search: a select with more than seven options renders a search field above its options and a `status` line when nothing matches
- Seeded: with `seedFromQuery`, on mount (client only) a facet takes the value of `?<id>=` in the URL when it is one of its options
- Seeded search: `defaultQuery` fills the search field on first render (server and client alike), so a page can open on a search already applied
- New tab: a story whose `target` is `_blank` links with `rel="noopener noreferrer"`
- Empty: when no story matches, the grid and the load-more button give way to `empty-state`, whose action clears the search and every facet and moves keyboard focus to the search field (on touch, or without one, the first filter control); its title is an `h3` under the band's `title`, an `h2` without one; it renders only when `emptyTitle` is set
- `data-last-row-sm` / `data-last-row-lg` mark the cards on the grid's last row so it drops its bottom rule
- Client mark: drawn at the mark row's height, at most `9rem` wide, keeping its aspect ratio; when the card is narrower than that (two columns at 200% zoom) the mark shrinks to the card's width (`min-w-0`) and stays start-aligned, so a mark of any size or aspect ratio never pushes the card past its column

## Accessibility

- Keyboard map: `Tab` moves through the filter button (below `lg`), the search field, each select, the applied-filter chips, the cards and the load-more button; the selects own their keyboard map.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the toolbar is a `search` landmark; the field is named by `searchAriaLabel` and each select trigger by its facet `label`; the list is named by `ariaLabel`; the filter button reports `aria-expanded` and controls the selects; each applied chip's remove button is named by the chip; each card link is named `client name, category, description, linkLabel`, which holds the words the card shows in their order so speech input reaches it by what it reads, followed by `(opens in a new tab)` when its `target` is `_blank`, its mark decorative (`alt=""`) and its read cue `aria-hidden`; an option search with no match shows the select panel's no-match state outside the listbox (the show-all option hides while nothing matches); after a filter or a search the match count is spoken through the page announcer (`useAnnouncer`), `No results` at zero.

## Right-to-left

- Icons: the external-link arrow (`az-arrow-up-right`) is mirrored under `dir="rtl"` by the stylesheet; its hover nudge moves toward the end edge (`rtl:` flips the `translate-x`).

## Responsive

- Container queries: none; the grid runs one column on phones, two from `sm`, three from `lg`.
- Narrow (< `lg`): the toolbar folds to the filter button and the search field; the selects stack inside the disclosure; applied facets wrap as chips.
- Touch: every card is a full-cell link; the button, field and selects are large.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; a client mark shrinks to the card's width.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `storyIndexSection.search` | `Search` | — |
| `storyIndexSection.searchFacet` | `Search {facet}` | — |
| `storyIndexSection.noMatch` | `No results found.` | — |
| `storyIndexSection.results` | `No results` / `{count} result` / `{count} results` | — |
| `storyIndexSection.filters` | `Filters` | `filterLabel` |
| `storyIndexSection.filtersApplied` | `{label} ({count})` | — |
| `common.newTab` | `(opens in a new tab)` | — |

- Every other string arrives through props.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the index to let readers search and filter a library of customer stories: type in the search field or pick a facet to narrow the grid; when nothing matches, the empty state clears every filter.

File: `examples/story-index-section/default.vue`

### States

#### No results

Pass an empty `items` list when no story is published yet: the grid gives way to the empty state, and the search and filters are not drawn, since they could only ever return nothing. A search or a filter that matches nothing shows the same state with its clear-filters action.

File: `examples/story-index-section/no-results.vue`

### Behavior

#### Paged

Set `page-size` when the library is long, here two: the grid shows the first two stories and the load-more button reveals the next page; changing the search or a facet returns to the first page. Below the large breakpoint the toolbar folds to a filter button, the shorter search placeholder and a chip per applied facet.

File: `examples/story-index-section/paged.vue`
