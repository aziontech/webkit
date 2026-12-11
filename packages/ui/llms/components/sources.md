# Sources

> The sources a generative AI response drew on (ChatGPT's Sources, Cloudscape's sources section, AI Elements Sources): a quiet toggle under the response, the stacked marks of up to three cited sources, `+N` for the rest and `Sources` with a chevron, that opens the list in place below it, one link row per source. Sources the answer searched but did not cite (`cited: false`) are listed under More, after the Citations. It sits in the message body, after the response and above `ChatMessage.Actions`. Each mark is the site's favicon (`image`), its icon, or its first letter on a colour of its own, so three sources never look alike.

- Import: `import Sources from '@aziontech/ui/sources'`
- Category: ai · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [sources.json](sources.json)

## When to use

- A response is grounded in documents, pages or records the reader may want to open or verify.

## Do

- Order items as the response first cites them, so `[1]` is item 1; put uncited items (`cited: false`) last so the numbers stay aligned.
- Use the page title as the title and the site's own name as `site` (`Azion`, `GitHub`); without `site` the host of `href` shows.
- Pass `publisher` and `publishedAt` when you have them.
- Keep the list closed by default; the inline citations are the primary path.
- Give `image` the site's favicon URL when the app has one (from the search tool's result); otherwise `icon` for a site in the icon set, or nothing for the lettered mark.

## Don’t

- Related links that the response did not use: `help-panel` links or a plain list.
- A single source: cite it inline with `Citation`; a list of one is noise.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [citation](citation.md): the inline chip whose numbers point at these items.
- [streaming-response](streaming-response.md): renders the citations; pass it the same items.
- [chat-message](chat-message.md): the toggle goes in the message body, after the response and before the action row.
- [reasoning](reasoning.md): the same quiet toggle and in-place reveal.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `SourcesItem[]` | `[]` | false | The sources behind the response, in citation order; item `n` is what `[n]` points at. |
| `title` | `string` | `''` | false | Label of the toggle that opens the list. Empty shows `Sources` and names the toggle with the count (`3 sources`). |
| `defaultOpen` | `boolean` | `false` | false | Initial open state when uncontrolled. |
| `open` | `boolean` | `undefined` | false | Two-way value (`v-model:open`). |

## Sub-components

_None. Data-driven: a source list is a record set the response already holds, like table rows.
Exports: `"./sources"`; exported type `SourcesItem` (`title`, `href?`, `description?`, `site?`,
`image?`, `icon?`, `publisher?`, `publishedAt?`, `cited?`) from `sources/types.ts`, shared with
`StreamingResponse` and `Citation`. Private parts: `parts/sources-mark.vue` draws one round mark
(stacked in the toggle and leading each row), `parts/sources-link.vue` one row of the list, and `parts/sources-item.vue` the `Citation` card row.
Composed DS components: none._

## v-model

| Model          | Type      | Default     | Emits         | Notes                                                                                                    |
| -------------- | --------- | ----------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `v-model:open` | `boolean` | `undefined` | `update:open` | The list's open state, toggled by the toggle. Unbound, the state is local and starts from `defaultOpen`. |

## States

- `data-state="open|closed"` on the root, the toggle and its chevron; renders nothing when `items` is empty.
- The root is a full-width column: the toggle, then the list.
- Toggle: the marks of the first three cited items (all items when none is cited), overlapping by 8 px; `+N` (`sources.extra`) when more items follow; `title` or `Sources`; a chevron that points to the inline end and turns down when open. The marks stay in place while the list is open. A mark is the site's favicon (`image`), else its logo (`icon`; the Azion glyph takes `text-(--primary)`), else its first letter on a colour of its own.
- List: the cited group, then More (`cited: false`) with a label over each when both exist; otherwise one unlabelled list. One `li` per source.
- Row: a link to `href` (a safe URL; `target="_blank"` for an external URL) holding the 20 px mark on the title's first line, the title on one line and one muted line under it: the `description` snippet, else `site · publisher · date` (medium date in the reader's locale; parts it lacks are left out; none, a one-line row). Both lines cut with an ellipsis. Hover fills the row; the fill is inset 1 px top and bottom so two filled rows never touch. An unsafe `href` draws the row as plain text with no hover.
- Mark: favicon (`image`, a safe URL), else `icon`, else the first letter of the site on one of seven `--chart-series-*` colours picked by a stable hash of the host; a favicon that fails to load falls back to the letter.

## Accessibility

- Visible focus: the toggle shows `focus-visible:ring-2 focus-visible:ring-(--ring-color)`; rows show an inset ring.
- Keyboard map: `Tab` reaches the toggle, `Enter` / `Space` opens or closes the list; `Tab` then walks the links in order.
- ARIA: the toggle is a `button` with `aria-expanded` and `aria-controls` on the list, named `3 sources` (it holds the visible `Sources`, WCAG 2.5.3) or by `title`; the marks and `+N` are `aria-hidden`; each group is a `ul`, labelled Citations or More when both exist; each source is a link named by its title and its line.
- WAI-ARIA patterns: `disclosure`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.
- Touch: the toggle grows to 44 px on coarse pointers.
- External links open in a new tab (`target="_blank"`, `rel`, and the `common.newTab` hint for screen readers).
- Unsafe `href` (`javascript:`, `data:`, any non-web scheme, `//host`): a plain row; an unsafe `image` is dropped.
- Contrast: the letter is `--text-default` on a 30% tint; the series ring is a solid mark (Lc 30).

## Right-to-left

- Layout: logical utilities; the marks overlap toward the inline end (`-ms`); rows start at the inline start.
- Icons: site glyphs and favicons are not mirrored; the chevron is (it points to the inline end and turns down when open).
- Keyboard: none.
- User data: site names, titles and snippets render with the document direction.

## Internationalization

| Key             | English source               | Override prop |
| --------------- | ---------------------------- | ------------- |
| `sources.cited` | `Citations`                  | —             |
| `sources.count` | `{count} source(s)` (plural) | `title`       |
| `sources.extra` | `+{count}`                   | —             |
| `sources.label` | `Sources`                    | `title`       |
| `sources.more`  | `More`                       | —             |

- Formatting: `Intl.PluralRules` and `Intl.NumberFormat` through `t()`; `publishedAt` with `Intl.DateTimeFormat` (`dateStyle: 'medium'`), a date-only string kept on its day.

## Responsive

- Container queries: none.
- Narrow: titles and lines cut with an ellipsis on one line each.
- Touch: the toggle grows to 44 px on coarse pointers.
- Reflow: no horizontal scroll.

## Examples

### Default

```vue
<script setup>
  import Sources from '@aziontech/ui/sources'

  const items = [
    {
      title: 'Real-Time Purge',
      href: 'https://www.azion.com/en/documentation/products/cache/real-time-purge/',
      description: 'Removes a cached object from every data center in a few seconds.',
      site: 'Azion',
      icon: 'az az-azion text-(--primary)',
      publisher: 'Azion Technologies',
      publishedAt: '2026-03-02'
    },
    {
      title: 'aziontech/azion: the Azion command line',
      href: 'https://github.com/aziontech/azion',
      description: 'Purge URLs, wildcards and cache keys from a terminal.',
      site: 'GitHub',
      icon: 'az az-github',
      publisher: 'aziontech'
    },
    {
      title: 'HTTP Caching (RFC 9111)',
      href: 'https://www.w3.org/Protocols/',
      description: 'How caches store responses and when they must ask the origin again.',
      publisher: 'World Wide Web Consortium',
      publishedAt: '2022-06-01'
    },
    {
      title: 'Cache-Control',
      href: 'https://www.npmjs.com/package/cache-control',
      description: 'A package that writes Cache-Control headers.',
      cited: false
    }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-md)">
    <Sources :items="items" />
  </div>
</template>
```

### Open

```vue
<script setup>
  import Sources from '@aziontech/ui/sources'

  const items = [
    {
      title: 'Real-Time Purge',
      href: 'https://www.azion.com/en/documentation/products/cache/real-time-purge/',
      description: 'Removes a cached object from every data center in a few seconds.',
      site: 'Azion',
      icon: 'az az-azion text-(--primary)',
      publisher: 'Azion Technologies',
      publishedAt: '2026-03-02'
    },
    {
      title: 'aziontech/azion: the Azion command line',
      href: 'https://github.com/aziontech/azion',
      description: 'Purge URLs, wildcards and cache keys from a terminal.',
      site: 'GitHub',
      icon: 'az az-github',
      publisher: 'aziontech'
    },
    {
      title: 'HTTP Caching (RFC 9111)',
      href: 'https://www.w3.org/Protocols/',
      description: 'How caches store responses and when they must ask the origin again.',
      publisher: 'World Wide Web Consortium',
      publishedAt: '2022-06-01'
    },
    {
      title: 'Cache-Control',
      href: 'https://www.npmjs.com/package/cache-control',
      description: 'A package that writes Cache-Control headers.',
      cited: false
    }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-md)">
    <Sources
      :items="items"
      default-open
    />
  </div>
</template>
```
