---
name: media-split-stack-section
category: section
structure: monolithic
status: implemented
spec_version: 15
template: 2
created: 2026-11-05
last_updated: 2026-12-28
checksum: b7d12da25e0a9b96e3a181531bae53eb2e8167df80083e53d395a88602a66411
---

# MediaSplitStackSection — Component Spec

## Purpose

A run of large media-split bands that pile up under the site header as the page scrolls, each a centered claim with a large, outlined "learn more" button beside its picture, the whole band linking through. An optional centered section title at the medium size opens the run, as the run headers of the live product pages do. It is a page section: the site places it from a `{ _id: 'media-split-stack-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `split-stack`, `media-split`, `illustration`, `console-mockup` and `button`. Every band has a picture, and it is a drawn asset: a registered `scene`, a `ConsoleMockup` console mock (`widget`, itself a registered scene), or a registry `illustration`. The band type is a union that requires one of them; request-flow diagrams and code do not go in a media band. Every band sets its picture at the closing end, so the run reads down one edge.

## When to use

- Use MediaSplitStackSection for a run of linked claims that pile up as the reader scrolls.
- To list the solution areas or the claims of a page, one large band each, with a link through to its own page.

## When NOT to use

- For a single claim beside its picture or scene: use `media-split-section`.
- For a request-flow diagram: use `console-showcase-section` with `variant: 'diagram'`; for code: use `feature-scroll-section`.
- For small reasons in a grid: use `feature-tiles-section`.

## Related

- `split-stack`: the sticky run the bands pile up in.
- `media-split`: the band each entry renders through.

## Best practices

- Give every band one picture: `scene`, `widget` (a `ConsoleMockup` name, the product's console screen), or `illustration` (a name of the illustration registry, with `illustrationLabel`); a band takes no picture URL. The type requires one; when several are set the first in that order wins. Page JSON is untyped, so a band with none renders without its media cell, logs a development warning, and fails the site-composition check (`test/standards/site-composition.test.mjs`). A `Diagram` scene counts as none.
- Give every band an `action`; it is both the button and the link the whole band follows.

## Usage

```vue
<script setup>
  import MediaSplitStackSection from '@aziontech/ui/media-split-stack-section'
</script>

<template>
  <MediaSplitStackSection
    eyebrow="Managed Infrastructure"
    title="Stop managing regions and capacity by hand"
    :bands="[
      {
        title: 'Run closer to users',
        description: 'Handle requests close to users.',
        illustration: 'fastest-path-to-live-website',
        illustrationLabel: 'Requests served from the nearest data center',
        action: { label: 'Learn more', href: '/products/application-accelerator' }
      }
    ]"
  />
</template>
```

## Props

| Prop          | Type                           | Default | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------- | ------------------------------ | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`      | `string`                       | `''`    | false    | In-page id set on the run so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `eyebrow`     | `string`                       | `''`    | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `title`       | `string`                       | `''`    | false    | Headline of the run, rendered by the medium centered section title as its `h2`; the run renders no header when empty, and with a header each band's headline drops to an `h3`.                                                                                                                                                                                                                                                                                                                                                    |
| `description` | `string`                       | `''`    | false    | Supporting sentence under the section title.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `bands`       | `MediaSplitStackSectionBand[]` | `[]`    | false    | The bands, in order; each is `{ title, description, eyebrow?, href?, action? }` plus its required picture, one of `scene`, `widget` or `illustration` (with `illustrationLabel?` and `illustrationFill?`), where `eyebrow` is the band's overline, `href` the link the whole band follows (falling back to the action's), `scene` an Azion UI scene asset other than `Diagram`, `widget` a `ConsoleMockup` name, `illustration` a name of the illustration registry, and `action` `{ label, href, target? }` the outlined button. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`; hovering a linked band reveals its link affordance (owned by `media-split`)
- Empty: when `bands` is empty the run renders nothing, not the header, not the stack
- The header renders only when `title` is set; a band renders its button only when it has an `action`, links as a whole to its `href` (or its action's when it has none and the action does not open a new tab, so the band never opens the button's destination in a different tab), the button opening in a new tab, with `rel="noopener noreferrer"` and a new-tab note in its name, when the action's `target` is `_blank`, and renders its media cell only when it has a picture; a band's `eyebrow` sits above its headline
- Band headlines are `h2` when the run has no header and `h3` under the section title, so the outline never repeats a level
- Media precedence per band: `scene`, then `widget`, then `illustration`. A widget is inset from the cell's edges (`media-split`'s `mediaPadded`); a scene runs flush; an illustration runs flush too, drawn at four fifths of the cell's width and centred (`data-fit`), so the drawing keeps its proportion to the band instead of a small figure in the middle of the texture, with `--spacing-xl` above and below it while the band is stacked, so its frame never lands on the rules; a band with `illustrationFill` draws its illustration across the whole width of the cell instead, for a map or another full-bleed drawing
- A widget plays its beat while the pointer is over its band (`hover`), and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the band reads as the product screen
- The widget loads on demand (`defineAsyncComponent`): a run that uses none never downloads it

## Motion & Animations

_none_

## Tokens

| Region               | Token (TOKENS.md)       |
| -------------------- | ----------------------- |
| band rules and marks | `var(--border-default)` |
| anchor scroll offset | `var(--spacing-2xl)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `button` and `media-split`'s media link.
- Keyboard map: `Tab` reaches each band's media link and button; `Enter` follows them.
- ARIA: the run is a `<section>` named by its title (`aria-label`) when one is set; each band is `media-split`'s own section named by the band's title, with its headline as an `h3` under the run's `h2` (an `h2` when the run has no title); each band's action is named by its label and the band's title (`Learn more, Functions`), so five "Learn more" links read apart, and the band's media link, which repeats the action's destination, leaves the tab order; illustrations are named by `illustrationLabel`, or decorative when empty; a widget is an inert, `aria-hidden` picture of the console, so the band's copy carries its meaning.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header`, `media-split` and `button`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the run adds no motion.
- Touch target: the large buttons and the band links.

## Internationalization

- No built-in strings: every visible string arrives through props in the page's language. Widget text is product UI copy owned by `console-mockup`.
- Formatting: none.

## Right-to-left

- Layout: logical utilities only; the closing end follows the reading direction (owned by `media-split`).
- Icons: the button's trailing chevron mirrors (owned by `button`).
- Keyboard: unchanged.
- User data: none.

## Responsive

- Container queries: none; `media-split` stacks the media under the copy below `lg`.
- Narrow (≤ 640 px): one column per band; a widget and an illustration scale down with the cell.
- Touch: a widget shows its finished state instead of the hover beat; the whole band stays one link.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `media-split-stack-section` entry in `.size-limit.json` (initial chunk only); `console-mockup` is an async chunk loaded only by a band that uses it.
- Runtime budget: none: static apart from the widget beat, which runs only while its band is hovered.
- Heavy parts: `console-mockup` (each widget is its own chunk), lazy.

## Examples

- Default: carries a section `description`, a band `eyebrow`, a band `href` distinct from its button and a live `scene`.
- Product media: bands whose pictures are a `ConsoleMockup` and a registry `illustration` with its label (justified: `widget` is a render path the default does not reach).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
