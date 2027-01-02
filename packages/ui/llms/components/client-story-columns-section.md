---
title: "Client Story Columns Section"
description: "Three featured success stories side by side: each column is a client's mark on a face painted in the client's own brand colour, over a one-line story that links to the case."
import: "@aziontech/ui/client-story-columns-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/client-story-columns-section
md_url: https://design.azion.run/components/client-story-columns-section.md
json_url: https://design.azion.run/components/client-story-columns-section.json
---

# Client Story Columns Section

> Three featured success stories side by side: each column is a client's mark on a face painted in the client's own brand colour, over a one-line story that links to the case. With `reveal="hover"` each column is one card instead: the client's reversed logo on its brand face, which opens while hovered or focused to reveal the story line and a "Read story" cue, the whole card linking to the case; below the large breakpoint those cards stack and stay open. It is a page section: the site places it from a `{ _id: 'client-story-columns-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame` and `logo-wall`. The retired `'customer-spotlight'` `_id` resolves here with `reveal: 'hover'`.

- Import: `import ClientStoryColumnsSection from '@aziontech/ui/client-story-columns-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [client-story-columns-section.json](client-story-columns-section.json)

## Usage

```vue
<script setup>
  import dafitiLogo from '@aziontech/ui/assets/dafiti-extended-reversed.svg'
  import magaluLogo from '@aziontech/ui/assets/magalu-extended-color.svg'
  import ClientStoryColumnsSection from '@aziontech/ui/client-story-columns-section'
</script>

<template>
  <ClientStoryColumnsSection
    aria-label="Featured success stories"
    link-label="Read story"
    :cells="[
      {
        name: 'Magalu',
        logo: magaluLogo,
        href: '/success-case/magalu',
        story: 'How Magalu enhances cybersecurity with Azion.',
        logoTreatment: 'monochrome'
      },
      {
        name: 'Dafiti',
        logo: dafitiLogo,
        href: '/success-case/dafiti',
        story: 'Dafiti modernized its digital architecture.',
        logoTreatment: 'knockout'
      }
    ]"
  />
</template>
```

## When to use

- Use ClientStoryColumnsSection for three or four client cards in brand colours linking to case studies; `reveal="hover"` shows the story on hover.

## When not to use

- For a bento of client stories with photos and logos: use `client-mosaic-section`.
- For a quotation: use `client-quotes-section` or `logo-wall-section` `variant="quote"`.

## Do

- Three cells for `reveal="always"` (the grid is three columns from the medium breakpoint); three or four for `reveal="hover"`, which shares the row between them.
- With `reveal="hover"` use the client's reversed (white) logo and one sentence per story; `logoWidth` sizes the mark as a share of the card (default `35%`).
- Leave `brand` out for a client the client registry knows (`clientBrand(name)` from `@aziontech/ui/assets/client-registry`): the face reads its colours, and its ink, by `name`. Add a missing client to the registry rather than writing its hex colours into the page.
- Pass `brand` only for a one-off client the registry does not carry: `base` and `glow` may be any CSS colour, and `ink` is `'dark'` when the face is light enough that the link text must be dark. Left out, the ink is chosen by measured contrast: a hex `base` on which white text would fall under 4.5:1 (WCAG AA) takes dark ink. A cell with neither paints a black face.

## Related

- [client-mosaic-section](client-mosaic-section.md): the bento sibling.
- [logo-wall](logo-wall.md): the single-mark wall each column's face is rendered with.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `ariaLabel` | `string` | `''` | Accessible name of the list of stories. |
| `linkLabel` | `string` | `''` | Label the mark face reveals on hover and the link's accessible name. |
| `cells` | `ClientStoryColumnsSectionCell[]` | `[]` | The stories, in order; each is `{ name, logo, href, story, brand?, logoTreatment?, logoWidth? }` where `brand` is `{ base, glow, ink? }` (CSS colours painting the face, `ink` `'dark'` or `'light'`) and defaults to the client registry's colours for `name`, `logoTreatment` is `'color'`, `'monochrome'` or `'knockout'` (the shared `ThirdPartyLogoTreatment`; left out, it is `'knockout'` on a face a white mark would all but vanish on (under 1.5:1 against white, such as Dafiti's white), so a reversed mark never vanishes, and `'color'` otherwise), and `logoWidth` (read by `reveal="hover"`) sizes the mark as a share of the card. |
| `reveal` | `'always' \| 'hover'` | `'always'` | When the story shows: `always` under each face, or `hover`, where each card opens to reveal it while hovered or focused and stays open below the large breakpoint. |

## States

- At rest, in the default layout, each story carries the link label and an arrow under its line, so a card says it is a link before it is hovered
- `reveal="hover"`: each list item carries `data-state=open|closed`; one card is open at a time on large screens, every card is open below the large breakpoint; a closed card on large screens shows the link label ("Read story") at its foot, so a visitor at rest knows each card holds a story
- Empty: when `cells` is empty the band renders nothing

## Accessibility

- Keyboard map: `Tab` moves between the three mark links; `Enter` follows.
- ARIA: the band is a `<section>`; the grid is a list named by `ariaLabel` whose items are the columns; each mark carries the client `name` as `alt`, and the one focusable link per column is named "<link label>, <client>: <story>" so the story is read with it; the story panel is `aria-hidden` with `tabindex="-1"` so the case is reachable once.
- `reveal="hover"`: the list carries the one accessible name (`ariaLabel`, else the built-in "Customer stories"); each card is one link named by its content, "<client>: <story> <link label>": a visually hidden "<client>: " before the words the card shows in their order (the story, then the cue), so speech input reaches it by what it reads and the name holds the visible text; its logo is decorative (`alt=""`); focus opens the card the same way hover does and the ring is drawn inside the card; `az-arrow-up-right` mirrors under right-to-left.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `clientStoryColumnsSection.list` | `Customer stories` | `ariaLabel` (read by `reveal="hover"`) |
| `clientStoryColumnsSection.story` | `Read story` | `linkLabel` (read by `reveal="hover"`) |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band for a few success stories side by side: three equal columns, each mark on its client brand colour, read from the client registry by name, with the story line beneath. Hover a column to reveal its link line. A band with no cells renders nothing at all.

File: `examples/client-story-columns-section/default.vue`

### Reveal hover

Use `reveal="hover"` to keep the marks in front and open each story on demand: three client cards painted in each client's colours. Hover or focus a card on a wide canvas to open it: the logo rises and the story line and Read story cue slide in. On narrow canvases every card is open.

File: `examples/client-story-columns-section/reveal-hover.vue`
