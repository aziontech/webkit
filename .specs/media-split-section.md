---
name: media-split-section
category: section
structure: monolithic
status: implemented
spec_version: 15
template: 2
created: 2026-11-05
last_updated: 2026-12-28
checksum: f07a48e0890aba857777e2c50c94919f61d32abd82d298d604cffb3757fe1f9d
---

# MediaSplitSection — Component Spec

## Purpose

One claim beside its picture, on its own frame: the copy cell with its overline, headline and sentence on one side, and the media on a raised, pixel-textured surface on the other. It is a page section: the site places it from a `{ _id: 'media-split-section', props }` entry and binds `props` straight onto it, and it composes `module`, a framed `media-split`, `button`, `illustration`, `console-mockup` and the Azion UI scene assets. The media is required and is a drawn asset: an illustration (a name of the illustration registry) or a registered scene, of which a product console widget (`widget`) is one; request-flow diagrams and code do not go in a media band; with one action the whole band links to it (unless `linked` is off), with two the band stays unlinked. The media sits beside the copy, or under it when `orientation` is `vertical`.

## When to use

- Rendering page JSON, or you need a whole band with no custom content: the section (`media-split-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`media-split`).
- Use MediaSplitSection for one marketing claim beside its picture or scene.
- To make one point beside one picture and move on (a values statement, a single product claim).

## When NOT to use

- For several claims stacked one after the other: use `media-split-stack-section`.
- For a claim beside the code that delivers it: use `feature-scroll-section` (each item's `code`); a media band shows no code.
- For a request-flow diagram: use `console-showcase-section` with `variant: 'diagram'` (the diagram as its `scene`) or `architecture-tabs-section`; a media band shows no diagram.
- For a full-width terminal session with no copy column: use `cli-terminal-section`.
- For copy beside one piece of media in a hand-built SFC that needs the `media` slot: use `media-split`.

## Related

- `media-split`: the band primitive the section is rendered with.
- `media-split-stack-section`: the stacked sibling for a run of claims.

## Best practices

- Give the band exactly one media: `scene`, `widget` (a `ConsoleMockup` name) or `illustration` (a registry name); when several are set the first of that order wins. A band with a title and no media logs a development warning, and the site-composition check (`test/standards/site-composition.test.mjs`) fails it in the shipped page JSON. A `Diagram` scene counts as no media.
- Use `size="large"` for a band that carries only its headline and description.
- Use `orientation="vertical"` for a wide scene that needs the full width of the frame under the copy.
- Turn `linked` off when the media holds controls of its own, so a click in it is not taken as a click on the band.
- Set `anchor` when another part of the page links to the band.
- Name a registry scene in `illustration` for art; the band takes no picture URL.

## Usage

```vue
<script setup>
  import MediaSplitSection from '@aziontech/ui/media-split-section'
</script>

<template>
  <MediaSplitSection
    eyebrow="Our values"
    title="Four values shape every role at Azion"
    description="Quality, Drive, Accountability, and Innovation."
    size="large"
    :scene="{ component: 'BrandGlobeScene' }"
  />
</template>
```

## Props

| Prop                    | Type                           | Default        | Required | JSDoc                                                                                                                                                                                                                               |
| ----------------------- | ------------------------------ | -------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`                | `string`                       | `''`           | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                      |
| `eyebrow`               | `string`                       | `''`           | false    | Short overline above the headline.                                                                                                                                                                                                  |
| `title`                 | `string`                       | `''`           | false    | Headline of the band, rendered by the media split as its `h2` and naming its region; the band renders nothing when empty.                                                                                                           |
| `description`           | `string`                       | `''`           | false    | Paragraph under the headline.                                                                                                                                                                                                       |
| `size`                  | `MediaSplitSectionSize`        | `'medium'`     | false    | Type scale of the copy; `large` sets the headline at heading-xl and centres the copy beside the media, `medium` aligns it to the top of the media.                                                                                  |
| `orientation`           | `MediaSplitSectionOrientation` | `'horizontal'` | false    | Axis the band splits on; `vertical` stacks the media under the copy for a wide scene.                                                                                                                                               |
| `texture`               | `TextureVariant`               | `'pixelate'`   | false    | Texture painted under the media: `dots`, `grid`, `lines`, `dither`, `pixelate` or `none`.                                                                                                                                           |
| `linked`                | `boolean`                      | `true`         | false    | Links the whole band to a lone action; turn it off when the media holds controls of its own.                                                                                                                                        |
| `scene`                 | `MediaSplitSectionScene`       | `undefined`    | false    | Scene drawn in the media cell, `{ component, props? }` naming an Azion UI scene asset other than `Diagram` and the props bound onto it; wins over every other media.                                                                |
| `widget`                | `ConsoleMockupName`            | `undefined`    | false    | Name of the product console widget drawn in the media cell when no scene is set.                                                                                                                                                    |
| `illustration`          | `string`                       | `''`           | false    | Registry name of the illustration drawn in the media cell when neither a scene nor a widget is set.                                                                                                                                 |
| `illustrationAriaLabel` | `string`                       | `''`           | false    | Accessible name of the illustration; empty keeps it decorative.                                                                                                                                                                     |
| `primaryAction`         | `MediaSplitSectionAction`      | `undefined`    | false    | First button under the copy; `{ label, href, trailing?, icon?, target?, variant? }`. When it is the only action it renders outlined with a trailing chevron, and the whole band links to it; `variant` overrides the drawn variant. |
| `secondaryAction`       | `MediaSplitSectionAction`      | `undefined`    | false    | Second, outlined button beside the first; `{ label, href, trailing?, icon?, target?, variant? }`. With two actions the band stays unlinked.                                                                                         |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- `size` is forwarded to the media split and drives its type scale and copy alignment
- Empty: when `title` is empty the band renders nothing but its root; with no media set (or only a `Diagram` scene) the media cell is omitted and one development warning names the band
- With exactly one action the band is a link to that action's `href` (unless `linked` is `false`, or the action opens a new tab with `target: '_blank'`, so the band never opens the button's destination in a different tab from the button), and that lone action renders as an outlined button closed by the trailing chevron; with two the first is secondary, the second outlined, and the band is not a link
- `size="medium"` aligns the copy to the top of the media, `size="large"` centres it
- `orientation` and `texture` are forwarded to the media split
- Media precedence: `scene`, `widget`, `illustration`. A widget and an illustration are inset from the cell's edges (`media-split`'s `mediaPadded`), so a drawn window never lies on the band's frame and scales inside the cell on a phone; a scene runs flush
- A widget plays its beat while the pointer is over the band, and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the band reads as the product screen
- Scenes and the widget load on demand (`defineAsyncComponent`)
- An action's `variant` (`secondary`, `outline`, `ghost`) wins over the drawn default; an action's `icon` is drawn before the label when it has no trailing chevron

## Motion & Animations

_none_

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| media cell fill       | `var(--bg-surface)`     |
| frame rules and marks | `var(--border-default)` |
| anchor scroll offset  | `var(--spacing-2xl)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `button` and `media-split`.
- Keyboard map: `Tab` moves through the actions, and through the media link when the band links.
- ARIA: the media split's `<section>` is the band's named region (`aria-label` from `title`), so the root is a plain `div`; the headline is its `h2`; an illustration is named by `illustrationAriaLabel`, and is decorative when empty; a widget is an inert, `aria-hidden` picture of the console, so the copy carries its meaning. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `media-split` and `button`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the scenes stop under reduced motion on their own.
- Touch target: the actions are `large` (40 px) buttons that answer across 44 px on a coarse pointer.

## Internationalization

- No built-in strings: every visible string arrives through props in the page's language. Widget text is product UI copy owned by `console-mockup`.
- Formatting: none.

## Right-to-left

- Layout: logical utilities only (owned by `media-split`).
- Icons: a trailing chevron on an action mirrors (owned by `button`).
- Keyboard: unchanged.
- User data: none.

## Responsive

- Container queries: none; `media-split` stacks the media under the copy below `lg`.
- Vertical: a console picture under the copy is at most `var(--container-3xl)` wide, centred, so a wide band never grows its cards past the frame's height and the whole scene stays inside the frame. Below `md`, where the `workload-topology` screen stacks its chain, that picture is a 2:3 portrait at most `var(--container-md)` wide, tall enough for the whole stack; every other console picture keeps its `var(--size-80)` minimum height.
- Narrow (≤ 640 px): one column; a widget and an illustration scale down with the cell.
- Touch: a widget shows its finished state instead of the hover beat.
- Reflow: no horizontal scroll at 320 px.

## Performance

- Bundle budget: the `media-split-section` entry in `.size-limit.json` (initial chunk only); scenes and `console-mockup` are async chunks.
- Runtime budget: none: static apart from the widget beat while hovered.
- Heavy parts: the scenes and `console-mockup`, both lazy.

## Examples

- Default
- Sizes: the two steps of `size` side by side.
- Product media: the band with a `ConsoleMockup`, then with a registry `illustration` (justified: `widget` and `illustration` are render paths the default does not reach).
- Illustration: use a registry `illustration` of the product's metrics when a still picture tells the claim, with `illustrationAriaLabel` naming what it shows.
- Vertical: a wide scene stacked under the copy with `orientation="vertical"`, a lone outlined action and `linked` off (justified: the vertical split and the unlinked lone action are layouts the default does not reach).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
