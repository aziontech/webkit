---
title: Sources
description: "The sources a generative AI response drew on."
import: "@aziontech/ui/sources"
structure: monolithic
stability: preview
url: https://design.azion.run/components/sources
md_url: https://design.azion.run/components/sources.md
json_url: https://design.azion.run/components/sources.json
---

# Sources

> The sources a generative AI response drew on (ChatGPT's Sources, Cloudscape's sources section, AI Elements Sources): a quiet pill on the response's action row, the stacked marks of up to three cited sources, `Sources` and `+N` for the rest, that opens the list in a panel over the page, one link row per source. Sources the answer searched but did not cite (`cited: false`) are listed under More, after the Citations. It sits in the `trailing` slot of `ChatMessage.Actions`, on the same line as Copy and Feedback; under a response with no action row it stands alone. Each mark is the site's favicon (`image`), its icon, or its first letter on a colour of its own, so three sources never look alike.

- Import: `import Sources from '@aziontech/ui/sources'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- API as JSON: [sources.json](sources.json)

## Usage

```vue
<script setup>
  import Sources from '@aziontech/ui/sources'
</script>

<template>
  <Sources
    :items="[
      {
        title: 'Real-Time Purge',
        href: 'https://www.azion.com/en/documentation/',
        description: 'Removes a cached object from every data center in a few seconds.',
        site: 'Azion',
        publisher: 'Azion Technologies',
        publishedAt: '2026-03-02'
      },
      {
        title: 'aziontech/azion',
        href: 'https://github.com/aziontech/azion',
        site: 'GitHub',
        image: 'https://github.com/favicon.ico'
      },
      { title: 'Cache-Control', href: 'https://www.w3.org/Protocols/', cited: false }
    ]"
  />
</template>
```

## When to use

- A response is grounded in documents, pages or records the reader may want to open or verify.

## When not to use

- Related links that the response did not use: `help-panel` links or a plain list.
- A single source: cite it inline with `Citation`; a list of one is noise.

## Do

- Order items as the response first cites them, so `[1]` is item 1; put uncited items (`cited: false`) last so the numbers stay aligned.
- Use the page title as the title and the site's own name as `site` (`Azion`, `GitHub`); without `site` the host of `href` shows.
- Pass `publisher` and `publishedAt` when you have them.
- Keep the list closed by default; the inline citations are the primary path.
- Give `image` the site's favicon URL when the app has one (from the search tool's result); otherwise `icon` for a site in the icon set, or nothing for the lettered mark.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `anchor` was removed: the Sources pill now opens a panel listing every source, so no in-page anchor is needed; drop the prop.

## Related

- [citation](citation.md): the inline chip whose numbers point at these items.
- [streaming-response](streaming-response.md): renders the citations; pass it the same items.
- [chat-message](chat-message.md): the pill goes in the `trailing` slot of `ChatMessage.Actions`.
- [popover](popover.md): the panel the pill opens.
- [reasoning](reasoning.md): the trace behind a response, opened in place.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `SourcesItem[]` | `[]` | The sources behind the response, in citation order; item `n` is what `[n]` points at. |
| `title` | `string` | `''` | Label of the pill that opens the panel. Empty shows `Sources` and names the pill with the count (`3 sources`). |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled. |

Two-way values (`v-model:open`) are in [v-model](#v-model).

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | The panel's open state, toggled by the pill. Unbound, the state is local and starts from `defaultOpen`. |

## States

- `data-state="open|closed"` on the root and the pill; renders nothing when `items` is empty.
- Not applicable: `disabled`, `readonly`, `invalid`, `loading`, `error` (the list is data the response already holds) and `empty` (it renders nothing).
- The root is as wide as the pill and may shrink: in a narrow action row it leaves out the count, then the label, whole, so no word is cut; its name keeps them.
- Pill: the marks of the first three cited items (all items when none is cited), overlapping by 8 px; `title` or `Sources`; `+N` (`sources.extra`) when more items follow. The pill keeps its hover fill while the panel is open. A mark is the site's favicon (`image`), else its logo (`icon`; the Azion glyph takes `text-(--primary)`), else its first letter on a colour of its own.
- Panel: a `small` `Popover` centred on the pill and kept inside the screen, below or above it by the room there is, that scrolls inside when the list is long; the page under it does not move. It holds the cited group, then More (`cited: false`) with a label over each when both exist; otherwise one unlabelled list. One `li` per source.
- Row: a link to `href` (a safe URL; `target="_blank"` for an external URL) holding the 20 px mark on the title's first line, the title on up to two lines and a muted line under it, up to two lines tall: the `description` snippet, else `site · publisher · date` (medium date in the reader's locale; parts it lacks are left out; none, a one-line row). The title and the text under it are each cut with an ellipsis after two lines. Hover fills the row; the fill is inset 1 px top and bottom so two filled rows never touch. An unsafe `href` draws the row as plain text with no hover.

## Accessibility

- Keyboard map: `Tab` reaches the pill, `Enter` / `Space` opens the panel and moves focus into it; `Tab` then walks the links in order; `Escape` or an outside click closes it and returns focus to the pill.
- ARIA: the pill is a `button` with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls` on the panel, named `3 sources` (it holds the visible `Sources`, WCAG 2.5.3) or by `title`; the marks and `+N` are `aria-hidden`, and `+N` is drawn as generated content (`data-extra`, like a letter mark's `data-letter`), so the pill's visible text stays the word inside its name (axe `label-content-name-mismatch`); each group is a `ul`, labelled Citations or More when both exist; each source is a link named by its title and its line.
- WAI-ARIA patterns: `popover` (a non-modal dialog), through `Popover`.
- Touch: the pill takes a tap across 44 px on coarse pointers.
- External links open in a new tab (`target="_blank"`, `rel`, and the `common.newTab` hint for screen readers).
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): a plain row; an unsafe `image` is dropped.
- Extension points: the root carries `data-slot="sources"` and the `data-testid` fallback `sources` (a consumer `data-testid` wins; the pill is `__trigger`, the panel `__list`); a consumer `class` and every attribute reach the root through `$attrs`. `SourcesProps` and `SourcesItem` are exported from `./sources`.

## Right-to-left

- Layout: logical utilities; the marks overlap toward the inline end (`-ms`); rows start at the inline start.
- Icons: site glyphs and favicons are not mirrored.
- Hidden count: `+N` is `dir="ltr"`, so its plus stays before the number.
- User data: site names, titles and snippets render with the document direction.

## Responsive

- Narrow: titles and lines wrap to two lines, then cut with an ellipsis; the panel keeps its margin from the screen edge.
- Touch: the pill takes a tap across 44 px on coarse pointers.
- Reflow: no horizontal scroll.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `sources.cited` | `Citations` | — |
| `sources.count` | `{count} source(s)` (plural) | `title` |
| `sources.extra` | `+{count}` | — |
| `sources.label` | `Sources` | `title` |
| `sources.more` | `More` | — |
| `common.newTab` | `(opens in a new tab)` | — |

- `common.newTab` is the one shared string: it is read (visually hidden) after the title of a row that opens in a new tab; there is no override prop.
- Formatting: `Intl.PluralRules` and `Intl.NumberFormat` through `t()`; `publishedAt` with `Intl.DateTimeFormat` (`dateStyle: 'medium'`), a date-only string kept on its day.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use under a response for the sources behind it: an answer and its four sources, behind a quiet pill: the stacked marks of the first three cited sites (the Azion mark, the GitHub logo and a letter for a site with no mark), `Sources`, and `+1` for the fourth. Pressing it opens the list in a panel over the page: the cited sources under Citations and the one the answer searched but did not cite under More, each row a link that fills on hover.

File: `examples/sources/default.vue`

### States

#### Open

Use the same panel open by default on a surface where the reader is expected to check the sources.

File: `examples/sources/open.vue`

### Content

#### With title

Use `title` to say what the assistant did: the pill reads `Searched 4 pages` in place of `Sources`. Its open state is bound with `v-model:open`, so the page can keep it open between answers.

File: `examples/sources/with-title.vue`
