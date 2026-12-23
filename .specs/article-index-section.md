---
name: article-index-section
category: section
structure: monolithic
status: implemented
spec_version: 8
template: 2
created: 2026-11-15
last_updated: 2026-12-23
checksum: 1d9ddd0177e56fbc9a2baa962305f3b142c82189333a71dd0782fc1d09744439
---

# ArticleIndexSection — Component Spec

## Purpose

Every article or resource of a blog or a resource hub as one ruled list, with the controls to narrow it on one row. `filters` picks the filter bar: `category-search` draws a category picker and a search field (the blog), `facets` draws one dropdown per facet (content type, category, industry) that wraps when it runs out of room (a resource hub). Each entry is a row: its cover on the left, and on the right its overline, headline, a deck and, when it has them, its writers with the byline; the row is one link named by its headline, and from `lg` up a read cue rises into its end on hover or keyboard focus. The filters combine; a facet dropdown with more than seven options gains an option search; a load-more button reveals the next page, and when nothing matches an empty state offers to clear every filter. It is a page section: the site places it from a `{ _id: 'article-index-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `toggle-group`, `select`, `input`, `avatar`, `empty-state` and `button`; the selected category, the search term, the facet selections, each dropdown's option search and the page count are local state. A row without a cover draws its client's mark in one flat ink that follows the theme.

## When to use

- Use ArticleIndexSection for the full filterable list of articles or resources; choose the filter bar with `filters`: `category-search` for the blog (category picker and search field), `facets` for a resource hub (one dropdown per facet).

## When NOT to use

- For a card grid of customer stories with search and facets: use `story-index-section`.
- For a filterable list of non-article rows (jobs): use `listing-index-section`.
- For a closing row of related articles: use `article-cards-section`.

## Related

- `article-highlight-section`: the band that opens the blog above this list.
- `story-index-section`: the card-grid library with search and facets.
- `listing-index-section`: the filterable list of job rows.

## Best practices

- With `filters="category-search"`, list the articles newest first and file every article under at least one of `categories`; keep the category list short enough to scroll on one row.
- With `filters="facets"`, give every item a `facets` entry per facet `id` it can be filtered by (an item without one never matches a selection on that facet), and keep each facet's `options` to values some item carries.
- Set `emptyTitle` (and `emptyActionLabel`) so a reader who filters everything away gets a way back; without it the list just disappears.
- Set `leading` to the number of entries a highlight band above already shows, so they are not listed twice until the reader filters.
- Leave `rowVariant` unset to get the layout that fits the filter bar: `byline` for `category-search`, `center` for `facets`.

## Usage

```vue
<script setup>
  import ArticleIndexSection from '@aziontech/ui/article-index-section'
</script>

<template>
  <ArticleIndexSection
    anchor="posts"
    all-label="All articles"
    category-aria-label="Category"
    row-label="Read article"
    more-label="Load more"
    aria-label="Articles"
    :page-size="12"
    empty-title="No articles match these filters"
    empty-action-label="View all articles"
    :categories="['Developers', 'Serverless']"
    search-placeholder="Search articles"
    search-aria-label="Search articles"
    :items="[
      {
        id: 'ship-portfolio-two-commands',
        href: '/blog/ship-portfolio-two-commands',
        image: '/media/blog/ship-portfolio-two-commands.png',
        meta: 'Developers • SEP 25, 2026',
        title: 'How I Shipped My Portfolio in Just Two Commands',
        description: 'From template to live URL with two commands.',
        authors: [{ name: 'Jane Doe' }],
        byline: 'Jane Doe · 9 min read',
        categories: ['Developers']
      }
    ]"
  />

  <ArticleIndexSection
    filters="facets"
    anchor="resources"
    title="Explore all resources"
    row-label="Read article"
    aria-label="Resources"
    :facets="[
      {
        id: 'contentType',
        label: 'Content type',
        allLabel: 'All content types',
        options: ['E-books', 'Blog']
      }
    ]"
    :items="[
      {
        id: 'mcp',
        href: '/blog/mcp',
        meta: 'Blog • OCT 14, 2026',
        title: 'Azion MCP servers',
        facets: { contentType: ['Blog'] }
      }
    ]"
  />
</template>
```

## Props

| Prop                | Type                            | Default             | Required | JSDoc                                                                                                                                                      |
| ------------------- | ------------------------------- | ------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`            | `string`                        | `''`                | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                             |
| `title`             | `string`                        | `''`                | false    | Headline beside the controls, rendered as the band's `h2`; it also names the band.                                                                         |
| `filters`           | `ArticleIndexSectionFilters`    | `'category-search'` | false    | Filter bar: `category-search` draws the category picker and the search field, `facets` draws one dropdown per facet.                                       |
| `items`             | `ArticleIndexSectionItem[]`     | `[]`                | false    | The entries, in order; each is `{ id, href, image?, mark?, meta, title, description?, authors?, byline?, categories?, facets?, target? }`.                 |
| `categories`        | `string[]`                      | `[]`                | false    | Segments of the category picker after the show-all segment (`category-search`); the picker is omitted when empty.                                          |
| `allLabel`          | `string`                        | `''`                | false    | Label of the first category segment, which shows every category (`category-search`).                                                                       |
| `categoryAriaLabel` | `string`                        | `''`                | false    | Accessible name of the category picker (`category-search`).                                                                                                |
| `searchPlaceholder` | `string`                        | `''`                | false    | Placeholder of the search field (`category-search`); the field is omitted when this and `searchAriaLabel` are both empty.                                  |
| `searchAriaLabel`   | `string`                        | `''`                | false    | Accessible name of the search field (`category-search`).                                                                                                   |
| `facets`            | `ArticleIndexSectionFacet[]`    | `[]`                | false    | The facet dropdowns, in order (`facets`); each is `{ id, label, allLabel, options }`.                                                                      |
| `rowLabel`          | `string`                        | `''`                | false    | Read cue revealed at the end of a row under hover or focus.                                                                                                |
| `moreLabel`         | `string`                        | `''`                | false    | Label of the load-more button under the list; without it every match is listed and no button renders.                                                      |
| `pageSize`          | `number`                        | `12`                | false    | Rows listed per page when `moreLabel` is set; the load-more button reveals the next page.                                                                  |
| `leading`           | `number`                        | `0`                 | false    | Leading entries left out until a filter applies, because a band above already shows them.                                                                  |
| `emptyTitle`        | `string`                        | `''`                | false    | Headline of the state when nothing matches; the state renders only with it.                                                                                |
| `emptyDescription`  | `string`                        | `''`                | false    | Sentence under the empty-state headline.                                                                                                                   |
| `emptyActionLabel`  | `string`                        | `''`                | false    | Label of the empty-state button that clears every filter; no button renders without it.                                                                    |
| `rowVariant`        | `ArticleIndexSectionRowVariant` | `undefined`         | false    | Row layout: `byline` pins the writers to the foot of the copy, `center` centres the copy; unset, `byline` for `category-search` and `center` for `facets`. |
| `categoryParam`     | `string`                        | `''`                | false    | Name of a URL query parameter that preselects a category on load and scrolls the band into view (`category-search`); off when empty.                       |
| `ariaLabel`         | `string`                        | `''`                | false    | Accessible name of the list.                                                                                                                               |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` (a row lights and its read cue rises in), `focus-visible` (inset ring on the row, the read cue rises in)
- `data-filters` on the list mirrors `filters`; `category-search` clamps the deck to two lines in `text-body-sm`, `facets` sets it in full in `text-body-lg`
- Filtered (`category-search`): the selected category keeps the entries whose `categories` hold it, the show-all segment keeps every one; the search matches the title and the description; both combine
- Filtered (`facets`): each facet keeps the entries whose `facets[id]` holds the selected value; its `allLabel` option keeps every one; the facets combine
- Option search (`facets`): a dropdown whose `options` number more than seven renders a search field above its options; shorter lists render none
- Paged: with `moreLabel` set, the first `pageSize` matches render and the load-more button, shown while more remain, adds the next `pageSize` and moves keyboard focus to the link of the first revealed item, so focus never drops to the page when the button leaves and a screen reader reads the new item; changing a filter returns to the first page
- Leading: until a filter applies, the first `leading` entries are skipped
- Empty: when no entry matches, the list and the load-more button are not rendered; with `emptyTitle` set, an `EmptyState` (search icon), at the site's own scale instead of `ListState` (decision A9-IDX-1), renders `emptyTitle` and `emptyDescription`, and an `emptyActionLabel` button clears every filter and moves keyboard focus to the search field (on touch, or without one, the first filter control); its title is an `h3` under the band's `title`, an `h2` without one
- `data-variant` on the list mirrors the row layout: `byline` spreads the copy so the byline sits at the foot, `center` centres it
- A row with no `image` draws its `mark` (the client's logo, flattened to one ink that inverts in the dark theme); an author with an `avatar` URL shows the photo, otherwise the initials
- Row height: the cover fills its cell (`object-cover`) and never sizes the row, so every row of the index takes the height of its copy whatever the image ratio.
- Broken cover: an `image` that fails to load is dropped, so the cover shows its `mark` when it has one and otherwise the plain `--bg-surface` panel, never the browser's broken-image glyph.
- A row whose `target` is `_blank` opens in a new tab (with `rel="noopener noreferrer"`)
- `categoryParam` (`category-search`): on mount (client only) a query value that matches one of `categories` selects it and scrolls the band into view

## Motion & Animations

| Trigger                                                 | Animation / Transition                                            | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover and focus fill of a row (shared linked-cell fill) | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none` |
| read cue rising in on hover or focus                    | `transition duration-moderate-01 ease-productive-entrance`        | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                 | Token (TOKENS.md)                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| row fill               | hover and focus `var(--bg-hover)`                                                          |
| cover cell             | `var(--bg-surface)`, rule `var(--border-default)`                                          |
| headline               | `text-heading-sm`, `var(--text-default)`                                                   |
| overline, deck, byline | `text-overline-sm` / `text-body-sm` (`text-body-lg` deck in `facets`), `var(--text-muted)` |
| read cue               | `text-overline-md`, `var(--text-default)`                                                  |
| avatar ring            | `var(--bg-canvas)`                                                                         |
| band headline          | `text-heading-md`, `var(--text-default)`                                                   |
| focus ring             | `var(--ring-color)`                                                                        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the headline link draws an inset ring over the whole row; the picker, field, dropdowns and button own theirs.
- Keyboard map: `Tab` moves through the filter controls, each row and the load-more button; the category picker owns its arrow-key map and each dropdown owns its keyboard map.
- ARIA: the band is a `<section>` named by `title` (`aria-label`) when one is set, with the title as its `h2`; the filter controls (category picker, field, dropdowns) are a `search` landmark, rendered only when there is a control, and the title `h2` sits outside it; the category picker is a radio group named by `categoryAriaLabel`, the field named by `searchAriaLabel`, each dropdown trigger named by its facet `label`; the list is named by `ariaLabel`; each row is an `article` whose headline (`h3`) link covers it; the cover is decorative (`alt=""`), a client mark is named by the client, and the read cue `aria-hidden`; a `_blank` row appends the visually hidden `(opens in a new tab)` to its link; the empty state is a `status`; an option search with no match announces itself as a `status`; after a filter or a search the match count is spoken through the page announcer (`useAnnouncer`), `No results` at zero.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text uses `--text-default` / `--text-muted`.
- `motion-reduce:transition-none` on every transition.
- Touch target: every row is a full-row link.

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

## Right-to-left

- Layout: logical utilities only (`border-e`, `ps-`/`pe-`); the cover cell sits at the inline start.
- Icons: the read cue's `az-arrow-up-right` is mirrored under `dir="rtl"` by the stylesheet; the search glyph and client marks do not mirror.
- Keyboard: the category picker and the dropdowns own their keyboard maps under `rtl`.
- User data: none.

## Responsive

- Container queries: none; from `lg` the toolbar sits on one row and each row splits cover and copy 2:5.
- Narrow (≤ 640 px): the toolbar stacks; the category picker scrolls sideways at full label width and fades out over its last 64 px, clear before the end edge (mirrored in right-to-left), so a cut label and its frame read as more to scroll, the facet dropdowns stack at full width; each row stacks its cover above the copy; the read cue is hidden. From `md`, where cover and copy sit side by side, the cover fills the row's height instead of keeping its 40:21 shape.
- Wide (≥ 1024 px): the category picker shares its row with the search field; when it does not fit it scrolls sideways and fades only at the edge that hides more segments, so a picker that fits keeps its closed frame.
- Touch: the category picker, the search field and the facet dropdowns all draw at the large size.
- Touch: every row is a full-row link; the read cue is a hover/focus extra, never the only affordance.
- Reflow: no horizontal page scroll at 320 px and 200 % zoom; only the category picker scrolls inside its own box, and from `sm` the facet dropdowns wrap.

## Performance

- Bundle budget: the `./article-index-section` entry in `.size-limit.json`.
- Runtime budget: filtering a few hundred entries on each keystroke or selection stays under one frame; only `pageSize` rows render at once.
- Heavy parts: none; covers load lazily.

## Examples

- Default: the blog list with the category picker and the search field.
- Facets: a resource hub with one dropdown per facet, in the centered layout.
- Empty: a list with no entries, showing the empty state from the first render; it leaves `emptyActionLabel` out because there is no filter to clear (the filtered/empty state is the section's main non-default state).

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
