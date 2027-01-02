---
title: "Client Quotes Section"
description: "The client-stories band: a framed `quote-tabs` carousel of customer quotes, each signed by its author and marked by the client's logo, with one call to action under it."
import: "@aziontech/ui/client-quotes-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/client-quotes-section
md_url: https://design.azion.run/components/client-quotes-section.md
json_url: https://design.azion.run/components/client-quotes-section.json
---

# Client Quotes Section

> The client-stories band: a framed `quote-tabs` carousel of customer quotes, each signed by its author and marked by the client's logo, with one call to action under it. It is a page section: the site places it from a `{ _id: 'client-quotes-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `quote-tabs` and `button`.

- Import: `import ClientQuotesSection from '@aziontech/ui/client-quotes-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [client-quotes-section.json](client-quotes-section.json)

## Usage

```vue
<script setup>
  import ClientQuotesSection from '@aziontech/ui/client-quotes-section'
  import axur from '@aziontech/ui/assets/axur-extended-reversed.svg'
  import magalu from '@aziontech/ui/assets/magalu-extended-color.svg'
</script>

<template>
  <ClientQuotesSection
    aria-label="Client stories"
    :items="[
      {
        logo: axur,
        clientName: 'Axur',
        text: 'With Azion, we scale proprietary AI models without managing infrastructure.',
        name: 'John Smith',
        jobTitle: 'CEO at Axur'
      },
      {
        logo: magalu,
        clientName: 'Magalu',
        text: 'Azion shielded us from sophisticated cyberattacks.',
        name: 'Alex Morgan',
        jobTitle: 'Head of technology at Magalu'
      }
    ]"
    :primary-action="{ label: 'See customer stories', href: '/success-cases', trailing: true }"
  />
</template>
```

## When to use

- Rendering page JSON, or you need a whole band with no custom content: the section (`client-quotes-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`quote-tabs`).
- Use ClientQuotesSection for a band of customer quotes the reader browses by client.
- To let several customers speak in turn, one at a time, near the end of a page's argument.

## When not to use

- For one quote beside a logo wall: use `logo-wall-section`.
- For a scrolling strip of analyst recognitions: use `recognition-marquee-section`.

## Do

- Three to six items; the tabs need room for each client's mark. Six fill the wall's row from `lg` up; fewer leave empty cells at its end.
- Give each item either a registry `mark` or a `logo` URL with `clientName`, not both.
- On azion.com the client wall is in each brand's colours, not one ink: give each client its logo file from the package, `import gpa from '@aziontech/ui/assets/gpa-extended-color.svg'`, then `logo: gpa`. On the dark site use `-extended-color.svg` where the colour logo reads on black (GPA, Zoop, HeroSpark, Magalu) and `-extended-reversed.svg` where the colour logo has dark lettering (Axur, Contabilizei, Dafiti, Global Fashion Group as `gfg`); on a light page use `-extended-color.svg`. A registry `mark` (one ink, follows the theme) is for a client that ships no logo file. `catalog.json` lists every file under `imports` with `"kind": "asset"`.
- Every item needs its quotation (`text`): a card is a tab that features it, and an item without one is skipped. Do not invent a quotation to fill the wall; list the clients you have quotes for, or use `logo-wall-section` for one quotation beside a logo wall.
- The band advances on a timer like azion.com's. Set `:autoplay="false"` when the page must hold one quote (a still capture, a page with other moving content), and bind `v-model` (the selected index) to open on a quote other than the first; never wrap or re-time the band yourself.

## Related

- [quote-tabs](quote-tabs.md): the tabbed quote carousel this band frames.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | Eyebrow above the headline; shown only with a title. |
| `title` | `string` | `''` | Headline over the client cards; the band draws no header when empty. |
| `ariaLabel` | `string` | `''` | Accessible name of the quote carousel. |
| `items` | `ClientQuotesSectionItem[]` | `[]` | The quotes, in order; each is `{ text, name?, jobTitle?, mark?, logo?, clientName?, photo? }` where `mark` is a registry mark name and `logo` a mark URL named by `clientName`. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Button under the quotes; `{ label, href, trailing?, target? }`. Omitted when absent. |
| `autoplay` | `boolean` | `true` | Advances to the next quote on a timer, as `quote-tabs` does, with its visible pause control; pauses under the pointer or keyboard focus and never runs under reduced motion. |
| `autoplayInterval` | `number` | `5000` | Milliseconds each quote is held before the band advances. |

Two-way values (`v-model`) are in [v-model](#v-model).

## Assets

- Brand marks: every valid name is in [brand-marks.md](../foundations/brand-marks.md) (MCP `list_assets({ kind: "brandMarks" })`). An unknown name is not drawn as a mark: `Marquee` prints it as a typographic wordmark, the quote components show no mark.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `number` | `0` | `update:modelValue` | Index of the selected quote, passed through to `quote-tabs`; left unbound the band starts on the first quote. A click, an arrow key or the timer writes the new index back. |

## States

- Header: with a `title` the band opens on the shared section header (eyebrow and headline) above the client cards; without one the cards open the band
- Empty: when no item carries `text` the band renders nothing; an item without `text` is skipped, and the `v-model` index counts the quotes that remain
- The active quote, its progress and the tab keyboard model belong to `quote-tabs`; `autoplay`, `autoplayInterval` and `v-model` are passed straight through to it

## Accessibility

- Keyboard map: `Tab` reaches each link or button; `Enter` follows it.
- ARIA: without a title the band is an unnamed `section`; `ariaLabel` names `quote-tabs`' tablist, which is not a landmark. With a `title` the band root is a region named by it (`SectionBand` `label`), its one landmark, with the headline as its `h2`. An action whose `target` is `_blank` opens a new tab (the button adds `rel="noopener noreferrer"`) and is named by its label followed by the locale's `common.newTab` words.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band for customer quotes, as the site places it: six quotes in a framed carousel, each with its client mark and signature, and one call to action under the tabs. A band with no items renders nothing at all.

File: `examples/client-quotes-section/default.vue`

### Still

Turn `autoplay` off when the page must not move, and set `v-model` (the selected index) when it must lead with a given customer: this band stands still and opens on the second client.

File: `examples/client-quotes-section/still.vue`
