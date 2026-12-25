---
title: Citation
description: "An inline reference in generated text: a small rounded chip with the mark of the source's site (its favicon, its icon, or its first letter on a colour of its own) and the site's name (`Azion`, else the host of `href`…"
import: "@aziontech/ui/citation"
structure: monolithic
stability: preview
url: https://design.azion.run/components/citation
md_url: https://design.azion.run/components/citation.md
json_url: https://design.azion.run/components/citation.json
---

# Citation

> An inline reference in generated text: a small rounded chip with the mark of the source's site (its favicon, its icon, or its first letter on a colour of its own) and the site's name (`Azion`, else the host of `href` without `www.`), and `+N` when one marker cites several sources (`[1][2]`, `[1, 2]`). Hovering, focusing or pressing the chip opens one card that stacks every cited source. `StreamingResponse` renders it for every run of `[n]` markers.

- Import: `import Citation from '@aziontech/ui/citation'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [citation.json](citation.json)

## Usage

```vue
<script setup>
  import Citation from '@aziontech/ui/citation'

  const sources = [
    {
      title: 'Real-Time Purge',
      href: 'https://www.azion.com/en/documentation/',
      description: 'Removes a cached object from every data center in a few seconds.',
      site: 'Azion',
      publisher: 'Azion Technologies',
      publishedAt: '2026-03-02'
    },
    { title: 'aziontech/azion', href: 'https://github.com/aziontech/azion', site: 'GitHub' }
  ]
</script>

<template>
  <p>
    Purges reach every data center in seconds
    <Citation :indexes="[1, 2]" :sources="sources" />.
  </p>
</template>
```

## When to use

- A statement in a generated response that comes from one or more specific sources.

## When not to use

- A link the reader is meant to follow as part of the prose: a normal link.
- Footnotes in documentation: `doc-prose` conventions.

## Do

- Number in order of first use: [1], [2], [3]; the numbers stay in the accessible name.
- Give each web source a `site` name (`Azion`, `GitHub`) and, when you have one, its favicon as `image`; a bare host reads as a URL.
- Give each source its `publisher` and `publishedAt` when you have them.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `href` was removed: pass the source numbers as :indexes and the response's sources as :sources; the chip shows the site name and opens a card with the title and link.
- `index` was removed: pass the source numbers as :indexes and the response's sources as :sources; the chip shows the site name and opens a card with the title and link.
- `title` was removed: pass the source numbers as :indexes and the response's sources as :sources; the chip shows the site name and opens a card with the title and link.

## Related

- [sources](sources.md): the toggle and in-place list of every source of the response.
- [streaming-response](streaming-response.md): renders citations from `[n]` in Markdown.
- [hover-card](hover-card.md): the card a chip opens.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `indexes` | `number[]` |  | **Required.** 1-based numbers of the sources this reference cites, in order: `[1]` gives `[1]`, `[1][3]` and `[1, 3]` give `[1, 3]`. |
| `sources` | `SourcesItem[]` | `[]` | The sources of the response, in citation order; `indexes` point into it. A number with no source renders as a plain numbered note. |

## States

- A chip is a `button` that opens the card: after 300 ms of hover or focus, at once on a press; a mouse press keeps it open, a touch or keyboard press toggles it. `Escape`, a press outside or moving the pointer away closes it.
- `data-state="open|closed"` on the chip; `data-slot="citation"` on the root, so `ChatMessage`'s Read aloud skips it.
- The chip text is the first source's site name (else its host, else its title), cut with an ellipsis at 100 px (`max-w-25`, the width ChatGPT caps its citation chip at); `+N` counts the other sources. The hover card names every source in full.
- The card stacks every cited source in an `<ol>` that runs edge to edge in the card, so the dividers between items reach both sides of the card; there is no divider above the first or below the last item. Each item is the `Sources` row: the 20 px mark at the inline start; the title on one line, cut with an ellipsis (a link when `href` is safe, external URLs in a new tab); `site · publisher · date` under it (`publishedAt` as a medium date in the reader's locale; parts it lacks are left out). A linked row takes the same hover fill as a `Sources` row, inset 4 px from the dividers and the card edges. No underline, no `description`, no pager.
- No resolvable source: a `role="note"` chip with the numbers and no card.
- Not applicable: `disabled`, `readonly`, `invalid`, `loading`, `error` and `empty` (a reference with nothing to open is the note chip above).
- The mark is the source's `image` (favicon), else its `icon`, else its first letter on one of seven chart series colours picked by a stable hash of the host, so neighbouring sites rarely share a colour. A favicon that fails to load falls back to the letter.

## Accessibility

- Keyboard map: `Tab` reaches the chip and opens the card after the delay; `Enter` / `Space` toggles it; `Tab` from an open chip moves into the card and through every source link in order; `Escape` closes it and returns focus to the chip.
- ARIA: the chip is named with the site first so the name holds the visible text (WCAG 2.5.3): `Source 1, Azion: Real-Time Purge`, `Azion +2, sources 1, 2, 3`, or `Source 1: <title>` without a site; it carries `aria-expanded` and, while open, `aria-controls` and `aria-describedby` to the card. The marks are `aria-hidden`; the card is an `<ol>`.
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`) or `image`: the title is plain text, the mark falls back to the icon or letter.
- Extension points: the root carries `data-slot="citation"` and the `data-testid` fallback `citation` (a consumer `data-testid` wins; the card is `__card`, its list `__list`, a row `__row`); a consumer `class` and every attribute reach the root through `$attrs`. `CitationProps` is exported from `./citation`, and `SourcesItem` from `./sources`.

## Right-to-left

- Layout: logical padding; the mark sits at the inline start of the chip and the card. In a response (`StreamingResponse`), one normal space separates the chip from the word before, none from the punctuation after (`.` `,` `;` `:` `)`).
- Icons: site icons and favicons do not mirror; the external-link glyph stays as drawn.
- Keyboard: none.
- User data: site names, titles and publishers render with the document direction; the `+N` count is `dir="ltr"`, so the plus sign stays before the number.

## Responsive

- Container queries: none: the chip is at most 100 px wide (`max-w-25`) and cuts its text with an ellipsis; the card is at most `--container-xs` and fits the viewport.
- Narrow: unchanged.
- Touch: a tap toggles the card (hover is ignored for touch); a tap outside closes it. The chip is drawn 20 px tall; an invisible hit area answers across at least 24 px on a fine pointer and 44 px on a coarse one, as `Chip`'s remove button does.
- Reflow: inline.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `citation.label` | `Source {index}: {title}` | — |
| `citation.labelMany` | `{site} +{more}, sources {indexes}` | — |
| `citation.labelUntitled` | `Source {index}` | — |
| `citation.labelWithSite` | `Source {index}, {site}: {title}` | — |
| `common.newTab` | `(opens in a new tab)` | — |

- Formatting: `Intl.NumberFormat`; `publishedAt` with `Intl.DateTimeFormat` (`dateStyle: 'medium'`), a date-only string kept on its day.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it inside an answer's sentence to show where a claim comes from. Two references in a sentence, each a chip with the site's mark and name. The second cites three sources, so it shows `+2`. Hovering or pressing a chip opens one card that lists every cited source as a row that fills on hover, like the rows of `Sources`: the mark, the linked title, then the site, publisher and date, with a divider between rows that runs edge to edge.

File: `examples/citation/default.vue`

### Without source

Use it to see what a marker with no matching source draws. A marker whose number points at no source, here `[2]` in a response with one source, renders as a plain numbered note with no card.

File: `examples/citation/without-source.vue`
