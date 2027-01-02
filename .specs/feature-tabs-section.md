---
name: feature-tabs-section
category: section
structure: monolithic
status: implemented
spec_version: 11
created: 2026-11-05
last_updated: 2026-12-28
checksum: c784c43a02c182ddbdc51a3230af2225b4fbce7369359355d10b372948e231a2
---

# FeatureTabsSection — Component Spec

## Purpose

The feature walkthrough band of a product page: a horizontal section title, with its button beside the headline, over up to three tabs on one side and the active tab's media on the other. A tab's media is its own code file (a `code-block` with line numbers whose lines rise in while the tab is open, on a pixelate texture in a taller stage), the band's live scene (handed the open tab's `value`), or the tab's illustration. It is a page section: the site places it from a `{ _id: 'feature-tabs-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `media-tabs`, `code-block`, `illustration`, `button`, `link` and the Azion UI scene assets. The tabs advance on a timer that pauses under the pointer or keyboard focus and never runs under reduced motion; that state is owned by `media-tabs`.

## When to use

- Use FeatureTabsSection for up to three tabs beside a media on a product page.
- To walk through the two or three features behind one claim, one picture at a time, like Functions' Observability.

## When NOT to use

- For architectures drawn as diagrams across the full width: use `architecture-tabs-section`.
- For a scroll-driven walkthrough of more features: use `feature-scroll-section`.

## Related

- `media-tabs`: the timed tabs this section renders through.
- `illustration`: the deprecated fallback a tab shows when it has no code and the band has no scene.
- `code-block`: the code file a tab opens as its media.

## Best practices

- Keep to three tabs; tabs past the limit are not rendered.
- Give the band a `scene` or each tab its `code`; `illustration` is deprecated and stays only for pages that already use one. A tab that still has an illustration takes an `illustrationLabel` saying what the picture shows.
- Use tab `code` when the feature is an API a developer reads; keep each file short enough to read in the stage. Set `copyAriaLabel` to say what the copy button copies.
- Use the band `scene` when one console widget plays a different beat per tab (`{ component: 'ConsoleMockup', props: { name: 'functions-start' } }` with tab `value`s naming its tabs); give every tab a `value` then.

## Usage

```vue
<script setup>
  import FeatureTabsSection from '@aziontech/ui/feature-tabs-section'
</script>

<template>
  <FeatureTabsSection
    eyebrow="Functions"
    title="Three ways to ship your first function"
    :tabs="[
      {
        value: 'agents',
        title: 'Ask your coding agent',
        description: 'Describe the function and let the agent write and deploy it.'
      },
      {
        value: 'console',
        title: 'Start from the console',
        description: 'Pick a template, edit the code in the browser and publish it.'
      },
      {
        value: 'cli',
        title: 'Ship from the terminal',
        description: 'Link a project, build it and deploy it with one command.'
      }
    ]"
    :scene="{ component: 'ConsoleMockup', props: { name: 'functions-start' } }"
    :primary-action="{ label: 'Read the docs', href: '/docs', trailing: true }"
  />
</template>
```

## Props

| Prop               | Type                      | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------ | ------------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`           | `string`                  | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                                                                                                                                                 |
| `eyebrow`          | `string`                  | `''`        | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                                                                                                                                                               |
| `title`            | `string`                  | `''`        | false    | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty.                                                                                                                                                                                                                                                                                                                             |
| `description`      | `string`                  | `''`        | false    | Supporting sentence under the headline.                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tabs`             | `FeatureTabsSectionTab[]` | `[]`        | false    | The features, in order, at most three; each is `{ title, description, value?, code?, illustration?, illustrationLabel? }` where `value` is the stable key handed to the band scene as its `tab`, `code` is the `{ label, value, code, language?, fileName?, fileIcon? }` file the tab opens as its media, `illustration` is a registry name drawn when the tab has no code and the band no scene, and `illustrationLabel` its accessible name. |
| `scene`            | `FeatureTabsSectionScene` | `undefined` | false    | Live scene drawn as the media of every tab without code, `{ component, props? }` naming an Azion UI scene asset; it receives the tab's `value` as `tab` and whether the tab is open as `active`. Wins over the illustrations.                                                                                                                                                                                                                  |
| `autoplay`         | `boolean`                 | `true`      | false    | Opens the next tab on a timer, with the composed tabs' visible pause control.                                                                                                                                                                                                                                                                                                                                                                  |
| `autoplayInterval` | `number`                  | `5200`      | false    | Milliseconds each tab holds before the next one opens.                                                                                                                                                                                                                                                                                                                                                                                         |
| `copyAriaLabel`    | `string`                  | `''`        | false    | Accessible name of the copy button on each tab's code file; empty keeps the code block's own.                                                                                                                                                                                                                                                                                                                                                  |
| `primaryAction`    | `ModuleHeaderAction`      | `undefined` | false    | Button in the section title, beside the headline (under the frame when the band has no title); `{ label, href, trailing?, target? }` where `trailing` adds the chevron to the title button; the link under the frame shows no glyph, because a link's only trailing icon is the external mark. Omitted when absent.                                                                                                                            |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`; the active tab, its progress and the timer are owned by `media-tabs`
- Empty: when `tabs` is empty the band renders nothing, not the header, not the frame
- The frame draws no rule of its own under the tabs: the tab cells close the band with their own bottom rules, so the frame adds its bottom rule only when the under-frame link follows them
- The header renders only when `title` is set; the action renders only when `primaryAction` is set: as a secondary `button` in the header, or as a `link` under the frame when there is no header
- Media per tab: its `code` wins, then the band `scene`, then its `illustration`; when any tab carries `code` the stage grows from 24rem to 30rem and draws the pixelate texture, and an open tab's code lines rise in (owned by `code-block`, never under reduced motion). A scene name that is not registered draws nothing. The band scene sits inset in the pane (`--spacing-xl`, as the code file does), so the scene's own frame never runs into the pane's rules.

## Motion & Animations

_none_

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| link inset            | `var(--spacing-xl)`     |
| code inset            | `var(--spacing-xl)`     |
| code shape            | `var(--shape-control)`  |
| code shadow           | `var(--shadow-sm)`      |
| anchor scroll offset  | `var(--spacing-2xl)`    |
| frame rules and marks | `var(--border-default)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by `media-tabs` (the tabs), `code-block` (the copy button), `button` and `link`.
- Keyboard map: `Tab` reaches the action, the tabs and the open file's copy button; the tabs' keys are owned by `media-tabs`.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2`; each illustration is named by its tab's `illustrationLabel`, or decorative when empty; a code file is real text a screen reader reads, with a named copy button. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header`, `media-tabs`, `code-block`, `button` and `link`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the timer never runs under reduced motion (owned by `media-tabs`).
- Touch target: the tab rows and the large header button; the under-frame link is supplementary to them.

## Examples

- Default
- Code: each tab opens a code file; the stage grows and draws the pixelate texture.
- LiveScene: one `ConsoleMockup` plays a different tab per feature through the band `scene` and the tab `value`s.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
